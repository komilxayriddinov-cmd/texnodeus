export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const botToken =
    process.env.VITE_TG_BOT_TOKEN ||
    process.env.TG_BOT_TOKEN ||
    "9292400434:AAEG1noBFkLHmQl8wKri4MHNNpsyUGmHCNY";
  const chatId =
    process.env.VITE_TG_CHAT_ID || process.env.TG_CHAT_ID || "8043946753";

  try {
    const { text } = req.body || {};
    if (!text) {
      return res.status(400).json({ ok: false, error: "Missing text" });
    }

    const tgRes = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML",
        }),
      }
    );

    const data = await tgRes.json();
    return res.status(tgRes.ok ? 200 : 500).json(data);
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err) });
  }
}
