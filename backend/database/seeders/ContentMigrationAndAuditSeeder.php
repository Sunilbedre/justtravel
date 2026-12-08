<?php

namespace Database\Seeders;

use App\Models\ContentAuditFlag;
use App\Models\Destination;
use App\Models\Guide;
use App\Models\Redirect;
use App\Models\SeoMetadata;
use Illuminate\Database\Seeder;

class ContentMigrationAndAuditSeeder extends Seeder
{
    public function run(): void
    {
        $dests = Destination::all()->keyBy('slug');

        // 1. Travel Inspiration Guides (Section 12)
        $guides = [
            [
                'title' => 'Vietnam Travel Guide from Bengaluru: Best Time, Route & Visa Checklist',
                'slug' => 'vietnam-travel-guide-from-bengaluru',
                'category' => 'destination-guide',
                'destination_id' => $dests['vietnam']->id ?? null,
                'excerpt' => 'How to plan a 5 to 8 night Vietnam itinerary covering Hanoi, Ha Long Bay, Ninh Binh, Da Nang, Hoi An and Phu Quoc with e-Visa tips.',
                'content' => "Vietnam stretches across three distinct climate zones, making route planning essential when travelling from Bengaluru.\n\n**Choosing Your Route**\n- **5N/6D & 6N/7D Classic North + Central:** Combine Hanoi, Ha Long Bay, Ninh Binh, Da Nang, Ba Na Hills Golden Bridge, and Hoi An Ancient Town with a quick 1h20m domestic flight.\n- **6N/7D Island + Heritage:** Pair Phu Quoc’s beaches and Sun World Hon Thom cable car with Da Nang and Hoi An.\n- **7N/8D & 8N/9D Grand Explorer:** Add Ho Chi Minh City and Cu Chi Tunnels for a complete north-to-south journey.\n\n**Visa & Entry Essentials**\nIndian passport holders require a Vietnam e-Visa prior to travel. Ensure your passport has at least 6 months validity from the date of arrival. Select Just Travel packages and Bengaluru group departures include e-Visa assistance or full visa coverage as specified in package inclusions.",
                'cover_image' => '/media/destinations/vietnam-halong.avif',
                'published_at' => now()->subDays(10),
            ],
            [
                'title' => 'Phuket & Krabi vs Pattaya & Bangkok: Picking the Right Thailand Holiday',
                'slug' => 'phuket-krabi-vs-pattaya-bangkok-guide',
                'category' => 'destination-guide',
                'destination_id' => $dests['thailand']->id ?? null,
                'excerpt' => 'Compare Thailand’s island-hopping coast in Krabi & Phuket against city-and-beach energy in Bangkok & Pattaya.',
                'content' => "Thailand rewards both first-time visitors and repeat travellers, but choosing the right region shapes your entire trip.\n\n**Phuket & Krabi (Andaman Coast)**\nBest for honeymooners, beach lovers, and scenic island tours. Highlights include Phi Phi Island speedboats, Maya Bay, Krabi Four Islands by longtail boat, Emerald Pool & Hot Springs, Big Buddha, and YONA Beach Club.\n\n**Pattaya & Bangkok**\nIdeal for 4N/5D luxury escapes combining Coral Island speedboat excursions and coastal resorts like Avani Pattaya with Bangkok city sightseeing and a Chao Phraya dinner cruise.",
                'cover_image' => '/media/destinations/thailand-krabi.jpg',
                'published_at' => now()->subDays(8),
            ],
            [
                'title' => 'Dubai & Abu Dhabi Best Time to Visit: Global Village, Miracle Garden & Desert Safari',
                'slug' => 'dubai-abu-dhabi-best-time-to-visit',
                'category' => 'best-time',
                'destination_id' => $dests['dubai']->id ?? null,
                'excerpt' => 'When to plan your Dubai holiday to catch Miracle Garden and Global Village at their best, plus key visa and excursion tips.',
                'content' => "Dubai transforms between winter and summer seasons.\n\n**November to March (Peak Season)**\nOutdoor landmarks such as Dubai Miracle Garden and Global Village operate during the cooler months, making desert safaris, Marina Dhow Cruises, and full-day Abu Dhabi excursions comfortable from morning to night.\n\n**Must-Book Highlights**\nReserve Burj Khalifa At The Top (Levels 124 & 125) sunset slots early, pair Dubai Mall with the evening Fountain Show, and allow a full day for Abu Dhabi.",
                'cover_image' => '/media/destinations/dubai-burj.webp',
                'published_at' => now()->subDays(6),
            ],
            [
                'title' => 'Schengen & UK Visa Guidance for Indian Travellers: Timeline & Document Checklist',
                'slug' => 'schengen-uk-visa-guidance-india',
                'category' => 'visa-guide',
                'destination_id' => $dests['europe']->id ?? null,
                'excerpt' => 'Practical timelines, passport validity rules, and document checklists for Europe (Schengen) and London (UK) holidays.',
                'content' => "Planning a multi-country Europe tour or a London family holiday starts with timely visa preparation.\n\n**Key Preparation Steps**\n1. Apply 60–90 days ahead of your travel date.\n2. Keep your passport valid for at least 6 months beyond your return date with sufficient blank pages.\n3. Prepare confirmed itinerary alignment, accommodation confirmations, bank statements, employment/business proofs, and travel insurance.\n\n**Important Policy Note**\nAs outlined in Just Travel’s Charges & Cancellation Policy, visa approval rests solely with the respective embassy or consulate. Once a visa is approved, bookings become non-cancellable and non-refundable.",
                'cover_image' => '/media/destinations/europe-paris.webp',
                'published_at' => now()->subDays(4),
            ],
            [
                'title' => 'How to Choose Between a Fixed Group Departure and a Tailor-Made Private Holiday',
                'slug' => 'group-departure-vs-custom-private-holiday',
                'category' => 'travel-tips',
                'destination_id' => null,
                'excerpt' => 'Compare pricing predictability, flights, tour manager support, and pacing to pick the travel style that suits your group.',
                'content' => "At Just Travel, travellers choose between two distinct experiences:\n\n**Fixed Group Departures (from Bengaluru)**\nIdeal if you want confirmed departure dates, pre-blocked international flights, Indian meals where specified, tour manager support, and the company of like-minded travellers.\n\n**Customised Private Holidays**\nBest when you want full control over hotel categories (3★ to 5★ luxury), flexible travel dates, private airport transfers, and pace tailored around your family or honeymoon.",
                'cover_image' => '/media/brand/planner-couple.webp',
                'published_at' => now()->subDays(2),
            ],
            [
                'title' => 'Maldives Packing & Transfer Guide: Seaplane vs Speedboat Resorts',
                'slug' => 'maldives-seaplane-vs-speedboat-guide',
                'category' => 'travel-tips',
                'destination_id' => $dests['maldives']->id ?? null,
                'excerpt' => 'Understand Maldives resort transfers, free visa-on-arrival rules for Indian travellers, and the best months for calm lagoons.',
                'content' => "Choosing the right island in the Maldives starts with how you get there from Malé (Velana International Airport).\n\n- **Speedboat Resorts:** Close to Malé, offering quick transfers even for evening flight arrivals.\n- **Seaplane Resorts:** Reach remote coral atolls by daylight scenic flights, usually operating between sunrise and late afternoon.\n\nIndian passport holders currently receive a free visa on arrival (subject to passport validity and confirmed accommodation). Peak dry season runs from November to April, while May to October offers attractive shoulder-season value.",
                'cover_image' => '/media/destinations/maldives.webp',
                'published_at' => now()->subDay(),
            ],
        ];

        foreach ($guides as $g) {
            Guide::updateOrCreate(['slug' => $g['slug']], array_merge($g, [
                'is_published' => true,
                'seo_title' => $g['title'] . ' | Just Travel',
                'seo_description' => $g['excerpt'],
            ]));
        }

        // 2. 301 Redirects preserving all legacy WordPress URLs
        $redirects = [
            ['/vietnam-group-departures', '/packages/vietnam-group-departures'],
            ['/dubai-group-departures', '/packages/dubai-group-departures'],
            ['/thailand-escape-krabi-phuket', '/packages/thailand-escape-krabi-phuket'],
            ['/vietnam-5-nights-6-days', '/packages/vietnam-5-nights-6-days'],
            ['/sri-lanka-package', '/packages/sri-lanka-kandy-colombo'],
            ['/thailand-package', '/packages/thailand-phuket-krabi-5n-6d'],
            ['/london-packages', '/packages/london-harry-potter-tour-5n-6d'],
            ['/thailand-pattaya-bangkok', '/packages/thailand-pattaya-bangkok'],
            ['/thailand-phuket-premium-escape-4-nights-5-days', '/packages/thailand-phuket-premium-escape'],
            ['/thailand-getaway-krabi-phuket-5-nights-6-days', '/packages/thailand-phuket-krabi-5n-6d'],
            ['/thailand-getaway-krabi-phuket-5-nights-6-days-2', '/packages/thailand-phuket-krabi-5n-6d'],
            ['/thailand-package-thailand-phuket-krabi-5-nights-6-days', '/packages/thailand-phuket-krabi-5n-6d'],
            ['/france-netherlands-switzerland-italy', '/packages/france-netherlands-switzerland-italy'],
            ['/iceland-premium-tour-package-6-nights-7-days', '/packages/iceland-premium-tour-package'],
            ['/vietnam-premium-escape-da-nang-hanoi', '/packages/dubai-5-nights-6-days'],
            ['/vietnam-premium-escape-6-nights-7-days', '/packages/vietnam-premium-escape-6n-7d'],
            ['/vietnam-premium-escape-8-nights-9-days', '/packages/vietnam-premium-escape-8n-9d'],
            ['/vietnam-premium-escape-phu-quoc-da-nang', '/packages/vietnam-premium-escape-phu-quoc-da-nang'],
            ['/vietnam-premium-luxury-package', '/packages/vietnam-premium-luxury-package'],
            ['/vietnam-itenary-7-nights-8-days', '/packages/vietnam-7-nights-8-days'],
            ['/dubai-packages', '/destinations/dubai'],
            ['/singapore', '/destinations/singapore'],
            ['/malaysia', '/destinations/malaysia'],
            ['/maldives', '/destinations/maldives'],
            ['/our-services', '/services'],
            ['/book-now', '/plan-my-trip'],
            ['/privacy-policy-2', '/privacy-policy'],
        ];

        foreach ($redirects as [$from, $to]) {
            Redirect::updateOrCreate(['from_path' => $from], ['to_path' => $to, 'status_code' => 301, 'is_active' => true]);
        }

        // 3. SEO Landing Page Metadata (Section 19)
        $seoPages = [
            ['/vietnam-tour-packages-from-bangalore', 'Vietnam Tour Packages from Bangalore | Group & Custom Trips | Just Travel', 'Book Vietnam tour packages and fixed group departures from Bengaluru covering Hanoi, Ha Long Bay, Da Nang, Hoi An and Phu Quoc.'],
            ['/thailand-tour-packages-from-bangalore', 'Thailand Tour Packages from Bangalore | Phuket, Krabi & Bangkok | Just Travel', 'Explore Thailand holiday packages from Bengaluru for Phuket, Krabi, Pattaya and Bangkok with curated resorts and island tours.'],
            ['/dubai-holiday-packages', 'Dubai Holiday Packages & Abu Dhabi Tours | Just Travel', 'Discover Dubai 4N/5D and 5N/6D holiday packages and Bengaluru group departures with Burj Khalifa, Desert Safari and Marina Dhow Cruise.'],
            ['/international-group-tours-from-bangalore', 'International Group Tours from Bangalore | Fixed Departures | Just Travel', 'Join Just Travel hosted international group departures from Bengaluru with confirmed flights, hotels, sightseeing and tour manager support.'],
            ['/customised-international-holiday-packages', 'Customised International Holiday Packages | Just Travel', 'Design tailor-made international holidays around your travel dates, hotel preferences and budget with a dedicated travel expert.'],
            ['/honeymoon-packages-from-bangalore', 'Honeymoon Packages from Bangalore | Maldives, Thailand & Vietnam | Just Travel', 'Romantic tailor-made honeymoon escapes from Bengaluru across Maldives, Phu Quoc, Krabi, Phuket and Europe.'],
            ['/corporate-travel-management-in-bangalore', 'Corporate Travel Management & MICE in Bangalore | Just Travel', 'End-to-end corporate retreats, incentive travel, conferences and team offsites managed from Infantry Road, Bengaluru.'],
        ];

        foreach ($seoPages as [$path, $title, $desc]) {
            SeoMetadata::updateOrCreate(['path' => $path], [
                'title' => $title,
                'description' => $desc,
                'canonical_url' => 'https://just-travel.in' . $path,
                'og_title' => $title,
                'og_description' => $desc,
                'robots' => 'index,follow',
            ]);
        }

        // 4. Content Audit Flags from live just-travel.in inspection (Section 2 requirement)
        $flags = [
            ['url' => 'https://just-travel.in/vietnam-premium-escape-da-nang-hanoi/', 'title' => 'Dubai – 5 Nights / 6 Days', 'type' => 'package', 'slug' => 'dubai-5-nights-6-days', 'severity' => 'high', 'summary' => 'URL slug mismatch: Vietnam slug hosted Dubai 5N/6D package', 'details' => 'Legacy page ID 688 used slug /vietnam-premium-escape-da-nang-hanoi/ while the page title, price (₹65,000), and 6-day itinerary were all for Dubai & Abu Dhabi. Migrated under /packages/dubai-5-nights-6-days with a 301 redirect. Please confirm final price and inclusions.'],
            ['url' => 'https://just-travel.in/thailand-package-thailand-phuket-krabi-5-nights-6-days/', 'title' => 'Thailand package – Phuket & Krabi (5N/6D)', 'type' => 'package', 'slug' => 'thailand-phuket-krabi-5n-6d', 'severity' => 'high', 'summary' => 'Europe itinerary & ₹4,40,000 inclusions pasted into Thailand page', 'details' => 'Legacy page ID 714 started with ₹60,000 Phuket Days 1–2 and switched on Day 3 to Paris, Amsterdam, Zurich, Venice, and Rome with a ₹4,40,000 Europe inclusions block. Consolidated with verified Thailand 5N/6D package; confirm whether a ₹60,000 tier should exist separately.'],
            ['url' => 'https://just-travel.in/thailand-getaway-krabi-phuket-5-nights-6-days/', 'title' => 'Thailand Getaway – Krabi & Phuket (5N/6D)', 'type' => 'package', 'slug' => 'thailand-phuket-krabi-5n-6d', 'severity' => 'high', 'summary' => 'Duplicate pages (724 & 730) with repeated Day 1 text & Europe inclusions', 'details' => 'Legacy pages 724 and 730 listed ₹70,000 (2N Krabi + 3N Phuket, Dusit Thani Krabi), duplicated Day 1 text in Day 2, and included 12N Europe inclusions (Disneyland Paris, ₹4,40,000). Verify exact Day 2–6 itinerary and Dusit Thani Krabi pricing.'],
            ['url' => 'https://just-travel.in/thailand-phuket-premium-escape-4-nights-5-days/', 'title' => 'Thailand – Phuket Premium Escape (4N/5D)', 'type' => 'package', 'slug' => 'thailand-phuket-premium-escape', 'severity' => 'medium', 'summary' => 'Page header displayed Vietnam Luxury Package over Phuket itinerary', 'details' => 'Legacy page ID 732 showed "Vietnam Premium Luxury Package – Da Nang & Hanoi" in the hero while the itinerary, hotel (Zenseana Resort & Spa Phuket), and ₹40,000 price were for Phuket. Corrected header to Phuket; confirm supplier tax & YONA transfer terms.'],
            ['url' => 'https://just-travel.in/thailand-pattaya-bangkok/', 'title' => 'Thailand – Pattaya & Bangkok', 'type' => 'package', 'slug' => 'thailand-pattaya-bangkok', 'severity' => 'low', 'summary' => 'Eyebrow displayed "Vietnam itenary" above Pattaya & Bangkok', 'details' => 'Legacy page ID 738 had a leftover "Vietnam itenary" label above the Thailand – Pattaya & Bangkok package. Fixed during migration.'],
            ['url' => 'https://just-travel.in/iceland-premium-tour-package-6-nights-7-days/', 'title' => 'Iceland Premium Tour Package – 6N/7D', 'type' => 'package', 'slug' => 'iceland-premium-tour-package', 'severity' => 'medium', 'summary' => 'Day 4 (Whale Watching) duplicated Day 3 South Coast text', 'details' => 'Legacy page ID 698 repeated Day 3 Seljalandsfoss/Skógafoss copy inside Day 4 Whale Watching Experience. Rewritten cleanly for Whale Watching; confirm boat operator & timings.'],
            ['url' => 'https://just-travel.in/vietnam-premium-escape-6-nights-7-days/', 'title' => 'Vietnam Premium Escape (6N/7D)', 'type' => 'package', 'slug' => 'vietnam-premium-escape-6n-7d', 'severity' => 'high', 'summary' => 'Day 7 repeated Day 6 Ha Long Bay text & Hotels listed Ho Chi Minh / Hoi An', 'details' => 'Legacy page ID 682 (₹87,000, 3N Da Nang + 3N Hanoi) repeated Day 6 cruise text in Day 7 Departure and listed 4 cities under Hotels (incl. HCMC & Hoi An) alongside 3-Star in highlights vs 5-Star Marriott/Wyndham in itinerary. Please verify hotel tier for ₹87,000.'],
            ['url' => 'https://just-travel.in/vietnam-premium-escape-8-nights-9-days/', 'title' => 'Vietnam Premium Escape (8N/9D)', 'type' => 'package', 'slug' => 'vietnam-premium-escape-8n-9d', 'severity' => 'high', 'summary' => 'Domestic flights & HCMC sightseeing placed under Excludes; Day 6 & 9 duplicated', 'details' => 'Legacy page ID 665 placed "Ho Chi Minh City Sightseeing, Domestic Flights, Airport Transfers" inside Package Excludes and duplicated Day 5 into Day 6 and Day 8 into Day 9. Please verify domestic flight inclusion at ₹81,000.'],
            ['url' => 'https://just-travel.in/vietnam-premium-escape-phu-quoc-da-nang/', 'title' => 'Vietnam Premium Escape – Phu Quoc & Da Nang', 'type' => 'package', 'slug' => 'vietnam-premium-escape-phu-quoc-da-nang', 'severity' => 'medium', 'summary' => 'Hotels section listed Da Nang & Hanoi 5★ instead of Phu Quoc & Da Nang 4★', 'details' => 'Legacy page ID 659 itinerary and inclusions specify The Shells Resort & Spa Phu Quoc (4★) and Muong Thanh Luxury Da Nang (4★), whereas the Hotels widget showed Courtyard Marriott Da Nang & Wyndham Sky Lake Hanoi. Kept itinerary hotels; please confirm.'],
            ['url' => 'https://just-travel.in/singapore/', 'title' => 'Singapore Packages', 'type' => 'destination', 'slug' => 'singapore', 'severity' => 'high', 'summary' => 'Placeholder Elementor pricing "₨ 39 99 Monthly" on Singapore page', 'details' => 'Legacy page ID 277 displayed template placeholder pricing ("₨ 39 99 Monthly") and typo "hotel accomoldation". Set Singapore package to Custom Quotation mode with no fake price until verified rates are entered.'],
            ['url' => 'https://just-travel.in/malaysia/', 'title' => 'Malaysia', 'type' => 'package', 'slug' => 'malaysia-kl-genting-langkawi', 'severity' => 'medium', 'summary' => '"Harry Potter Fans" and "Sri Lanka visa" copied onto Malaysia page', 'details' => 'Legacy page ID 267 listed "Ideal for: Families & Harry Potter Fans" and "Package Excludes: Sri Lanka visa". Corrected to Malaysia; verify visa/MDAC wording and hotel category at ₹65,000.'],
            ['url' => 'https://just-travel.in/sri-lanka-package/', 'title' => 'Sri Lanka', 'type' => 'package', 'slug' => 'sri-lanka-kandy-colombo', 'severity' => 'low', 'summary' => '"Harry Potter Fans" copied onto Sri Lanka package', 'details' => 'Legacy page ID 928 listed "Ideal for: Families & Harry Potter Fans" (from London template). Removed template bleed.'],
            ['url' => 'https://just-travel.in/thailand-escape-krabi-phuket/', 'title' => 'Thailand & Vietnam 5N/6D CTA blocks', 'type' => 'package', 'slug' => 'thailand-escape-krabi-phuket', 'severity' => 'low', 'summary' => 'CTA text said "craft your perfect Dubai holiday" on Thailand & Vietnam pages', 'details' => 'Legacy pages 1049 and 1044 had "craft your perfect Dubai holiday" in the bottom CTA. Corrected per destination.'],
            ['url' => 'https://just-travel.in/terms-conditions/', 'title' => 'Terms & Conditions vs Contact Us', 'type' => 'policy', 'slug' => 'terms-conditions', 'severity' => 'high', 'summary' => 'Phone number conflict (+91 99000 63317 vs +91 96060 82001 / 75001) & refund timeline conflict', 'details' => 'Terms & Conditions (page 608) lists +91 99000 63317 and "15 to 45 working days" refund processing, whereas Contact Us/Footer uses +91 96060 82001 / +91 96060 75001 and Charges & Cancellation Policy (page 603) states "120 working days". Confirm authoritative phone and refund SLA before launch.'],
            ['url' => 'https://just-travel.in/our-services/', 'title' => 'Our Services – Travel Insurance', 'type' => 'service', 'slug' => 'travel-insurance', 'severity' => 'low', 'summary' => 'Travel Insurance description duplicated Flights & Transfers text', 'details' => 'Legacy page 16 copied "Smart airfare options and smooth, pre-arranged transfers door to door" under item 11 (Travel Insurance). Updated to accurate travel insurance description.'],
            ['url' => 'https://just-travel.in/about-us/', 'title' => 'About Us & Home Statistics', 'type' => 'settings', 'slug' => 'about-us', 'severity' => 'medium', 'summary' => 'Home/About counters showed "0+" / "0K+" and About Us stated "since 2002"', 'details' => 'Elementor counter widgets displayed 0+ / 0K+ / 0★ and one line claimed "since 2002". Omitted unverified counters as required; please verify founding year and genuine company metrics.'],
        ];

        foreach ($flags as $f) {
            ContentAuditFlag::updateOrCreate(
                ['source_url' => $f['url'], 'issue_summary' => $f['summary']],
                [
                    'source_page_title' => $f['title'],
                    'entity_type' => $f['type'],
                    'entity_slug' => $f['slug'],
                    'severity' => $f['severity'],
                    'details' => $f['details'],
                    'status' => 'open',
                ]
            );
        }
    }
}
