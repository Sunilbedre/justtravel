<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { font-family: DejaVu Sans, sans-serif; color: #102A43; font-size: 12px; line-height: 1.5; margin: 28px; }
  .header { border-bottom: 3px solid #103354; padding-bottom: 10px; margin-bottom: 16px; }
  .brand { font-size: 20px; font-weight: bold; color: #103354; }
  .tagline { font-size: 9px; letter-spacing: 2px; color: #167BB8; }
  .box { background: #F5F8FC; border: 1px solid #E2E8F0; padding: 12px; margin: 12px 0; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0; }
  th, td { border: 1px solid #E2E8F0; padding: 7px 10px; text-align: left; }
  th { background: #103354; color: #fff; }
  .total { font-size: 15px; font-weight: bold; color: #103354; }
  .footer { margin-top: 24px; border-top: 1px solid #E2E8F0; padding-top: 10px; font-size: 10px; color: #64748B; }
</style>
</head>
<body>
  <div class="header">
    <div class="brand">JUST TRAVEL — TRAVEL QUOTATION</div>
    <div class="tagline">EXPLORE • EXPERIENCE • CHERISH</div>
  </div>
  <p>
    <strong>Quotation Ref:</strong> {{ $quotation->reference_code }} (Version {{ $version?->version_number ?? 1 }})<br>
    <strong>Prepared For:</strong> {{ $quotation->customer_name }} ({{ $quotation->customer_email }} | {{ $quotation->customer_phone }})<br>
    <strong>Holiday Title:</strong> {{ $quotation->title }}<br>
    <strong>Travellers:</strong> {{ $quotation->adults }} Adults, {{ $quotation->children }} Children<br>
    <strong>Valid Until:</strong> {{ $quotation->valid_until?->format('d M Y') ?? 'As advised' }}
  </p>

  @if($version && !empty($version->itinerary))
    <h3>Proposed Itinerary</h3>
    @foreach($version->itinerary as $day)
      <div class="box">
        <strong>Day {{ $day['day_number'] ?? '' }}: {{ $day['title'] ?? '' }}</strong><br>
        {{ $day['description'] ?? '' }}
      </div>
    @endforeach
  @endif

  @if($version)
    <h3>Pricing Summary</h3>
    <table>
      <tr><th>Component</th><th>Amount ({{ $quotation->currency }})</th></tr>
      <tr><td>Adults & Children Package Cost</td><td>₹{{ number_format($version->total_amount - $version->taxes_amount - $version->service_charge + $version->discount_amount, 2) }}</td></tr>
      <tr><td>Service Charge</td><td>₹{{ number_format($version->service_charge, 2) }}</td></tr>
      <tr><td>Taxes (GST / TCS)</td><td>₹{{ number_format($version->taxes_amount, 2) }}</td></tr>
      <tr><td>Discount</td><td>- ₹{{ number_format($version->discount_amount, 2) }}</td></tr>
      <tr><td class="total">Total Quotation Amount</td><td class="total">₹{{ number_format($version->total_amount, 2) }}</td></tr>
      <tr><td>Booking Deposit Required</td><td>₹{{ number_format($version->deposit_amount, 2) }}</td></tr>
    </table>
  @endif

  <div class="footer">
    Just Travel • T2, 3rd Floor, Gem Plaza, Infantry Road, Bengaluru – 560001 • +91 96060 82001 • info@just-travel.in
  </div>
</body>
</html>
