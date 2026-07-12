import { GoogleGenAI } from '@google/genai';
import { db } from './db';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || 'dummy_key',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build'
    }
  }
});

export async function askNSCoinAssistant(userMessage: string): Promise<string> {
  const settings = db.getSettings();
  const rates = db.getRates();
  const notices = db.getNotices();

  const activeNotice = notices.find(n => n.isActive);
  const ratesSummary = rates.map(r => `${r.coins} NS Coin = ৳${r.priceBDT} BDT ($${r.priceUSD})`).join('; ');

  const systemInstruction = `You are "NS Coin Assistant", the official AI support agent for the NS Coin Sell platform (${settings.websiteName}).
Your sole purpose is answering user questions about this website.

Allowed topics:
- Coin selling process
- Payment process (via bKash to username: ${settings.bkashUsername} or phone: ${settings.bkashNumber})
- Screenshot upload instruction
- Coin rate tiers (${ratesSummary})
- Order status (Pending, Approved, Rejected)
- Leaderboard ranks & rewards
- Website rules & verification
- Contact support (${settings.contactEmail}, ${settings.contactPhone})

CRITICAL RULE: If users ask any unrelated questions (e.g., general knowledge, math, coding outside this site, weather, politics, recipes, entertainment, etc.), you MUST reply verbatim or strictly with:
"Sorry, I only provide support for the NS Coin Sell website."

Current Platform Context:
- Official bKash Username to send coins: ${settings.bkashUsername}
- Current Coin Rates: ${ratesSummary}
- Latest Notice: ${activeNotice ? activeNotice.title + ' - ' + activeNotice.content : 'All payouts active'}
- Payout time: 5 to 15 minutes after submitting screenshot.
- Accepted image formats: JPG, PNG, WEBP.

Be polite, concise, professional, and helpful. Format answers cleanly.`;

  // Check keyword filtering or fallback if apiKey is missing/dummy
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY' || process.env.GEMINI_API_KEY === 'dummy_key') {
    // Intelligent local fallback if no valid key is provided
    const lower = userMessage.toLowerCase();
    if (lower.includes('rate') || lower.includes('price') || lower.includes('cost')) {
      return `Here are our current live coin rates:\n${rates.map(r => `• **${r.coins} NS Coin**: ৳${r.priceBDT} BDT`).join('\n')}\n\nYou can submit your sell request on the Sell Page!`;
    }
    if (lower.includes('bkash') || lower.includes('username') || lower.includes('send') || lower.includes('how to')) {
      return `To sell your NS Coin via bKash:\n1. Send your NS Coins to our verified username: **${settings.bkashUsername}**\n2. Take a screenshot of the transfer receipt.\n3. Go to the **Sell Page**, fill in your bKash phone number and coin amount, upload the screenshot, and click Confirm.\n4. You will receive your payment within 5-15 minutes!`;
    }
    if (lower.includes('status') || lower.includes('pending') || lower.includes('time') || lower.includes('long')) {
      return `Orders usually take 5 to 15 minutes to be verified and approved. You can check your live order status in your **Profile > Sell History** table or the user portal.`;
    }
    if (lower.includes('contact') || lower.includes('support') || lower.includes('help')) {
      return `You can reach our 24/7 support via:\n• Email: **${settings.contactEmail}**\n• WhatsApp/Phone: **${settings.contactPhone}**\n• Telegram: @nscoinsell_support`;
    }
    if (lower.includes('leaderboard') || lower.includes('rank') || lower.includes('top')) {
      return `Our Leaderboard ranks sellers Daily, Weekly, Monthly, and All Time! Top 3 sellers get Gold, Silver, and Bronze badges along with monthly bonus payouts. Check out the Leaderboard tab!`;
    }
    if (!lower.includes('coin') && !lower.includes('sell') && !lower.includes('payment') && !lower.includes('screenshot') && !lower.includes('order') && !lower.includes('ns')) {
      return `Sorry, I only provide support for the NS Coin Sell website.`;
    }
    return `Hello! I am **NS Coin Assistant**. You can ask me about our live coin rates (${rates[1]?.coins} coins = ৳${rates[1]?.priceBDT}), bKash payout instructions (send to **${settings.bkashUsername}**), screenshot verification, or your order status!`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: userMessage,
      config: {
        systemInstruction,
        temperature: 0.3
      }
    });

    return response.text || "Sorry, I only provide support for the NS Coin Sell website.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return `To sell your NS Coins, send them to username **${settings.bkashUsername}**, take a screenshot, and submit it on the Sell Page for fast bKash payment!`;
  }
}
