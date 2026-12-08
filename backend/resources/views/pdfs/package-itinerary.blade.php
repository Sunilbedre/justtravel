<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { font-family: DejaVu Sans, sans-serif; color: #102A43; font-size: 12px; line-height: 1.55; margin: 28px; }
  .header { border-bottom: 3px solid #103354; padding-bottom: 12px; margin-bottom: 18px; }
  .brand { font-size: 20px; font-weight: bold; color: #103354; }
  .tagline { font-size: 9px; letter-spacing: 2px; color: #167BB8; margin-top: 2px; }
  .title { font-size: 18px; font-weight: bold; color: #103354; margin: 12px 0 4px; }
  .meta { color: #475569; font-size: 11px; margin-bottom: 14px; }
  .box { background: #F5F8FC; border: 1px solid #E2E8F0; padding: 12px; border-radius: 6px; margin-bottom: 14px; }
  h3 { color: #103354; font-size: 14px; border-bottom: 1px solid #E2E8F0; padding-bottom: 4px; margin-top: 16px; }
  .day { margin-bottom: 10px; padding: 8px 10px; border-left: 3px solid #167BB8; background: #fff; }
  .day-title { font-weight: bold; color: #102A43; }
  ul { margin: 4px 0 8px 16px; padding: 0; }
  .footer { margin-top: 24px; border-top: 1px solid #E2E8F0; padding-top: 10px; font-size: 10px; color: #64748B; }
</style>
</head>
<body>
  <div class="header">
    <div class="brand">JUST TRAVEL</div>
    <div class="tagline">EXPLORE • EXPERIENCE • CHERISH</div>
  </div>
  <div class="title">{{ $package->title }}</div>
  <div class="meta">
    Destination: {{ $package->destination?->name }} | Duration: {{ $package->duration_nights }} Nights / {{ $package->duration_days }} Days |
    Cities: {{ implode(', ', $package->cities_covered ?? []) }}
  </div>
  <div class="box">
    <strong>Starting Price:</strong>
    @if($package->base_price_per_person > 0)
      ₹{{ number_format($package->offer_price_per_person ?: $package->base_price_per_person) }} per person {{ $package->price_note ? '(' . $package->price_note . ')' : '' }}
    @else
      Custom Quotation (Rates confirmed by Travel Expert)
    @endif
    <br>
    <strong>Overview:</strong> {{ $package->summary }}
  </div>

  <h3>Day-by-Day Itinerary</h3>
  @foreach($package->itineraries as $day)
    <div class="day">
      <div class="day-title">Day {{ $day->day_number }}: {{ $day->title }}</div>
      <div>{{ $day->description }}</div>
      @if($day->meals)<div><strong>Meals:</strong> {{ implode(', ', $day->meals) }}</div>@endif
      @if($day->accommodation)<div><strong>Accommodation:</strong> {{ $day->accommodation }}</div>@endif
    </div>
  @endforeach

  <h3>Inclusions</h3>
  <ul>@foreach($package->inclusions ?? [] as $inc)<li>{{ $inc }}</li>@endforeach</ul>

  <h3>Exclusions</h3>
  <ul>@foreach($package->exclusions ?? [] as $exc)<li>{{ $exc }}</li>@endforeach</ul>

  <div class="footer">
    Just Travel • T2, 3rd Floor, Gem Plaza, Infantry Road, Bengaluru – 560001 • +91 96060 82001 / +91 96060 75001 • info@just-travel.in
  </div>
</body>
</html>
