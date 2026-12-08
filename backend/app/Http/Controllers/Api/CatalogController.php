<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AddOn;
use App\Models\Coupon;
use App\Models\Departure;
use App\Models\Destination;
use App\Models\Guide;
use App\Models\Package;
use App\Models\PackageCategory;
use App\Models\Redirect;
use App\Models\Review;
use App\Models\SeoMetadata;
use App\Models\Service;
use App\Models\WaitlistEntry;
use App\Models\WebsiteSetting;
use App\Services\InventoryHoldService;
use App\Services\PdfGeneratorService;
use App\Services\PricingEngineService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CatalogController extends Controller
{
    public function homepage(): JsonResponse
    {
        $trendingDestinations = Destination::where('is_active', true)
            ->orderByDesc('is_trending')
            ->orderBy('sort_order')
            ->withCount(['packages' => fn ($q) => $q->where('is_active', true)])
            ->get()
            ->map(function ($dest) {
                $minPrice = Package::where('destination_id', $dest->id)
                    ->where('is_active', true)
                    ->where('base_price_per_person', '>', 0)
                    ->min('base_price_per_person');
                $dest->starting_price = $minPrice ? (float) $minPrice : null;
                return $dest;
            });

        $bestsellingPackages = Package::where('is_active', true)
            ->with(['destination:id,name,slug,country', 'categories:id,name,slug'])
            ->orderByDesc('is_bestselling')
            ->orderByDesc('is_featured')
            ->orderBy('id')
            ->get();

        $upcomingDepartures = Departure::whereHas('package', fn ($q) => $q->where('is_active', true))
            ->where('departure_date', '>=', now()->toDateString())
            ->where('status', '!=', 'cancelled')
            ->with(['package:id,title,slug,duration_nights,duration_days,hero_image,destination_id', 'package.destination:id,name,slug'])
            ->orderBy('departure_date')
            ->get();

        $experiences = PackageCategory::where('is_active', true)
            ->where('is_experience', true)
            ->orderBy('sort_order')
            ->withCount(['packages' => fn ($q) => $q->where('is_active', true)])
            ->get();

        $activeOffers = Coupon::where('is_active', true)
            ->where('is_offer_banner', true)
            ->whereDate('valid_from', '<=', now())
            ->whereDate('valid_until', '>=', now())
            ->get();

        $approvedReviews = Review::where('is_approved', true)
            ->orderByDesc('is_featured')
            ->latest()
            ->limit(6)
            ->get();

        $guides = Guide::where('is_published', true)
            ->with('destination:id,name,slug')
            ->orderByDesc('published_at')
            ->limit(4)
            ->get();

        $services = Service::where('is_active', true)->orderBy('sort_order')->get();

        $settings = WebsiteSetting::where('is_public', true)->get()->pluck('value', 'key');

        return response()->json([
            'destinations' => $trendingDestinations,
            'packages' => $bestsellingPackages,
            'departures' => $upcomingDepartures,
            'experiences' => $experiences,
            'offers' => $activeOffers,
            'reviews' => $approvedReviews,
            'guides' => $guides,
            'services' => $services,
            'settings' => $settings,
        ]);
    }

    public function destinations(): JsonResponse
    {
        $destinations = Destination::where('is_active', true)
            ->orderBy('sort_order')
            ->with(['cities' => fn ($q) => $q->where('is_active', true)])
            ->withCount(['packages' => fn ($q) => $q->where('is_active', true)])
            ->get()
            ->map(function ($dest) {
                $minPrice = Package::where('destination_id', $dest->id)
                    ->where('is_active', true)
                    ->where('base_price_per_person', '>', 0)
                    ->min('base_price_per_person');
                $dest->starting_price = $minPrice ? (float) $minPrice : null;
                return $dest;
            });

        return response()->json(['destinations' => $destinations]);
    }

    public function destinationShow(string $country, ?string $city = null): JsonResponse
    {
        $destination = Destination::where('slug', $country)
            ->where('is_active', true)
            ->with([
                'cities' => fn ($q) => $q->where('is_active', true),
                'packages' => fn ($q) => $q->where('is_active', true)->with(['destination:id,name,slug', 'categories:id,name,slug']),
                'guides' => fn ($q) => $q->where('is_published', true),
            ])
            ->firstOrFail();

        $selectedCity = null;
        if ($city) {
            $selectedCity = $destination->cities->firstWhere('slug', $city);
            if (!$selectedCity) {
                abort(404, 'City not found.');
            }
        }

        return response()->json([
            'destination' => $destination,
            'city' => $selectedCity,
        ]);
    }

    public function packages(Request $request): JsonResponse
    {
        $query = Package::where('is_active', true)
            ->with(['destination:id,name,slug,country,region', 'categories:id,name,slug', 'departures' => fn ($q) => $q->where('departure_date', '>=', now()->toDateString())->orderBy('departure_date')]);

        if ($q = trim((string) $request->input('q', ''))) {
            $like = '%' . strtolower($q) . '%';
            $query->where(function ($sub) use ($like) {
                $sub->whereRaw('LOWER(title) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(summary) LIKE ?', [$like])
                    ->orWhereHas('destination', fn ($d) => $d->whereRaw('LOWER(name) LIKE ?', [$like])->orWhereRaw('LOWER(country) LIKE ?', [$like]));
            });
        }

        if ($country = $request->input('country')) {
            $query->whereHas('destination', fn ($d) => $d->where('slug', $country)->orWhereRaw('LOWER(country) = ?', [strtolower($country)]));
        }

        if ($dest = $request->input('destination')) {
            $query->whereHas('destination', fn ($d) => $d->where('slug', $dest)->orWhereRaw('LOWER(name) LIKE ?', ['%' . strtolower($dest) . '%']));
        }

        if ($depCity = $request->input('departure_city')) {
            $query->whereJsonContains('departure_cities', $depCity);
        }

        if ($priceMin = $request->input('price_min')) {
            $query->where('base_price_per_person', '>=', (float) $priceMin);
        }

        if ($priceMax = $request->input('price_max')) {
            $query->where('base_price_per_person', '>', 0)->where('base_price_per_person', '<=', (float) $priceMax);
        }

        if ($durMin = $request->input('duration_min')) {
            $query->where('duration_nights', '>=', (int) $durMin);
        }

        if ($durMax = $request->input('duration_max')) {
            $query->where('duration_nights', '<=', (int) $durMax);
        }

        if ($type = $request->input('holiday_type')) {
            match ($type) {
                'international' => $query->where('is_international', true),
                'domestic' => $query->where('is_domestic', true),
                'honeymoon' => $query->where('is_honeymoon', true),
                'family' => $query->where('is_family', true),
                'luxury' => $query->where('is_luxury', true),
                'group', 'group-tours' => $query->where('is_group_tour', true),
                default => $query->whereHas('categories', fn ($c) => $c->where('slug', $type)),
            };
        }

        if ($experience = $request->input('experience')) {
            $query->whereHas('categories', fn ($c) => $c->where('slug', $experience));
        }

        if ($hotelCat = $request->input('hotel_category')) {
            $query->whereRaw('LOWER(hotel_category_summary) LIKE ?', ['%' . strtolower($hotelCat) . '%']);
        }

        if ($tourType = $request->input('tour_type')) {
            $query->where('tour_type', $tourType);
        }

        if ($request->boolean('includes_flights')) {
            $query->where('includes_flights', true);
        }

        if ($mealPlan = $request->input('meal_plan')) {
            $query->whereRaw('LOWER(meal_plan) LIKE ?', ['%' . strtolower($mealPlan) . '%']);
        }

        if ($activity = $request->input('activity')) {
            $query->whereRaw('LOWER(CAST(highlights AS TEXT)) LIKE ?', ['%' . strtolower($activity) . '%']);
        }

        if ($request->boolean('available_departures') || $request->filled('travel_month')) {
            $month = $request->input('travel_month');
            $query->whereHas('departures', function ($d) use ($month) {
                $d->where('departure_date', '>=', now()->toDateString())
                    ->whereIn('status', ['open', 'limited', 'confirmed']);
                if ($month && preg_match('/^\d{4}-\d{2}$/', $month)) {
                    $d->where('departure_date', 'like', $month . '%');
                }
            });
        }

        $sort = $request->input('sort', 'recommended');
        match ($sort) {
            'price_asc' => $query->orderByRaw('CASE WHEN base_price_per_person <= 0 THEN 9999999 ELSE base_price_per_person END ASC'),
            'price_desc' => $query->orderByDesc('base_price_per_person'),
            'duration' => $query->orderBy('duration_nights'),
            'upcoming_departures' => $query->orderByDesc('is_group_tour')->orderBy('id'),
            'recent' => $query->orderByDesc('created_at'),
            default => $query->orderByDesc('is_bestselling')->orderByDesc('is_featured')->orderBy('id'),
        };

        $perPage = min(36, max(6, (int) $request->input('per_page', 12)));
        $paginated = $query->paginate($perPage);

        return response()->json([
            'packages' => $paginated->items(),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
            'facets' => [
                'destinations' => Destination::where('is_active', true)->orderBy('sort_order')->get(['id', 'name', 'slug', 'country']),
                'experiences' => PackageCategory::where('is_active', true)->orderBy('sort_order')->get(['id', 'name', 'slug']),
                'departure_cities' => ['Bengaluru', 'Mumbai', 'Delhi', 'Chennai', 'Hyderabad', 'Kochi'],
            ],
        ]);
    }

    public function packageShow(string $slug): JsonResponse
    {
        $package = Package::where('slug', $slug)
            ->where('is_active', true)
            ->with([
                'destination',
                'categories',
                'itineraries',
                'media',
                'hotels',
                'roomCategories' => fn ($q) => $q->where('is_active', true),
                'departures' => fn ($q) => $q->where('departure_date', '>=', now()->toDateString())->where('status', '!=', 'cancelled')->orderBy('departure_date'),
                'reviews' => fn ($q) => $q->where('is_approved', true),
            ])
            ->firstOrFail();

        $addOns = AddOn::where('is_active', true)
            ->where(fn ($q) => $q->where('package_id', $package->id)->orWhereNull('package_id'))
            ->get();

        $related = Package::where('is_active', true)
            ->where('id', '!=', $package->id)
            ->where('destination_id', $package->destination_id)
            ->with('destination:id,name,slug')
            ->limit(3)
            ->get();

        return response()->json([
            'package' => $package,
            'add_ons' => $addOns,
            'related_packages' => $related,
        ]);
    }

    public function calculatePrice(Request $request, string $slug, PricingEngineService $pricing): JsonResponse
    {
        $package = Package::where('slug', $slug)->where('is_active', true)->firstOrFail();
        $breakdown = $pricing->calculate($package, $request->all());

        return response()->json($breakdown);
    }

    public function packagePdf(string $slug, PdfGeneratorService $pdf)
    {
        $package = Package::where('slug', $slug)->where('is_active', true)->firstOrFail();
        return $pdf->packageItinerary($package);
    }

    public function departures(Request $request, InventoryHoldService $holds): JsonResponse
    {
        $holds->releaseExpiredHolds();

        $query = Departure::whereHas('package', fn ($q) => $q->where('is_active', true))
            ->where('departure_date', '>=', now()->toDateString())
            ->where('status', '!=', 'cancelled')
            ->with(['package:id,title,slug,duration_nights,duration_days,cities_covered,hero_image,destination_id,includes_flights', 'package.destination:id,name,slug']);

        if ($month = $request->input('month')) {
            $query->where('departure_date', 'like', $month . '%');
        }
        if ($dest = $request->input('destination')) {
            $query->whereHas('package.destination', fn ($d) => $d->where('slug', $dest));
        }
        if ($city = $request->input('departure_city')) {
            $query->where('departure_city', $city);
        }

        return response()->json([
            'departures' => $query->orderBy('departure_date')->get(),
        ]);
    }

    public function joinWaitlist(Request $request, int $id): JsonResponse
    {
        $departure = Departure::findOrFail($id);
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|max:160',
            'phone' => 'required|string|max:30',
            'seats_requested' => 'integer|min:1|max:20',
        ]);

        $entry = WaitlistEntry::create(array_merge($data, [
            'departure_id' => $departure->id,
            'seats_requested' => $data['seats_requested'] ?? 1,
            'status' => 'waiting',
        ]));

        return response()->json(['waitlist_entry' => $entry, 'message' => 'Added to waitlist. We will notify you immediately if seats open.'], 201);
    }

    public function services(): JsonResponse
    {
        return response()->json(['services' => Service::where('is_active', true)->orderBy('sort_order')->get()]);
    }

    public function serviceShow(string $slug): JsonResponse
    {
        $service = Service::where('slug', $slug)->where('is_active', true)->firstOrFail();
        $relatedPackages = Package::where('is_active', true)->with('destination:id,name,slug')->limit(4)->get();
        return response()->json(['service' => $service, 'related_packages' => $relatedPackages]);
    }

    public function guides(Request $request): JsonResponse
    {
        $guides = Guide::where('is_published', true)
            ->with('destination:id,name,slug')
            ->when($request->input('category'), fn ($q, $c) => $q->where('category', $c))
            ->orderByDesc('published_at')
            ->get();

        return response()->json(['guides' => $guides]);
    }

    public function guideShow(string $slug): JsonResponse
    {
        $guide = Guide::where('slug', $slug)->where('is_published', true)->with('destination')->firstOrFail();
        $more = Guide::where('is_published', true)->where('id', '!=', $guide->id)->limit(3)->get();
        return response()->json(['guide' => $guide, 'related_guides' => $more]);
    }

    public function seoResolve(Request $request): JsonResponse
    {
        $path = '/' . ltrim((string) $request->input('path', ''), '/');
        $seo = SeoMetadata::where('path', $path)->first();
        return response()->json(['seo' => $seo]);
    }

    public function redirectsMap(): JsonResponse
    {
        return response()->json([
            'redirects' => Redirect::where('is_active', true)->get(['from_path', 'to_path', 'status_code']),
        ]);
    }

    public function sitemapData(): JsonResponse
    {
        return response()->json([
            'destinations' => Destination::where('is_active', true)->get(['slug', 'updated_at']),
            'packages' => Package::where('is_active', true)->get(['slug', 'updated_at']),
            'categories' => PackageCategory::where('is_active', true)->get(['slug', 'updated_at']),
            'services' => Service::where('is_active', true)->get(['slug', 'updated_at']),
            'guides' => Guide::where('is_published', true)->get(['slug', 'updated_at']),
            'seo_pages' => SeoMetadata::all(['path', 'updated_at']),
        ]);
    }
}
