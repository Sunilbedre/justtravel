<?php

namespace App\Services;

use App\Models\AddOn;
use App\Models\Coupon;
use App\Models\Departure;
use App\Models\Package;
use App\Models\PricingRule;
use App\Models\RoomCategory;
use Carbon\Carbon;

class PricingEngineService
{
    /**
     * Calculate itemized pricing breakdown with age-tiered child pricing,
     * occupancy rules, seasonal/city pricing rules, add-ons, coupons, and taxes.
     */
    public function calculate(Package $package, array $input): array
    {
        $adults = max(1, (int) ($input['adults'] ?? 2));
        $childAges = array_values(array_map('intval', $input['child_ages'] ?? []));
        $childrenCount = isset($input['children']) ? max(0, (int) $input['children']) : count($childAges);

        // Ensure child_ages array matches childrenCount if ages omitted
        while (count($childAges) < $childrenCount) {
            $childAges[] = 8; // default child-with-bed age if unspecified
        }
        $childAges = array_slice($childAges, 0, $childrenCount);

        $hotelTier = $input['hotel_tier'] ?? '4-star';
        $roomSelection = $input['room_selection'] ?? 'Twin Sharing';
        $departureCity = $input['departure_city'] ?? null;
        $travelDate = !empty($input['travel_date']) ? Carbon::parse($input['travel_date']) : null;
        $departure = !empty($input['departure_id']) ? Departure::find($input['departure_id']) : null;

        if ($package->booking_mode === 'custom' && !$departure && (float) $package->base_price_per_person <= 0) {
            return [
                'currency' => $package->currency ?? 'INR',
                'is_estimated' => true,
                'is_custom_quote_only' => true,
                'adults' => $adults,
                'children' => $childrenCount,
                'child_ages' => $childAges,
                'base_amount' => 0,
                'addons_amount' => 0,
                'discount_amount' => 0,
                'tax_amount' => 0,
                'total_amount' => 0,
                'deposit_amount' => ($adults + $childrenCount) * (float) $package->booking_deposit_per_person,
                'line_items' => [],
                'message' => 'Pricing for this experience is custom-quoted based on resort, villa category, and travel dates.',
            ];
        }

        // Determine base unit rates from Departure -> PricingRule -> RoomCategory -> Package
        $adultUnit = (float) ($package->offer_price_per_person ?: $package->base_price_per_person);
        $childWithBedUnit = round($adultUnit * 0.85);
        $childNoBedUnit = round($adultUnit * 0.65);
        $infantUnit = min(5000, round($adultUnit * 0.10));
        $singleSupplementUnit = 0.0;
        $gstPercent = 5.0;
        $tcsPercent = $package->is_international ? 5.0 : 0.0;

        if ($departure) {
            $adultUnit = $roomSelection === 'Triple Sharing' && $departure->triple_sharing_price
                ? (float) $departure->triple_sharing_price
                : (float) $departure->adult_price;
            $childWithBedUnit = (float) $departure->child_with_bed_price;
            $childNoBedUnit = (float) $departure->child_no_bed_price;
            $infantUnit = (float) $departure->infant_price;
            $singleSupplementUnit = $roomSelection === 'Single Occupancy' ? (float) $departure->single_supplement : 0.0;
        } else {
            // Check matching PricingRule
            $rule = PricingRule::where('package_id', $package->id)
                ->where('is_active', true)
                ->when($hotelTier, fn ($q) => $q->where(fn ($sub) => $sub->where('hotel_tier', $hotelTier)->orWhereNull('hotel_tier')))
                ->when($departureCity, fn ($q) => $q->where(fn ($sub) => $sub->where('departure_city', $departureCity)->orWhereNull('departure_city')))
                ->when($travelDate, fn ($q) => $q->where(fn ($sub) => $sub
                    ->where(fn ($d) => $d->whereNull('season_start')->orWhere('season_start', '<=', $travelDate))
                    ->where(fn ($d) => $d->whereNull('season_end')->orWhere('season_end', '>=', $travelDate))))
                ->first();

            if ($rule) {
                $adultUnit = (float) $rule->adult_price;
                $childWithBedUnit = (float) $rule->child_with_bed_price;
                $childNoBedUnit = (float) $rule->child_no_bed_price;
                $infantUnit = (float) $rule->infant_price;
                $singleSupplementUnit = $roomSelection === 'Single Occupancy' ? (float) $rule->single_supplement : 0.0;
                $gstPercent = (float) $rule->gst_percent;
                $tcsPercent = (float) $rule->tcs_percent;
            } else {
                $roomCat = RoomCategory::where('package_id', $package->id)
                    ->where('is_active', true)
                    ->where('hotel_tier', $hotelTier)
                    ->where('name', $roomSelection)
                    ->first();

                if ($roomCat) {
                    $adultUnit = max(0, $adultUnit + (float) $roomCat->adult_price_delta);
                    $childWithBedUnit = (float) $roomCat->child_with_bed_price;
                    $childNoBedUnit = (float) $roomCat->child_no_bed_price;
                    $infantUnit = (float) $roomCat->infant_price;
                    $singleSupplementUnit = (float) $roomCat->single_supplement;
                }
            }
        }

        // Categorize children accurately by age
        $infants = 0;         // age < 2
        $childrenNoBed = 0;   // age 2..5
        $childrenWithBed = 0; // age 6..11
        $youthAsAdult = 0;    // age >= 12

        foreach ($childAges as $age) {
            if ($age < 2) {
                $infants++;
            } elseif ($age <= 5) {
                $childrenNoBed++;
            } elseif ($age <= 11) {
                $childrenWithBed++;
            } else {
                $youthAsAdult++;
            }
        }

        $effectiveAdults = $adults + $youthAsAdult;
        $lineItems = [];

        $adultsSubtotal = $effectiveAdults * $adultUnit;
        $lineItems[] = [
            'label' => "Adults ({$adults}" . ($youthAsAdult > 0 ? " + {$youthAsAdult} aged 12+" : '') . ") × ₹" . number_format($adultUnit),
            'amount' => $adultsSubtotal,
        ];

        if ($singleSupplementUnit > 0) {
            $suppTotal = $effectiveAdults * $singleSupplementUnit;
            $adultsSubtotal += $suppTotal;
            $lineItems[] = ['label' => "Single Occupancy Supplement × {$effectiveAdults}", 'amount' => $suppTotal];
        }

        $childWithBedTotal = $childrenWithBed * $childWithBedUnit;
        if ($childrenWithBed > 0) {
            $lineItems[] = ['label' => "Children with Bed (6–11 yrs) × {$childrenWithBed}", 'amount' => $childWithBedTotal];
        }

        $childNoBedTotal = $childrenNoBed * $childNoBedUnit;
        if ($childrenNoBed > 0) {
            $lineItems[] = ['label' => "Children without Bed (2–5 yrs) × {$childrenNoBed}", 'amount' => $childNoBedTotal];
        }

        $infantTotal = $infants * $infantUnit;
        if ($infants > 0) {
            $lineItems[] = ['label' => "Infants (<2 yrs) × {$infants}", 'amount' => $infantTotal];
        }

        $baseAmount = round($adultsSubtotal + $childWithBedTotal + $childNoBedTotal + $infantTotal, 2);

        // Add-ons calculation
        $addonsAmount = 0.0;
        $selectedAddOns = [];
        $addOnIds = $input['add_on_ids'] ?? [];
        if (!empty($addOnIds)) {
            $addOns = AddOn::whereIn('id', $addOnIds)->where('is_active', true)->get();
            $payingPax = $effectiveAdults + $childrenWithBed + $childrenNoBed;
            foreach ($addOns as $ao) {
                $cost = match ($ao->pricing_type) {
                    'per_person' => $ao->price * max(1, $payingPax),
                    'per_night' => $ao->price * max(1, $package->duration_nights),
                    default => $ao->price,
                };
                $addonsAmount += $cost;
                $selectedAddOns[] = ['id' => $ao->id, 'name' => $ao->name, 'pricing_type' => $ao->pricing_type, 'amount' => round($cost, 2)];
                $lineItems[] = ['label' => "Add-on: {$ao->name}", 'amount' => round($cost, 2)];
            }
        }
        $addonsAmount = round($addonsAmount, 2);

        // Coupon validation & discount
        $discountAmount = 0.0;
        $appliedCoupon = null;
        if (!empty($input['coupon_code'])) {
            $coupon = Coupon::where('code', strtoupper(trim($input['coupon_code'])))
                ->where('is_active', true)
                ->whereDate('valid_from', '<=', now())
                ->whereDate('valid_until', '>=', now())
                ->first();

            if ($coupon && ($coupon->usage_limit === null || $coupon->used_count < $coupon->usage_limit)) {
                $eligibleBase = $baseAmount + $addonsAmount;
                if ($eligibleBase >= $coupon->min_booking_amount) {
                    $discount = $coupon->discount_type === 'percentage'
                        ? $eligibleBase * ($coupon->discount_value / 100)
                        : $coupon->discount_value;
                    if ($coupon->max_discount_amount) {
                        $discount = min($discount, (float) $coupon->max_discount_amount);
                    }
                    $discountAmount = round(min($eligibleBase, $discount), 2);
                    $appliedCoupon = ['id' => $coupon->id, 'code' => $coupon->code, 'title' => $coupon->title, 'discount_amount' => $discountAmount];
                }
            }
        }

        $taxableAmount = max(0, $baseAmount + $addonsAmount - $discountAmount);
        $gstAmount = round($taxableAmount * ($gstPercent / 100), 2);
        $tcsAmount = round(($taxableAmount + $gstAmount) * ($tcsPercent / 100), 2);
        $taxAmount = round($gstAmount + $tcsAmount, 2);
        $totalAmount = round($taxableAmount + $taxAmount, 2);

        $perPersonDeposit = $departure ? (float) $departure->booking_deposit : (float) $package->booking_deposit_per_person;
        $billableTravellers = $effectiveAdults + $childrenWithBed + $childrenNoBed;
        $depositAmount = round(min($totalAmount, max($perPersonDeposit, $billableTravellers * $perPersonDeposit)), 2);

        $isEstimated = $package->booking_mode !== 'instant' && !$departure;

        return [
            'currency' => $package->currency ?? 'INR',
            'is_estimated' => $isEstimated,
            'is_custom_quote_only' => false,
            'pricing_label' => $isEstimated ? 'Estimated Quotation (Subject to supplier confirmation)' : 'Confirmed Instant Booking Price',
            'adults' => $adults,
            'children' => $childrenCount,
            'child_ages' => $childAges,
            'breakdown_counts' => [
                'adults' => $effectiveAdults,
                'children_with_bed' => $childrenWithBed,
                'children_no_bed' => $childrenNoBed,
                'infants' => $infants,
            ],
            'unit_rates' => [
                'adult' => $adultUnit,
                'child_with_bed' => $childWithBedUnit,
                'child_no_bed' => $childNoBedUnit,
                'infant' => $infantUnit,
                'single_supplement' => $singleSupplementUnit,
            ],
            'hotel_tier' => $hotelTier,
            'room_selection' => $roomSelection,
            'base_amount' => $baseAmount,
            'addons_amount' => $addonsAmount,
            'selected_add_ons' => $selectedAddOns,
            'discount_amount' => $discountAmount,
            'applied_coupon' => $appliedCoupon,
            'gst_percent' => $gstPercent,
            'gst_amount' => $gstAmount,
            'tcs_percent' => $tcsPercent,
            'tcs_amount' => $tcsAmount,
            'tax_amount' => $taxAmount,
            'total_amount' => $totalAmount,
            'deposit_amount' => $depositAmount,
            'balance_amount' => round(max(0, $totalAmount - $depositAmount), 2),
            'line_items' => $lineItems,
        ];
    }
}
