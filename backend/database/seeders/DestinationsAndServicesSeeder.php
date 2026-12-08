<?php

namespace Database\Seeders;

use App\Models\City;
use App\Models\Destination;
use App\Models\PackageCategory;
use App\Models\Service;
use Illuminate\Database\Seeder;

class DestinationsAndServicesSeeder extends Seeder
{
    public function run(): void
    {
        $destinations = [
            [
                'name' => 'Vietnam',
                'slug' => 'vietnam',
                'country' => 'Vietnam',
                'region' => 'Southeast Asia',
                'is_international' => true,
                'tagline' => 'Emerald Bays, Lantern Towns & Dramatic Limestone Peaks',
                'overview' => 'From the historic Old Quarter of Hanoi and UNESCO-listed Ha Long Bay to the Golden Bridge of Da Nang, lantern-lit Hoi An, tropical Phu Quoc, and vibrant Ho Chi Minh City, Vietnam blends culture, scenery and remarkable value.',
                'description' => 'Vietnam offers extraordinary diversity across its northern highlands, central heritage coastline, and southern metropolis. Whether you prefer a scenic Ha Long Bay cruise, Ba Na Hills cable car above the clouds, Ninh Binh river caves, or island resorts in Phu Quoc, Just Travel curates private and group itineraries tailored to your pace.',
                'best_time_to_visit' => [
                    ['season' => 'Feb–Apr (Spring)', 'notes' => 'Mild temperatures and pleasant sightseeing across North, Central, and South Vietnam.'],
                    ['season' => 'Sep–Nov (Autumn)', 'notes' => 'Clear skies in Hanoi and Ha Long Bay; ideal for Ninh Binh and Da Nang.'],
                    ['season' => 'Dec–Jan (Winter)', 'notes' => 'Cooler in the north, warm and dry in Phu Quoc and Ho Chi Minh City.'],
                ],
                'visa_info' => 'Indian passport holders require a Vietnam e-Visa prior to travel. Select Just Travel packages include e-Visa assistance or full visa inclusion as specified.',
                'currency_language' => 'Vietnamese Dong (VND) • Vietnamese (English widely spoken in tourist areas)',
                'recommended_duration' => '5 to 9 Nights',
                'top_attractions' => ['Ha Long Bay UNESCO Cruise', 'Ba Na Hills & Golden Bridge', 'Hoi An Ancient Town', 'Ninh Binh (Trang An & Tam Coc)', 'Hanoi Old Quarter & Hoan Kiem Lake', 'Cu Chi Tunnels & Ho Chi Minh City', 'VinWonders & Hon Thom Phu Quoc'],
                'things_to_do' => ['Day or overnight limestone bay cruise', 'Coconut Basket Boat Ride at Cam Thanh', 'Lantern boat ride on Thu Bon River', 'Cable car ascent to Golden Hands Bridge', 'Guided Hanoi street food & Old Quarter walk'],
                'gallery' => ['/media/destinations/vietnam-halong.avif', '/media/destinations/vietnam-hoian.webp', '/media/destinations/vietnam-bangioc.jpg'],
                'faqs' => [
                    ['q' => 'Do Indian citizens need a visa for Vietnam?', 'a' => 'Yes, an electronic visa (e-Visa) is required before departure. Our travel experts guide you through documentation and timelines.'],
                    ['q' => 'Are domestic flights included in Vietnam packages?', 'a' => 'Certain packages such as our Vietnam Group Departure and 6N/7D Premium Escape include internal flights (e.g., Hanoi to Da Nang), while land-only packages exclude airfare unless explicitly stated.'],
                ],
                'hero_image' => '/media/destinations/vietnam-halong.avif',
                'card_image' => '/media/destinations/vietnam-hoian.webp',
                'is_trending' => true,
                'sort_order' => 1,
                'seo_title' => 'Vietnam Tour Packages | Just Travel',
                'seo_description' => 'Explore curated Vietnam holiday packages and Bengaluru group departures covering Hanoi, Ha Long Bay, Da Nang, Hoi An, Phu Quoc and Ho Chi Minh City.',
                'cities' => [
                    ['name' => 'Hanoi', 'slug' => 'hanoi', 'overview' => 'Vietnam’s charming capital featuring Hoan Kiem Lake, the bustling Old Quarter, and gateway access to Ha Long Bay and Ninh Binh.', 'highlights' => ['Hoan Kiem Lake', 'Old Quarter', 'Train Street', 'Water Puppet Show'], 'recommended_duration' => '2–3 Nights', 'hero_image' => '/media/destinations/vietnam-bangioc.jpg'],
                    ['name' => 'Da Nang', 'slug' => 'da-nang', 'overview' => 'Coastal resort city known for My Khe Beach, Dragon Bridge, Marble Mountains, and Ba Na Hills Golden Bridge.', 'highlights' => ['Ba Na Hills & Golden Bridge', 'Marble Mountains', 'Dragon Bridge', 'My Khe Beach'], 'recommended_duration' => '2–3 Nights', 'hero_image' => '/media/destinations/vietnam-hoian.webp'],
                    ['name' => 'Hoi An', 'slug' => 'hoi-an', 'overview' => 'UNESCO heritage riverside town famed for lantern-lit streets, Japanese Covered Bridge, and Cam Thanh Coconut Village.', 'highlights' => ['Japanese Covered Bridge', 'Thu Bon Lantern Boat Ride', 'Coconut Basket Boat Ride'], 'recommended_duration' => '1–2 Nights', 'hero_image' => '/media/destinations/vietnam-hoian.webp'],
                    ['name' => 'Phu Quoc', 'slug' => 'phu-quoc', 'overview' => 'Tropical island paradise offering beachfront resorts, VinWonders theme park, Grand World, and Hon Thom cable car.', 'highlights' => ['Sun World Hon Thom Cable Car', 'VinWonders Phu Quoc', 'Kiss of the Sea Show', 'Long Beach'], 'recommended_duration' => '3 Nights', 'hero_image' => '/media/destinations/vietnam-halong.avif'],
                ],
            ],
            [
                'name' => 'Thailand',
                'slug' => 'thailand',
                'country' => 'Thailand',
                'region' => 'Southeast Asia',
                'is_international' => true,
                'tagline' => 'Turquoise Islands, Vibrant Cities & Tropical Hospitality',
                'overview' => 'Discover Thailand’s sun-kissed beaches in Phuket and Krabi alongside the energetic city life of Bangkok and Pattaya — ideal for couples, families, and island hoppers.',
                'description' => 'From Phi Phi Island speedboat excursions and Krabi’s Emerald Pool to Phuket’s Big Buddha, YONA Beach Club, Coral Island in Pattaya, and Chao Phraya dinner cruises in Bangkok, Thailand offers effortless tropical getaways.',
                'best_time_to_visit' => [
                    ['season' => 'Nov–Apr (Dry Season)', 'notes' => 'Calm seas and sunshine across Phuket, Krabi, Pattaya and Bangkok.'],
                    ['season' => 'May–Oct (Green Season)', 'notes' => 'Value hotel rates and lush coastal landscapes with occasional tropical showers.'],
                ],
                'visa_info' => 'Visa requirements for Indian passport holders depend on current Thai government notifications (visa exemption / e-Visa / Visa on Arrival). We confirm the latest rules before travel.',
                'currency_language' => 'Thai Baht (THB) • Thai (English widely spoken in hospitality areas)',
                'recommended_duration' => '4 to 6 Nights',
                'top_attractions' => ['Phi Phi Islands & Maya Bay', 'Krabi 4 Islands Longtail Tour', 'Big Buddha & Wat Chalong', 'Coral Island Pattaya', 'Chao Phraya Dinner Cruise', 'YONA Beach Club Phuket'],
                'things_to_do' => ['Speedboat island hopping & snorkelling', 'Krabi Hot Spring & Emerald Pool excursion', 'Phuket Old Town & Karon Viewpoint tour', 'Bangkok temple & riverside cruise evening'],
                'gallery' => ['/media/destinations/thailand-krabi.jpg', '/media/destinations/thailand-temple.webp'],
                'faqs' => [
                    ['q' => 'Can I combine Phuket and Krabi in one holiday?', 'a' => 'Yes, our 4N/5D and 5N/6D Krabi & Phuket itineraries combine both coastal hubs with private or SIC intercity transfers.'],
                ],
                'hero_image' => '/media/destinations/thailand-krabi.jpg',
                'card_image' => '/media/destinations/thailand-krabi.jpg',
                'is_trending' => true,
                'sort_order' => 2,
                'seo_title' => 'Thailand Tour Packages | Phuket, Krabi, Pattaya & Bangkok | Just Travel',
                'seo_description' => 'Book curated Thailand holiday packages covering Phuket, Krabi, Pattaya and Bangkok with handpicked stays, island tours and transfers.',
                'cities' => [
                    ['name' => 'Phuket', 'slug' => 'phuket', 'overview' => 'Thailand’s largest island with Maya Bay speedboat tours, Phuket Old Town, Big Buddha, and vibrant beachfront resorts.', 'highlights' => ['Phi Phi Island Tour', 'Big Buddha', 'Dolphins Bay', 'YONA Beach Club'], 'recommended_duration' => '2–4 Nights', 'hero_image' => '/media/destinations/thailand-krabi.jpg'],
                    ['name' => 'Krabi', 'slug' => 'krabi', 'overview' => 'Limestone cliffs, emerald lagoons, and serene island-hopping on traditional longtail boats.', 'highlights' => ['Krabi 4 Island Tour', 'Emerald Pool & Hot Springs', 'Ao Nang'], 'recommended_duration' => '2 Nights', 'hero_image' => '/media/destinations/thailand-krabi.jpg'],
                    ['name' => 'Bangkok & Pattaya', 'slug' => 'bangkok-pattaya', 'overview' => 'Classic city-and-coast pairing combining Coral Island adventures with Bangkok temples and Chao Phraya dinner cruises.', 'highlights' => ['Coral Island Speedboat', 'Chao Phraya Dinner Cruise', 'Bangkok Sightseeing'], 'recommended_duration' => '4 Nights', 'hero_image' => '/media/destinations/thailand-temple.webp'],
                ],
            ],
            [
                'name' => 'Dubai',
                'slug' => 'dubai',
                'country' => 'United Arab Emirates',
                'region' => 'Middle East',
                'is_international' => true,
                'tagline' => 'Architectural Marvels, Desert Adventures & World-Class Entertainment',
                'overview' => 'Experience glittering skylines, Burj Khalifa observation decks, Marina Dhow Cruises, thrilling desert safaris, Miracle Garden, Global Village, and Abu Dhabi cultural landmarks.',
                'description' => 'Just Travel offers both tailor-made Dubai holidays and hosted Bengaluru group departures covering Dubai and Abu Dhabi with vetted stays, sightseeing tickets, and seamless transfers.',
                'best_time_to_visit' => [
                    ['season' => 'Nov–Mar (Peak Winter)', 'notes' => 'Pleasant daytime weather ideal for Global Village, Miracle Garden and desert safaris.'],
                    ['season' => 'Apr–Oct', 'notes' => 'Indoor attractions, Dubai Mall, luxury staycations and attractive seasonal hotel rates.'],
                ],
                'visa_info' => 'UAE tourist visa is required for Indian passport holders (subject to embassy/immigration criteria). We provide complete visa guidance and application support.',
                'currency_language' => 'UAE Dirham (AED) • Arabic & English',
                'recommended_duration' => '4 to 6 Nights',
                'top_attractions' => ['Burj Khalifa Levels 124 & 125', 'Dubai Marina Dhow Cruise', 'Desert Safari with BBQ Dinner', 'Abu Dhabi City Tour', 'Dubai Miracle Garden', 'Global Village', 'Dubai Mall & Fountain Show', 'Dubai Frame'],
                'things_to_do' => ['Sunset dune bashing & desert camp dinner', 'Ascend Burj Khalifa At The Top', 'Evening dhow cruise along Dubai Marina', 'Day excursion to Abu Dhabi'],
                'gallery' => ['/media/destinations/dubai-burj.webp', '/media/destinations/dubai-global-village.webp', '/media/destinations/dubai-mall.avif'],
                'faqs' => [
                    ['q' => 'Does the Dubai itinerary include Abu Dhabi?', 'a' => 'Yes, our 5N/6D Dubai package and Dubai Group Departure both include a full-day Abu Dhabi city tour.'],
                ],
                'hero_image' => '/media/destinations/dubai-burj.webp',
                'card_image' => '/media/destinations/dubai-burj.webp',
                'is_trending' => true,
                'sort_order' => 3,
                'seo_title' => 'Dubai Holiday Packages & Group Tours | Just Travel',
                'seo_description' => 'Explore Dubai and Abu Dhabi holiday packages from Bengaluru with Burj Khalifa, Desert Safari, Marina Dhow Cruise, Miracle Garden and Global Village.',
                'cities' => [
                    ['name' => 'Dubai', 'slug' => 'dubai-city', 'overview' => 'Iconic skyline, luxury malls, waterfront dhow cruises, and Arabian desert experiences.', 'highlights' => ['Burj Khalifa', 'Desert Safari', 'Marina Dhow Cruise', 'Dubai Frame'], 'recommended_duration' => '4–5 Nights', 'hero_image' => '/media/destinations/dubai-burj.webp'],
                    ['name' => 'Abu Dhabi', 'slug' => 'abu-dhabi', 'overview' => 'The UAE capital showcasing grand cultural architecture and waterfront boulevards.', 'highlights' => ['Abu Dhabi City Tour', 'Cultural Landmarks'], 'recommended_duration' => 'Day Excursion', 'hero_image' => '/media/destinations/dubai-mall.avif'],
                ],
            ],
            [
                'name' => 'Malaysia',
                'slug' => 'malaysia',
                'country' => 'Malaysia',
                'region' => 'Southeast Asia',
                'is_international' => true,
                'tagline' => 'Cosmopolitan Skylines, Misty Highlands & Island Cable Cars',
                'overview' => 'Combine Kuala Lumpur’s iconic skyline and Putrajaya with cool mountain air in Genting Highlands and coastal adventures in Langkawi.',
                'description' => 'Our Malaysia 5N/6D itinerary brings together city sightseeing, highland escapes, Langkawi SkyCab & SkyBridge panoramic rides, Pantai Cenang, and Eagle Square.',
                'best_time_to_visit' => [
                    ['season' => 'Dec–Apr', 'notes' => 'Ideal weather on Langkawi and the west coast with calm seas.'],
                    ['season' => 'May–Nov', 'notes' => 'Year-round city & Genting Highlands visits with pleasant tropical evenings.'],
                ],
                'visa_info' => 'Check current Malaysia Digital Arrival Card (MDAC) and visa exemption/e-Visa rules prior to departure; our team confirms requirements for your travel dates.',
                'currency_language' => 'Malaysian Ringgit (MYR) • Malay & English',
                'recommended_duration' => '5 to 6 Nights',
                'top_attractions' => ['Kuala Lumpur City Tour', 'Putrajaya & Genting Highlands', 'Langkawi SkyCab & SkyBridge', 'Pantai Cenang Beach', 'Dataran Lang (Eagle Square)'],
                'things_to_do' => ['Ride Langkawi SkyCab to SkyBridge', 'Explore Genting Highlands day excursion', 'Relax at Cenang Beach'],
                'gallery' => ['/media/destinations/malaysia.jpg'],
                'faqs' => [],
                'hero_image' => '/media/destinations/malaysia.jpg',
                'card_image' => '/media/destinations/malaysia.jpg',
                'is_trending' => true,
                'sort_order' => 4,
                'seo_title' => 'Malaysia Tour Packages | Kuala Lumpur, Genting & Langkawi | Just Travel',
                'seo_description' => 'Discover Malaysia 5N/6D holiday packages covering Kuala Lumpur, Genting Highlands and Langkawi.',
                'cities' => [
                    ['name' => 'Kuala Lumpur', 'slug' => 'kuala-lumpur', 'overview' => 'Vibrant capital combining modern towers, Putrajaya day trips, and easy access to Genting Highlands.', 'highlights' => ['KL City Tour', 'Putrajaya', 'Genting Highlands'], 'recommended_duration' => '3 Nights', 'hero_image' => '/media/destinations/malaysia.jpg'],
                    ['name' => 'Langkawi', 'slug' => 'langkawi', 'overview' => 'Archipelago jewel offering SkyCab, SkyBridge, Pantai Cenang, and Eagle Square.', 'highlights' => ['Langkawi SkyCab & SkyBridge', 'Pantai Cenang', 'Dataran Lang'], 'recommended_duration' => '2 Nights', 'hero_image' => '/media/destinations/malaysia.jpg'],
                ],
            ],
            [
                'name' => 'Sri Lanka',
                'slug' => 'sri-lanka',
                'country' => 'Sri Lanka',
                'region' => 'South Asia',
                'is_international' => true,
                'tagline' => 'Cultural Heritage, Scenic Hill Country & Coastal Forts',
                'overview' => 'Just a short flight from Bengaluru, Sri Lanka pairs Kandy’s cultural heartland with Galle’s coastal fort and Colombo’s vibrant city life.',
                'description' => 'Explore Sri Lanka’s rich heritage, lush tea-country landscapes, and golden coastlines with seamless intercity transfers and curated stays.',
                'best_time_to_visit' => [
                    ['season' => 'Dec–Apr', 'notes' => 'Sunny skies along the west and south coasts including Colombo and Galle.'],
                    ['season' => 'May–Sep', 'notes' => 'Great conditions for cultural triangle and hill country explorations.'],
                ],
                'visa_info' => 'Sri Lanka ETA / Tourist Visa is required for Indian travellers prior to arrival. Just Travel assists with visa documentation.',
                'currency_language' => 'Sri Lankan Rupee (LKR) • Sinhala, Tamil & English',
                'recommended_duration' => '4 to 6 Nights',
                'top_attractions' => ['Kandy City Tour', 'Colombo City Tour', 'Galle Fort Day Tour'],
                'things_to_do' => ['Heritage walks in Galle', 'Explore cultural Kandy', 'Coastal dining & city shopping in Colombo'],
                'gallery' => ['/media/destinations/sri-lanka.jpg'],
                'faqs' => [],
                'hero_image' => '/media/destinations/sri-lanka.jpg',
                'card_image' => '/media/destinations/sri-lanka.jpg',
                'is_trending' => true,
                'sort_order' => 5,
                'seo_title' => 'Sri Lanka Holiday Packages | Kandy, Colombo & Galle | Just Travel',
                'seo_description' => 'Plan your Sri Lanka 4N/5D holiday covering Kandy, Colombo and Galle with Just Travel.',
                'cities' => [
                    ['name' => 'Kandy', 'slug' => 'kandy', 'overview' => 'Scenic hill-country cultural capital.', 'highlights' => ['Kandy City Tour'], 'recommended_duration' => '2 Nights', 'hero_image' => '/media/destinations/sri-lanka.jpg'],
                    ['name' => 'Colombo & Galle', 'slug' => 'colombo-galle', 'overview' => 'Cosmopolitan capital and historic Dutch-era coastal fort.', 'highlights' => ['Colombo City Tour', 'Galle Day Excursion'], 'recommended_duration' => '2 Nights', 'hero_image' => '/media/destinations/sri-lanka.jpg'],
                ],
            ],
            [
                'name' => 'London',
                'slug' => 'london',
                'country' => 'United Kingdom',
                'region' => 'Europe',
                'is_international' => true,
                'tagline' => 'Royal Landmarks, West End Theatre & Wizarding World Magic',
                'overview' => 'Experience iconic London sights alongside the Warner Bros. Studio Tour – The Making of Harry Potter, King’s Cross Platform 9¾, and Leadenhall Market.',
                'description' => 'Designed for families and Harry Potter enthusiasts alike, our London 5N/6D itinerary pairs classic London landmarks with unforgettable studio magic.',
                'best_time_to_visit' => [
                    ['season' => 'May–Sep', 'notes' => 'Long daylight hours, blooming parks, and pleasant walking weather.'],
                    ['season' => 'Nov–Dec', 'notes' => 'Festive lights and winter charm across central London.'],
                ],
                'visa_info' => 'UK Standard Visitor Visa is required for Indian passport holders. Apply well in advance; Just Travel provides checklist & documentation support.',
                'currency_language' => 'British Pound (GBP) • English',
                'recommended_duration' => '5 to 7 Nights',
                'top_attractions' => ['Warner Bros. Studio Tour London', 'King’s Cross Platform 9¾', 'Leadenhall Market', 'London City Tour'],
                'things_to_do' => ['Step onto authentic Harry Potter film sets', 'Guided London sightseeing tour', 'Explore historic markets and Thames waterfront'],
                'gallery' => ['/media/destinations/london.webp'],
                'faqs' => [],
                'hero_image' => '/media/destinations/london.webp',
                'card_image' => '/media/destinations/london.webp',
                'is_trending' => true,
                'sort_order' => 6,
                'seo_title' => 'London Holiday Packages | London & Harry Potter Tour | Just Travel',
                'seo_description' => 'Book London 5N/6D packages featuring Warner Bros. Studio Tour, King’s Cross Station, Leadenhall Market and London city sightseeing.',
                'cities' => [
                    ['name' => 'London', 'slug' => 'london-city', 'overview' => 'Historic capital blending royal landmarks, museums, and iconic film locations.', 'highlights' => ['Warner Bros. Studio Tour', 'Platform 9¾', 'Leadenhall Market'], 'recommended_duration' => '5 Nights', 'hero_image' => '/media/destinations/london.webp'],
                ],
            ],
            [
                'name' => 'Europe',
                'slug' => 'europe',
                'country' => 'Europe (Multi-Country)',
                'region' => 'Europe',
                'is_international' => true,
                'tagline' => 'Scenic Eurail Journeys, Alpine Peaks & Timeless Capitals',
                'overview' => 'Journey through France, Netherlands, Switzerland, and Italy — from Disneyland Paris and Amsterdam canals to Jungfraujoch, Venice gondolas, and ancient Rome.',
                'description' => 'Our signature 12N/13D European Highlights holiday connects Paris, Amsterdam, Bruges, Zurich, the Black Forest, Jungfraujoch, Venice, Florence, Pisa, and Rome by scenic rail and guided excursions.',
                'best_time_to_visit' => [
                    ['season' => 'May–Sep', 'notes' => 'Peak alpine & Mediterranean season with warm days across Western Europe.'],
                    ['season' => 'Apr & Oct', 'notes' => 'Shoulder season with softer crowds and scenic autumn or spring colours.'],
                ],
                'visa_info' => 'Schengen Tourist Visa is required for Indian passport holders. Just Travel provides full documentation guidance and appointment planning.',
                'currency_language' => 'Euro (EUR) & Swiss Franc (CHF) • French, Dutch, German, Italian (English widely understood)',
                'recommended_duration' => '10 to 14 Nights',
                'top_attractions' => ['Disneyland Paris & Eiffel Tower', 'Amsterdam Canal Cruise & Bruges', 'Jungfraujoch – Top of Europe', 'Black Forest & Rhine Falls', 'Venice Gondola & Murano Island', 'Rome, Florence & Pisa'],
                'things_to_do' => ['Scenic Eurail journeys across borders', 'Cogwheel train to Jungfraujoch', 'Traditional Venice Gondola ride', 'Full-day Florence & Leaning Tower of Pisa tour'],
                'gallery' => ['/media/destinations/europe-paris.webp', '/media/destinations/europe-swiss.webp'],
                'faqs' => [],
                'hero_image' => '/media/destinations/europe-paris.webp',
                'card_image' => '/media/destinations/europe-swiss.webp',
                'is_trending' => true,
                'sort_order' => 7,
                'seo_title' => 'Europe Tour Packages | France, Netherlands, Switzerland & Italy | Just Travel',
                'seo_description' => 'Explore curated 12N/13D Europe holiday packages covering Paris, Amsterdam, Bruges, Zurich, Jungfraujoch, Venice, Florence and Rome.',
                'cities' => [
                    ['name' => 'Paris', 'slug' => 'paris', 'overview' => 'City of Light featuring Eiffel Tower, Champs-Élysées, Louvre, and Disneyland Paris.', 'highlights' => ['Disneyland Paris', 'Eiffel Tower', 'Seine Views'], 'recommended_duration' => '3 Nights', 'hero_image' => '/media/destinations/europe-paris.webp'],
                    ['name' => 'Zurich & Swiss Alps', 'slug' => 'zurich', 'overview' => 'Alpine gateway for Jungfraujoch – Top of Europe, Rhine Falls, and the Black Forest.', 'highlights' => ['Jungfraujoch', 'Rhine Falls', 'Black Forest'], 'recommended_duration' => '3 Nights', 'hero_image' => '/media/destinations/europe-swiss.webp'],
                ],
            ],
            [
                'name' => 'Iceland',
                'slug' => 'iceland',
                'country' => 'Iceland',
                'region' => 'Northern Europe',
                'is_international' => true,
                'tagline' => 'Land of Fire & Ice — Glaciers, Waterfalls & Geothermal Lagoons',
                'overview' => 'Experience Iceland’s Golden Circle, South Coast waterfalls, Reynisfjara black sand beach, whale watching cruises, and the soothing Blue Lagoon from Reykjavik.',
                'description' => 'A curated 6N/7D Reykjavik-based adventure featuring Thingvellir, Geysir, Gullfoss, Seljalandsfoss, Skógafoss, and optional Northern Lights tours.',
                'best_time_to_visit' => [
                    ['season' => 'Jun–Aug (Summer)', 'notes' => 'Midnight sun, accessible highlands, and prime whale watching.'],
                    ['season' => 'Sep–Mar (Northern Lights)', 'notes' => 'Aurora Borealis season, ice caves, and snow-draped waterfalls.'],
                ],
                'visa_info' => 'Iceland is part of the Schengen Area; a Schengen Visa is required for Indian travellers.',
                'currency_language' => 'Icelandic Króna (ISK) • Icelandic & English',
                'recommended_duration' => '6 to 8 Nights',
                'top_attractions' => ['Golden Circle (Thingvellir, Geysir, Gullfoss)', 'Seljalandsfoss & Skógafoss', 'Reynisfjara Black Sand Beach', 'Blue Lagoon Geothermal Spa', 'Whale Watching Cruise'],
                'things_to_do' => ['Walk behind Seljalandsfoss Waterfall', 'Soak in the mineral-rich Blue Lagoon', 'Spot Atlantic whales on a Reykjavik cruise'],
                'gallery' => ['/media/destinations/iceland.webp'],
                'faqs' => [],
                'hero_image' => '/media/destinations/iceland.webp',
                'card_image' => '/media/destinations/iceland.webp',
                'is_trending' => false,
                'sort_order' => 8,
                'seo_title' => 'Iceland Tour Packages | Golden Circle & Blue Lagoon | Just Travel',
                'seo_description' => 'Discover Iceland 6N/7D tour packages with Golden Circle, South Coast waterfalls, Whale Watching and Blue Lagoon admission.',
                'cities' => [
                    ['name' => 'Reykjavik', 'slug' => 'reykjavik', 'overview' => 'The world’s northernmost capital and base for Golden Circle, South Coast and Blue Lagoon tours.', 'highlights' => ['Hallgrímskirkja', 'Harpa Concert Hall', 'Blue Lagoon'], 'recommended_duration' => '6 Nights', 'hero_image' => '/media/destinations/iceland.webp'],
                ],
            ],
            [
                'name' => 'Singapore',
                'slug' => 'singapore',
                'country' => 'Singapore',
                'region' => 'Southeast Asia',
                'is_international' => true,
                'tagline' => 'Futuristic Skylines, Family Theme Parks & Garden Wonders',
                'overview' => 'Clean, vibrant and family-friendly — enjoy Universal Studios, Night Safari, Sentosa Island, Marina Bay, and Singapore Zoo.',
                'description' => 'Tailor-made 4N/5D and 5N/6D Singapore holidays (including optional Singapore–Kuala Lumpur combinations) crafted around your family or couple preferences.',
                'best_time_to_visit' => [
                    ['season' => 'Year-round', 'notes' => 'Warm tropical climate year-round; Feb–Apr typically sees less rainfall.'],
                ],
                'visa_info' => 'Singapore Tourist Visa is required for Indian passport holders prior to departure; Just Travel provides visa assistance.',
                'currency_language' => 'Singapore Dollar (SGD) • English, Mandarin, Malay, Tamil',
                'recommended_duration' => '4 to 6 Nights',
                'top_attractions' => ['Universal Studios Singapore', 'Night Safari & Singapore Zoo', 'Sentosa Island', 'Marina Bay Waterfront'],
                'things_to_do' => ['Experience Night Safari', 'Full day at Universal Studios & Sentosa', 'Custom perfume-making workshop & city tour'],
                'gallery' => ['/media/destinations/singapore.webp'],
                'faqs' => [],
                'hero_image' => '/media/destinations/singapore.webp',
                'card_image' => '/media/destinations/singapore.webp',
                'is_trending' => false,
                'sort_order' => 9,
                'seo_title' => 'Singapore Holiday Packages | Just Travel',
                'seo_description' => 'Customised Singapore holiday packages featuring Universal Studios, Night Safari, Singapore Zoo and Sentosa Island.',
                'cities' => [
                    ['name' => 'Singapore', 'slug' => 'singapore-city', 'overview' => 'Garden city offering world-class attractions, waterfront dining, and seamless transit.', 'highlights' => ['Universal Studios', 'Night Safari', 'Sentosa Island'], 'recommended_duration' => '4–5 Nights', 'hero_image' => '/media/destinations/singapore.webp'],
                ],
            ],
            [
                'name' => 'Maldives',
                'slug' => 'maldives',
                'country' => 'Maldives',
                'region' => 'Indian Ocean',
                'is_international' => true,
                'tagline' => 'Barefoot Luxury, Overwater Villas & Glass-Clear Lagoons',
                'overview' => 'A scattering of coral islands across the Indian Ocean — glass-clear lagoons, powder-white sand and overwater villas that open straight onto the sea.',
                'description' => 'Whether you’re planning a honeymoon, a family escape or simply switching off, Just Travel matches your island, resort, seaplane/speedboat transfer, and meal plan precisely to the holiday you have in mind.',
                'best_time_to_visit' => [
                    ['season' => 'Nov–Apr (Peak)', 'notes' => 'Dry, sunny and calm — ideal beach weather.'],
                    ['season' => 'May–Oct (Shoulder)', 'notes' => 'Greener rates, the odd shower, great value.'],
                ],
                'visa_info' => 'A free visa on arrival is granted to most nationalities including Indian passport holders — we confirm the latest requirements before travel.',
                'currency_language' => 'Maldivian Rufiyaa (MVR) & USD at resorts • Dhivehi & English',
                'recommended_duration' => '4 to 6 Nights',
                'top_attractions' => ['Overwater Villas with Private Decks', 'Offshore Coral Reef Snorkelling', 'Sunset Dolphin Cruise', 'Private Sandbank Picnic', 'Underwater Dining'],
                'things_to_do' => ['Sunset dolphin cruise', 'Private sandbank picnic', 'Snorkelling with reef sharks', 'Couples’ lagoon spa', 'Scenic seaplane transfer'],
                'gallery' => ['/media/destinations/maldives.webp', '/media/services/beach.jpg'],
                'faqs' => [
                    ['q' => 'Do Indians need a visa for the Maldives?', 'a' => 'A free visa on arrival is granted to most nationalities including Indian passport holders — we’ll confirm the latest requirements for you.'],
                    ['q' => 'How many nights should I plan for the Maldives?', 'a' => '4–6 nights is ideal for a relaxed trip.'],
                ],
                'hero_image' => '/media/destinations/maldives.webp',
                'card_image' => '/media/destinations/maldives.webp',
                'is_trending' => false,
                'sort_order' => 10,
                'seo_title' => 'Maldives Luxury Resorts & Honeymoon Packages | Just Travel',
                'seo_description' => 'Bespoke Maldives holidays with handpicked overwater resorts, seaplane or speedboat transfers and curated dining.',
                'cities' => [
                    ['name' => 'Malé & Resort Atolls', 'slug' => 'male-atolls', 'overview' => 'Private island resorts reached by scenic seaplane or speedboat from Velana International Airport.', 'highlights' => ['Overwater Villas', 'Coral Reef Snorkelling', 'Seaplane Transfers'], 'recommended_duration' => '4–6 Nights', 'hero_image' => '/media/destinations/maldives.webp'],
                ],
            ],
        ];

        foreach ($destinations as $dData) {
            $cities = $dData['cities'] ?? [];
            unset($dData['cities']);
            $dest = Destination::updateOrCreate(['slug' => $dData['slug']], $dData);
            foreach ($cities as $cData) {
                City::updateOrCreate(
                    ['destination_id' => $dest->id, 'slug' => $cData['slug']],
                    array_merge($cData, ['destination_id' => $dest->id])
                );
            }
        }

        // 8 Experience Categories (Section 6)
        $categories = [
            ['name' => 'Honeymoon Escapes', 'slug' => 'honeymoon-escapes', 'description' => 'Intimate, beautifully private journeys for two — from overwater villas in the Maldives to serene beaches in Krabi and Phuket.', 'image_url' => '/media/services/honeymoon.jpg', 'sort_order' => 1],
            ['name' => 'Family Adventures', 'slug' => 'family-adventures', 'description' => 'Joyful, thoughtfully paced holidays with comfortable stays, connecting options, and unforgettable experiences for every generation.', 'image_url' => '/media/services/family.jpg', 'sort_order' => 2],
            ['name' => 'Luxury Staycations', 'slug' => 'luxury-staycations', 'description' => 'Five-star indulgence without the long-haul — weekend escapes and luxury resort retreats close to home.', 'image_url' => '/media/services/staycation.webp', 'sort_order' => 3],
            ['name' => 'Beach Holidays', 'slug' => 'beach-holidays', 'description' => 'Sun-drenched coastlines, crystal lagoons, and island-hopping getaways across Thailand, Phu Quoc, and the Maldives.', 'image_url' => '/media/services/beach.jpg', 'sort_order' => 4],
            ['name' => 'Adventure & Experiential Travel', 'slug' => 'adventure-experiential-travel', 'description' => 'Glacier waterfalls in Iceland, desert dune safaris in Dubai, and mountain cable cars in Vietnam and Malaysia.', 'image_url' => '/media/services/adventure.webp', 'sort_order' => 5],
            ['name' => 'Cruise Holidays', 'slug' => 'cruise-holidays', 'description' => 'Ocean, river, and bay cruises matched to your taste — from Ha Long Bay and Chao Phraya to global ocean voyages.', 'image_url' => '/media/services/cruise.jpg', 'sort_order' => 6],
            ['name' => 'Group Travel', 'slug' => 'group-travel', 'description' => 'Confirmed Bengaluru group departures with like-minded travellers, tour manager assistance, and carefully curated itineraries.', 'image_url' => '/media/services/group.jpg', 'sort_order' => 7],
            ['name' => 'Corporate Retreats', 'slug' => 'corporate-retreats', 'description' => 'Seamless offsites, incentive travel, and MICE coordination managed end-to-end by dedicated travel coordinators.', 'image_url' => '/media/services/concierge.jpg', 'sort_order' => 8],
        ];

        foreach ($categories as $cat) {
            PackageCategory::updateOrCreate(['slug' => $cat['slug']], array_merge($cat, [
                'is_experience' => true,
                'is_active' => true,
                'seo_title' => $cat['name'] . ' | Just Travel',
                'seo_description' => $cat['description'],
            ]));
        }

        // 12 Existing Travel Services (Section 16)
        $services = [
            ['title' => 'Customised Packages', 'slug' => 'customised-packages', 'short_description' => 'Tailor-made itineraries designed entirely around you — your destinations, dates, pace and budget. No templates, no compromises.', 'benefits' => ['Personalised day-by-day plan', 'Handpicked stays', 'Private or shared transfers', 'Expert guidance'], 'image_url' => '/media/brand/planner-couple.webp', 'sort_order' => 1],
            ['title' => 'Luxury Staycations', 'slug' => 'luxury-staycations', 'short_description' => 'Five-star indulgence without the long-haul. Weekend escapes and city retreats at the finest hotels close to home.', 'benefits' => ['Premium rooms & suites', 'Spa and dining inclusions', 'Late check-out where available'], 'image_url' => '/media/services/staycation.webp', 'sort_order' => 2],
            ['title' => 'Honeymoon Packages', 'slug' => 'honeymoon-packages', 'short_description' => 'Intimate, beautifully private journeys for two — from overwater villas to hilltop hideaways.', 'benefits' => ['Romantic stays', 'Private experiences', 'Special touches', 'Honeymoon perks'], 'image_url' => '/media/services/honeymoon.jpg', 'sort_order' => 3],
            ['title' => 'Family Holidays', 'slug' => 'family-holidays', 'short_description' => 'Create unforgettable family memories with thoughtfully planned holidays filled with fun, comfort, adventure, and experiences for every generation.', 'benefits' => ['Family-friendly stays', 'Connecting rooms', 'Kid-suitable experiences', 'Flexible timings'], 'image_url' => '/media/services/family.jpg', 'sort_order' => 4],
            ['title' => 'Group & Corporate Travel', 'slug' => 'group-corporate-travel', 'short_description' => 'Seamless group travel for celebrations, reunions and companies — coordination from coach hire to conferences.', 'benefits' => ['Group rates', 'Logistics & transfers', 'Event support', 'Dedicated coordinator'], 'image_url' => '/media/services/group.jpg', 'sort_order' => 5],
            ['title' => 'Adventure & Experiential Travel', 'slug' => 'adventure-experiential-travel', 'short_description' => 'Experience thrilling adventures and unique activities with exciting journeys designed to create unforgettable memories and extraordinary experiences.', 'benefits' => ['Curated experiences', 'Expert local guides', 'Safety-first operators'], 'image_url' => '/media/services/adventure.webp', 'sort_order' => 6],
            ['title' => 'Cruise Holidays', 'slug' => 'cruise-holidays', 'short_description' => 'Ocean and river cruises across the world’s most beautiful routes, matched to your taste through assisted cruise planning.', 'benefits' => ['Cabin selection guidance', 'Shore excursions', 'Port transfers', 'Onboard planning'], 'image_url' => '/media/services/cruise.jpg', 'sort_order' => 7],
            ['title' => 'Curated Stays', 'slug' => 'curated-stays', 'short_description' => 'Access to handpicked hotels, resorts and boutique stays vetted for quality, location and value.', 'benefits' => ['Best-value luxury stays', 'Exclusive rates', 'Verified properties'], 'image_url' => '/media/destinations/maldives.webp', 'sort_order' => 8],
            ['title' => 'Visa Assistance', 'slug' => 'visa-assistance', 'short_description' => 'Guidance and support through visa requirements, documentation checklists, and application preparation.', 'benefits' => ['Document checklists', 'Application guidance', 'Status support'], 'image_url' => '/media/destinations/london.webp', 'sort_order' => 9],
            ['title' => 'Flights & Transfers', 'slug' => 'flights-transfers', 'short_description' => 'Smart airfare options and smooth, pre-arranged transfers door to door through assisted travel planning.', 'benefits' => ['Competitive airfare options', 'Airport pick-up & drop', 'Inter-city transfers'], 'image_url' => '/media/destinations/dubai-burj.webp', 'sort_order' => 10],
            ['title' => 'Travel Insurance', 'slug' => 'travel-insurance', 'short_description' => 'Comprehensive travel protection options to safeguard your trip against medical emergencies, delays, and unforeseen disruptions.', 'benefits' => ['Trip cover options', 'Partner-backed policies', 'Easy claims guidance'], 'image_url' => '/media/services/beach.jpg', 'sort_order' => 11],
            ['title' => '24/7 Concierge', 'slug' => '24-7-concierge', 'short_description' => 'A real person on call before, during and after your trip — for changes, questions, and on-trip assistance.', 'benefits' => ['Round-the-clock support', 'On-trip assistance', 'Single point of contact'], 'image_url' => '/media/services/concierge.jpg', 'sort_order' => 12],
        ];

        foreach ($services as $svc) {
            Service::updateOrCreate(['slug' => $svc['slug']], array_merge($svc, [
                'full_description' => $svc['short_description'] . ' Every service at Just Travel is coordinated by your dedicated travel expert so the whole journey works as one.',
                'faqs' => [
                    ['q' => 'How do I request ' . $svc['title'] . '?', 'a' => 'Submit an enquiry on this page or message our travel experts on WhatsApp (+91 96060 75001) with your dates and requirements.'],
                ],
                'is_active' => true,
                'seo_title' => $svc['title'] . ' | Just Travel',
                'seo_description' => $svc['short_description'],
            ]));
        }
    }
}
