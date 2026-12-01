export default async function handler(req, res) {
  const GAS_URL = process.env.GAS_WEBAPP_URL;
  const GEMINI_KEY = process.env.GEMINI_API_KEY;

  if (!GAS_URL) {
    return res.status(500).json({ status: 'error', message: 'Missing GAS_WEBAPP_URL env variable' });
  }

  try {
    // AI Virtual Assistant Endpoint
    if (req.method === 'POST' && req.body?.action === 'ai_chat') {
      const userMessage = req.body.message || '';
      const catalogContext = req.body.catalog || '';

      if (!GEMINI_KEY) {
        // Smart rule-based fallback if GEMINI_API_KEY is not yet configured
        return res.status(200).json({
          status: 'ok',
          reply: fallbackAssistant(userMessage)
        });
      }

      const aiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `You are Pip, the cute whimsical virtual assistant for Pastel Petal & Clay, a handmade jewelry & accessories shop in the Philippines. Be warm, concise, and helpful. Store catalog: ${catalogContext}. Shipping: ₱85 Metro Manila, ₱120 Provincial via J&T/Lalamove. Payment: GCash. Custom orders take 3-5 days. Customer asks: ${userMessage}`
              }]
            }]
          })
        }
      );
      const aiData = await aiRes.json();
      const reply = aiData?.candidates?.[0]?.content?.parts?.[0]?.text || fallbackAssistant(userMessage);
      return res.status(200).json({ status: 'ok', reply });
    }

    // Forward GET requests to Google Apps Script
    if (req.method === 'GET') {
      const query = new URLSearchParams(req.query).toString();
      const response = await fetch(`${GAS_URL}?${query}`, { redirect: 'follow' });
      const data = await response.json();
      return res.status(200).json(data);
    }

    // Forward POST requests to Google Apps Script
    if (req.method === 'POST') {
      const response = await fetch(GAS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(req.body),
        redirect: 'follow'
      });
      const data = await response.json();
      return res.status(200).json(data);
    }

    return res.status(405).json({ status: 'error', message: 'Method not allowed' });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: error.message });
  }
}

function fallbackAssistant(msg) {
  const q = msg.toLowerCase();
  if (q.includes('gcash') || q.includes('pay')) {
    return "We accept GCash! At checkout, you can pay directly via our GCash QR/number or instant GCash checkout and enter your 13-digit GCash reference number.";
  }
  if (q.includes('ship') || q.includes('delivery')) {
    return "We ship nationwide across the Philippines! Standard shipping is ₱85 (Metro Manila) and ₱120 (Provincial), dispatched in 1–2 business days.";
  }
  if (q.includes('custom')) {
    return "Yes! We love custom pastel colorways! Send us a message on our Contact page with your preferred charms and colors (takes 3–5 days to handcraft).";
  }
  return "Hiya! I'm Pip, your whimsy craft fairy! Ask me about our handmade clay earrings, pearl bracelets, GCash checkout, or shipping rates.";
}
