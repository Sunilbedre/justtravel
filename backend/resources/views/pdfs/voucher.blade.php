<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { font-family: DejaVu Sans, sans-serif; color: #102A43; font-size: 12px; line-height: 1.5; margin: 28px; }
  .header { border-bottom: 3px solid #103354; padding-bottom: 10px; margin-bottom: 16px; }
  .brand { font-size: 20px; font-weight: bold; color: #103354; }
  .badge { display: inline-block; padding: 4px 10px; background: #15803D; color: #fff; font-weight: bold; border-radius: 4px; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; }
  th, td { border: 1px solid #E2E8F0; padding: 7px 10px; text-align: left; }
  th { background: #F5F8FC; color: #103354; }
  .footer { margin-top: 24px; border-top: 1px solid #E2E8F0; padding-top: 10px; font-size: 10px; color: #64748B; }
</style>
</head>
<body>
  <div class="header">
    <div class="brand">JUST TRAVEL — BOOKING VOUCHER</div>
    <div>Booking Reference: <strong>{{ $booking->booking_ref }}</strong> &nbsp; <span class="badge">{{ strtoupper(str_replace('_', ' ', $booking->status)) }}</span></div>
  </div>
  <p>
    <strong>Primary Traveller:</strong> {{ $booking->primary_name }} ({{ $booking->primary_email }} | {{ $booking->primary_phone }})<br>
    <strong>Package:</strong> {{ $booking->package?->title ?? 'Custom Holiday Package' }}<br>
    <strong>Departure City:</strong> {{ $booking->departure_city ?? 'Bengaluru' }} |
    <strong>Travel Date:</strong> {{ $booking->travel_date?->format('d M Y') ?? 'TBD' }}<br>
    <strong>Room & Hotel Tier:</strong> {{ $booking->room_selection }} ({{ $booking->hotel_tier }})
  </p>

  <h3>Traveller Manifest</h3>
  <table>
    <tr><th>#</th><th>Full Name</th><th>Type</th><th>Nationality</th></tr>
    @foreach($booking->travellers as $idx => $t)
      <tr><td>{{ $idx + 1 }}</td><td>{{ $t->full_name }}</td><td>{{ ucfirst($t->traveller_type) }}</td><td>{{ $t->nationality }}</td></tr>
    @endforeach
  </table>

  <h3>Payment Summary</h3>
  <table>
    <tr><th>Total Package Cost</th><th>Paid Amount</th><th>Balance Due</th></tr>
    <tr><td>₹{{ number_format($booking->total_amount, 2) }}</td><td>₹{{ number_format($booking->paid_amount, 2) }}</td><td>₹{{ number_format($booking->balance_amount, 2) }}</td></tr>
  </table>

  <div class="footer">
    24/7 Support: +91 96060 82001 / +91 96060 75001 • info@just-travel.in • T2, 3rd Floor, Gem Plaza, Infantry Road, Bengaluru – 560001
  </div>
</body>
</html>
