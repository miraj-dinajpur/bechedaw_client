import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { WEBSITE_CONTEXT } from "@/app/lib/ai/website-context";

export const runtime = "nodejs";

const SERVER = process.env.NEXT_PUBLIC_SERVER_URL || process.env.SERVER_URL || "http://localhost:8000";

function pickSearchWords(text) {
  const stop = new Set(["i", "need", "want", "looking", "for", "a", "an", "the", "please", "show", "me", "under", "below", "in", "at", "dhaka", "bangladesh", "buy", "used", "new", "second", "hand", "secondhand", "good", "cheap", "best", "some", "any", "is", "there", "do", "you", "have", "what", "about", "and", "or", "to", "of", "get", "find"]);
  return text.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !stop.has(w));
}

async function fetchMatches(message) {
  const words = pickSearchWords(message);
  const queries = [];
  if (words.length) queries.push(words.join(" "));
  queries.push("");
  const all = new Map();
  for (const q of queries) {
    try {
      const url = q ? `${SERVER}/api/listings?search=${encodeURIComponent(q)}&limit=6` : `${SERVER}/api/listings/featured`;
      const r = await fetch(url, { cache: "no-store" });
      const d = await r.json().catch(() => ({}));
      for (const it of d.items || []) all.set(String(it._id), it);
      if (all.size >= 6) break;
    } catch {}
  }
  const maxMatch = message.toLowerCase().match(/(?:under|below|within|max)\s*\$?\s*([0-9][0-9,]*)/);
  let items = [...all.values()];
  if (maxMatch) {
    const lim = Number(maxMatch[1].replace(/,/g, ""));
    const f = items.filter((i) => Number(i.price) <= lim);
    if (f.length) items = f;
  }
  return items.slice(0, 6).map((i) => ({
    title: i.title,
    price: `$${Number(i.price).toLocaleString()}`,
    condition: i.condition,
    category: i.categoryName || "General",
    location: i.location,
    seller: i.seller?.businessName || i.seller?.name || "Verified seller",
    link: `/listings/${i._id}`,
  }));
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const messages = Array.isArray(body?.messages)
      ? body.messages.filter((m) => ["user", "assistant"].includes(m?.role) && typeof m?.content === "string")
          .slice(-12).map((m) => ({ role: m.role, content: m.content.trim().slice(0, 2000) }))
      : [];
    if (!messages.length || messages.at(-1).role !== "user")
      return NextResponse.json({ error: "Please send a valid message." }, { status: 400 });

    const lastUser = messages.at(-1).content;
    const matches = await fetchMatches(lastUser);
    const listingsText = matches.length
      ? matches.map((m, i) => `${i + 1}. ${m.title} — ${m.price}, ${m.condition}, ${m.location} (seller: ${m.seller}) — ${m.link}`).join("\n")
      : "No matching listings found right now.";

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const conversation = messages.map((m) => `${m.role === "assistant" ? "Assistant" : "Visitor"}: ${m.content}`).join("\n\n");
        const result = await ai.interactions.create({
          model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
          system_instruction: `You are the Bechedaw Assistant, the official shopping assistant of Bechedaw.com.
Answer based ONLY on the website context and the REAL LISTINGS DATA below. Never invent listings, prices or availability.
If a user describes a budget/location, recommend only from the listings data. Mention the listing link when recommending.
Reply in Bangla if the visitor writes in Bangla, otherwise English. Be concise and helpful.
WEBSITE CONTEXT:\n${WEBSITE_CONTEXT}\n\nREAL LISTINGS DATA (from the database, safe to expose):\n${listingsText}`,
          input: conversation,
          store: false,
          generation_config: { max_output_tokens: 700, thinking_level: "low" },
        });
        const reply = result.output_text;
        if (reply) return NextResponse.json({ reply, source: "gemini", listings: matches });
      } catch (e) {
        console.error("Gemini error, falling back:", e?.message);
      }
    }
    // Graceful fallback (also used when no GEMINI_API_KEY is configured):
    // answer strictly from real database listings + static site context, never invented data.
    const q = lastUser.toLowerCase();
    const isGreeting = /^(hi|hello|hey|hello there|hii+|assalamu alaikum|salam)[!.\s]*$/.test(q.trim()) || /\b(can you help|help me|what can you do|how can you help|who are you|what is this|your (name|function))\b/.test(q);
    const hasShoppingIntent = /(iphone|phone|bike|car|table|chair|book|jacket|fridge|laptop|under|below|budget|buy|looking|need|want|show|price)/.test(q);
    if (isGreeting && !hasShoppingIntent && !/(become a seller|payment|pay|review|ship|deliver|condition)/.test(q)) {
      return NextResponse.json({ reply: "Of course! I'm the Bechedaw Assistant. I can:\n\n• Find real listings for you — try “used iPhone under $300 in Dhaka”\n• Show featured deals — tap “Show featured listings” below\n• Explain conditions (new / like-new / used / refurbished)\n• Answer questions about buying, selling, Stripe payments and reviews\n\nWhat are you looking for today?", source: apiKey ? "fallback" : "database", listings: [] });
    }
    const faq =
      /(become a seller|sell on|start selling|sell.*bechedaw)/.test(q) ? "To sell on Bechedaw: 1) Register and choose Sell (or use Become a Seller from your buyer dashboard), 2) submit your business name, description and NID/document, 3) wait for admin approval — pending sellers can log in but cannot create listings yet, 4) once approved, create listings from Seller Dashboard -> Create Listing. Each listing is admin-approved before it goes public." :
      /(payment|pay|stripe|checkout)/.test(q) ? "Payments use Stripe Checkout: click Buy Now on a listing, confirm your shipping address, and pay on Stripe's secure page (test card 4242 4242 4242 4242). Our server verifies the payment with Stripe before your order is marked paid/confirmed, and the seller is notified to ship. If you cancel checkout, nothing is charged and the order stays pending/unpaid." :
      /(review|rating|star)/.test(q) ? "Reviews protect trust: you can review only after your order is delivered, exactly once per order, from the order details page. Ratings appear on the seller's profile and listing pages so other buyers can decide confidently." :
      /(ship|deliver|delivery|receive)/.test(q) ? "After verified payment the seller ships your item (order status: shipped). When it arrives, open the order and tap Mark as Delivered — then you can leave a review. You can track every step in the order timeline." :
      /(condition|like.new|used|refurbished)/.test(q) && !matches.length ? "Listing conditions: Brand New (unused), Like New (barely used, no visible wear), Used (normal wear, fully working), Refurbished (professionally restored). Always check the listing photos and description, and ask the seller via reviews history." : null;
    if (faq) return NextResponse.json({ reply: faq, source: apiKey ? "fallback" : "database", listings: matches });
    let reply;
    if (matches.length) {
      reply = `I found ${matches.length} matching listing${matches.length > 1 ? "s" : ""} from the marketplace:\n\n` +
        matches.map((m) => `• ${m.title} — ${m.price} (${m.condition}) in ${m.location}`).join("\n") +
        `\n\nTap a listing card below to see photos and buy securely with Stripe. Want a different budget or location? Tell me!`;
    } else {
      reply = `I couldn't find an exact match in the marketplace right now, and I won't invent listings. Try fewer keywords on the Browse page, or tell me a category (Electronics, Furniture, Vehicles, Books, Fashion, Home Appliances) and your budget — I can also explain how buying, selling and payments work here.`;
    }
    return NextResponse.json({ reply, source: apiKey ? "fallback" : "database", listings: matches });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json({ error: "Sorry, the assistant is unavailable right now. Please try again shortly." }, { status: 500 });
  }
}
