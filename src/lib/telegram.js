const TG_BOT_TOKEN =
  import.meta.env.VITE_TG_BOT_TOKEN ||
  "9292400434:AAEG1noBFkLHmQl8wKri4MHNNpsyUGmHCNY";
const TG_CHAT_ID = import.meta.env.VITE_TG_CHAT_ID || "8043946753";

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatNum(num) {
  return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export async function sendOrderToTelegram(order) {
  const itemsLines = (order.items || [])
    .map(
      (item, idx) =>
        `${idx + 1}. <b>${escapeHtml(item.name)}</b> × ${item.qty} — ${formatNum(
          item.price * item.qty
        )} so'm`
    )
    .join("\n");

  const text = [
    "🛒 <b>Yangi buyurtma — Texnodeus</b>",
    "",
    `👤 <b>Mijoz:</b> ${escapeHtml(order.customerName)}`,
    `📞 <b>Telefon:</b> ${escapeHtml(order.phone)}`,
    `📍 <b>Manzil:</b> ${escapeHtml(order.address)}`,
    "",
    itemsLines ? `📦 <b>Mahsulotlar:</b>\n${itemsLines}\n` : "",
    `💰 <b>Jami to'lov:</b> ${formatNum(order.total)} so'm`,
    `🕒 <b>Vaqt:</b> ${escapeHtml(order.date)}`,
  ]
    .filter(Boolean)
    .join("\n");

  // 1. Try Vercel Serverless Function first (bypasses client ISP blocks)
  try {
    const apiRes = await fetch("/api/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (apiRes.ok) return true;
  } catch {
    // Fallback below if running locally without Vercel functions
  }

  // 2. Fallback to direct Telegram Bot API
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: TG_CHAT_ID,
          text,
          parse_mode: "HTML",
        }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}
