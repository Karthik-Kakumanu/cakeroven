export function GET() {
  return new Response(`# Cake Roven

Cake Roven is a bakery, café and celebration venue in Brindavan Gardens, Guntur, Andhra Pradesh, India.

## Key pages
- Homepage: https://www.cakeroven.com/
- Food menu: https://www.cakeroven.com/menu
- Cakes: https://www.cakeroven.com/cakes
- Party hall: https://www.cakeroven.com/party-hall
- Rewards: https://www.cakeroven.com/rewards
- Contact: https://www.cakeroven.com/contact
- Delivery information: https://www.cakeroven.com/delivery-info
- About: https://www.cakeroven.com/about
- Privacy policy: https://www.cakeroven.com/privacy-policy
- Terms: https://www.cakeroven.com/terms

## Ordering
Standard cakes in ½ kg and 1 kg sizes can be ordered online. Cakes of 2 kg or more and custom designs require a bakery quotation. Delivery is available within a 7 km radius, subject to checkout validation.
`, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
