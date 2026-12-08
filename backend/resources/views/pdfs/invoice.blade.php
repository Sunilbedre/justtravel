<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { font-family: DejaVu Sans, sans-serif; color: #102A43; font-size: 12px; line-height: 1.5; margin: 28px; }
  .header { border-bottom: 3px solid #103354; padding-bottom: 10px; margin-bottom: 16px; }
  .brand { font-size: 20px; font-weight: bold; color: #103354; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; }
  th, td { border: 1px solid #E2E8F0; padding: 8px 10px; text-align: left; }
  th { background: #103354; color: #fff; }
  .footer { margin-top: 24px; border-top: 1px solid #E2E8F0; padding-top: 10px; font-size: 10px; color: #64748B; }
</style>
</head>
<body>
  <div class="header">
    <div class="brand">JUST TRAVEL — TAX INVOICE & PAYMENT RECEIPT</div>
    <div>Booking Ref: <strong>{{ $booking->booking_ref }}</strong></div>
  </div>
  <p>
    <strong>Billed To:</strong> {{ $booking->gst_company ?: $booking->primary_name }}<br>
    @if($booking->gst_number)<strong>GSTIN:</strong> {{ $booking->gst_number }}<br>@endif
    <strong>Address:</strong> {{ $booking->billing_address ?: 'India' }}<br>
    <strong>Email / Phone:</strong> {{ $booking->primary_email }} / {{ $booking->primary_phone }}
  </p>

  <h3>Cost Breakdown</h3>
  <table>
    <tr><th>Description</th><th>Amount (INR)</th></tr>
    <tr><td>Package Base Cost ({{ $booking->adults }} Adults, {{ $booking->children }} Children)</td><td>₹{{ number_format($booking->base_amount, 2) }}</td></tr>
    <tr><td>Optional Add-ons</td><td>₹{{ number_format($booking->addons_amount, 2) }}</td></tr>
    <tr><td>Coupon / Offer Discount</td><td>- ₹{{ number_format($booking->discount_amount, 2) }}</td></tr>
    <tr><td>Applicable Taxes (GST & TCS)</td><td>₹{{ number_format($booking->tax_amount, 2) }}</td></tr>
    <tr><th>Total Invoice Value</th><th>₹{{ number_format($booking->total_amount, 2) }}</th></tr>
  </table>

  <h3>Verified Payments</h3>
  <table>
    <tr><th>Receipt #</th><th>Stage</th><th>Gateway Ref</th><th>Status</th><th>Amount</th></tr>
    @foreach($booking->payments->where('status', 'captured') as $pay)
      <tr>
        <td>{{ $pay->receipt_number }}</td>
        <td>{{ ucfirst($pay->payment_stage) }}</td>
        <td>{{ $pay->gateway_payment_id ?? $pay->gateway_order_id }}</td>
        <td>{{ strtoupper($pay->status) }}</td>
        <td>₹{{ number_format($pay->amount, 2) }}</td>
      </tr>
    @endforeach
  </table>

  <div class="footer">
    Just Travel • T2, 3rd Floor, Gem Plaza, Infantry Road, Bengaluru – 560001 • info@just-travel.in
  </div>
</body>
</html>
