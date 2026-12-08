<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Departure;
use App\Models\InventoryHold;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InventoryHoldService
{
    public const HOLD_TTL_MINUTES = 15;

    /**
     * Acquire an atomic seat hold using row-level locking to prevent overbooking.
     */
    public function holdSeats(int $departureId, int $seats, string $sessionKey, ?int $bookingId = null): InventoryHold
    {
        $this->releaseExpiredHolds($departureId);

        return DB::transaction(function () use ($departureId, $seats, $sessionKey, $bookingId) {
            /** @var Departure $departure */
            $departure = Departure::whereKey($departureId)->lockForUpdate()->firstOrFail();

            if (in_array($departure->status, ['cancelled', 'closed', 'sold_out'], true)) {
                throw ValidationException::withMessages([
                    'departure_id' => ['This departure is not available for booking (' . $departure->status . ').'],
                ]);
            }

            if ($departure->booking_deadline && $departure->booking_deadline->isPast()) {
                $departure->status = 'closed';
                $departure->save();
                throw ValidationException::withMessages([
                    'departure_id' => ['The booking deadline for this departure has passed.'],
                ]);
            }

            $departure->syncAvailabilityStatus();
            if ($departure->available_seats < $seats) {
                throw ValidationException::withMessages([
                    'seats' => ["Only {$departure->available_seats} seat(s) remaining on this departure."],
                ]);
            }

            $departure->reserved_seats += $seats;
            $departure->syncAvailabilityStatus();
            $departure->save();

            return InventoryHold::create([
                'departure_id' => $departure->id,
                'session_key' => $sessionKey,
                'booking_id' => $bookingId,
                'seats_held' => $seats,
                'status' => 'active',
                'expires_at' => now()->addMinutes(self::HOLD_TTL_MINUTES),
            ]);
        });
    }

    /**
     * Convert an active hold into confirmed seats once payment succeeds.
     */
    public function confirmHoldForBooking(Booking $booking): void
    {
        if (!$booking->departure_id) {
            return;
        }

        DB::transaction(function () use ($booking) {
            /** @var Departure|null $departure */
            $departure = Departure::whereKey($booking->departure_id)->lockForUpdate()->first();
            if (!$departure) {
                return;
            }

            $alreadyConverted = InventoryHold::where('booking_id', $booking->id)
                ->where('status', 'converted')
                ->exists();
            if ($alreadyConverted) {
                return;
            }

            $hold = InventoryHold::where('booking_id', $booking->id)
                ->where('status', 'active')
                ->lockForUpdate()
                ->first();

            $seats = max(1, $booking->adults + $booking->children);

            if ($hold) {
                $departure->reserved_seats = max(0, $departure->reserved_seats - $hold->seats_held);
                $departure->confirmed_bookings += $hold->seats_held;
                $hold->update(['status' => 'converted']);
            } else {
                $departure->confirmed_bookings += $seats;
            }

            $departure->syncAvailabilityStatus();
            $departure->save();
        });
    }

    /**
     * Release expired unpaid inventory holds and restore seat counts.
     */
    public function releaseExpiredHolds(?int $departureId = null): int
    {
        return DB::transaction(function () use ($departureId) {
            $expired = InventoryHold::where('status', 'active')
                ->where('expires_at', '<=', now())
                ->when($departureId, fn ($q) => $q->where('departure_id', $departureId))
                ->lockForUpdate()
                ->get();

            $released = 0;
            foreach ($expired as $hold) {
                $departure = Departure::whereKey($hold->departure_id)->lockForUpdate()->first();
                if ($departure) {
                    $departure->reserved_seats = max(0, $departure->reserved_seats - $hold->seats_held);
                    $departure->syncAvailabilityStatus();
                    $departure->save();
                }
                $hold->update(['status' => 'expired']);
                $released += $hold->seats_held;
            }

            return $released;
        });
    }

    /**
     * Release seats when a booking is cancelled before travel.
     */
    public function releaseBookingSeats(Booking $booking): void
    {
        if (!$booking->departure_id) {
            return;
        }

        DB::transaction(function () use ($booking) {
            $departure = Departure::whereKey($booking->departure_id)->lockForUpdate()->first();
            if (!$departure) {
                return;
            }

            $holds = InventoryHold::where('booking_id', $booking->id)
                ->where('status', 'active')
                ->lockForUpdate()
                ->get();

            foreach ($holds as $hold) {
                $departure->reserved_seats = max(0, $departure->reserved_seats - $hold->seats_held);
                $hold->update(['status' => 'released']);
            }

            if (in_array($booking->status, ['partially_paid', 'confirmed'], true)) {
                $seats = max(1, $booking->adults + $booking->children);
                $departure->confirmed_bookings = max(0, $departure->confirmed_bookings - $seats);
            }

            $departure->syncAvailabilityStatus();
            $departure->save();
        });
    }
}
