export interface Destination {
  id: number;
  name: string;
  slug: string;
  country: string;
  region?: string;
  is_international: boolean;
  tagline?: string;
  overview?: string;
  description?: string;
  best_time_to_visit?: Array<{ season: string; notes: string }>;
  visa_info?: string;
  currency_language?: string;
  recommended_duration?: string;
  top_attractions?: string[];
  things_to_do?: string[];
  gallery?: string[];
  faqs?: Array<{ q: string; a: string }>;
  hero_image?: string;
  card_image?: string;
  is_trending: boolean;
  packages_count?: number;
  starting_price?: number | null;
  cities?: City[];
  packages?: TravelPackage[];
  guides?: Guide[];
  seo_title?: string;
  seo_description?: string;
}

export interface City {
  id: number;
  destination_id: number;
  name: string;
  slug: string;
  overview?: string;
  highlights?: string[];
  best_time_to_visit?: string;
  recommended_duration?: string;
  hero_image?: string;
  is_popular: boolean;
}

export interface PackageCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  packages_count?: number;
}

export interface PackageItinerary {
  id: number;
  day_number: number;
  title: string;
  description?: string;
  activities?: string[];
  meals?: string[];
  accommodation?: string;
  transportation?: string;
  image_url?: string;
}

export interface Hotel {
  id: number;
  name: string;
  star_rating: number;
  location?: string;
  description?: string;
  amenities?: string[];
  pivot?: { tier_label: string; nights: number; room_category?: string };
}

export interface RoomCategory {
  id: number;
  name: string;
  hotel_tier: string;
  adult_price_delta: number;
  child_with_bed_price: number;
  child_no_bed_price: number;
  infant_price: number;
  single_supplement: number;
}

export interface AddOn {
  id: number;
  name: string;
  description?: string;
  price: number;
  pricing_type: 'per_person' | 'per_booking' | 'per_night';
}

export interface Departure {
  id: number;
  package_id: number;
  departure_date: string;
  return_date: string;
  departure_airport: string;
  departure_city: string;
  max_capacity: number;
  confirmed_bookings: number;
  reserved_seats: number;
  available_seats: number;
  adult_price: number;
  child_with_bed_price: number;
  child_no_bed_price: number;
  infant_price: number;
  single_supplement: number;
  twin_sharing_price: number;
  triple_sharing_price?: number;
  booking_deposit: number;
  booking_deadline?: string;
  status: 'upcoming' | 'open' | 'limited' | 'sold_out' | 'closed' | 'confirmed' | 'cancelled';
  package?: TravelPackage;
}

export interface TravelPackage {
  id: number;
  destination_id: number;
  title: string;
  slug: string;
  subtitle?: string;
  summary?: string;
  overview?: string;
  duration_nights: number;
  duration_days: number;
  cities_covered?: string[];
  departure_cities?: string[];
  base_price_per_person: number;
  offer_price_per_person?: number | null;
  currency: string;
  booking_mode: 'instant' | 'request' | 'custom';
  booking_deposit_per_person: number;
  includes_flights: boolean;
  includes_hotel: boolean;
  includes_meals: boolean;
  includes_sightseeing: boolean;
  includes_transfers: boolean;
  includes_visa: boolean;
  meal_plan?: string;
  hotel_category_summary?: string;
  tour_type: 'private' | 'group' | 'both';
  is_bestselling: boolean;
  is_featured: boolean;
  is_international: boolean;
  is_domestic: boolean;
  is_honeymoon: boolean;
  is_family: boolean;
  is_luxury: boolean;
  is_group_tour: boolean;
  hero_image?: string;
  highlights?: string[];
  inclusions?: string[];
  exclusions?: string[];
  policies?: { deposit?: string; cancellation?: string; visa?: string };
  faqs?: Array<{ q: string; a: string }>;
  price_note?: string;
  destination?: Destination;
  categories?: PackageCategory[];
  itineraries?: PackageItinerary[];
  media?: Array<{ id: number; url: string; alt_text?: string; caption?: string }>;
  hotels?: Hotel[];
  room_categories?: RoomCategory[];
  departures?: Departure[];
  reviews?: Review[];
}

export interface Coupon {
  id: number;
  code: string;
  title: string;
  description?: string;
  discount_type: 'fixed' | 'percentage';
  discount_value: number;
  valid_from: string;
  valid_until: string;
  terms?: string;
}

export interface Review {
  id: number;
  customer_name: string;
  customer_location?: string;
  trip_title?: string;
  rating: number;
  content: string;
  media_url?: string;
  video_url?: string;
  travel_date?: string;
}

export interface Guide {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt?: string;
  content: string;
  cover_image?: string;
  author_name: string;
  published_at?: string;
  destination?: Destination;
}

export interface ServiceItem {
  id: number;
  title: string;
  slug: string;
  short_description?: string;
  full_description?: string;
  benefits?: string[];
  faqs?: Array<{ q: string; a: string }>;
  image_url?: string;
}
