export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const PAYMONGO_SECRET = process.env.PAYMONGO_SECRET_KEY;
  const { amount, orderId, customerName, email, origin } = req.body;

  // If PayMongo key isn't set, tell frontend to use Direct GCash QR + Reference mode
  if (!PAYMONGO_SECRET) {
    return res.status(200).json({ mode: 'MANUAL_QR' });
  }

  try {
    const auth = Buffer.from(`${PAYMONGO_SECRET}:`).toString('base64');
    const response = await fetch('https://api.paymongo.com/v1/checkout_sessions', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        data: {
          attributes: {
            billing: { name: customerName, email: email },
            line_items: [{
              currency: 'PHP',
              amount: Math.round(amount * 100),
              name: `Pastel Petal & Clay Order ${orderId}`,
              quantity: 1
            }],
            payment_method_types: ['gcash'],
            success_url: `${origin}/products.html?paid=${orderId}`,
            cancel_url: `${origin}/products.html?cancelled=${orderId}`
          }
        }
      })
    });

    const data = await response.json();
    const checkoutUrl = data?.data?.attributes?.checkout_url;
    if (checkoutUrl) {
      return res.status(200).json({ mode: 'GATEWAY', checkoutUrl });
    }
    return res.status(200).json({ mode: 'MANUAL_QR' });
  } catch (err) {
    return res.status(200).json({ mode: 'MANUAL_QR' });
  }
}
