"use client";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! I'm the Bechedaw Assistant. Tell me what you're looking for — e.g. “I need a used iPhone under $300 in Dhaka” — or ask how buying, selling or payments work." },
  ]);
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isLoading]);
  const suggestions = ["Used iPhone under $300", "Show featured listings", "How do I become a seller?", "How does payment work?"];
  const send = async (text) => {
    const t = (text ?? input).trim();
    if (!t || isLoading) return;
    const next = [...messages, { role: "user", content: t }];
    setMessages(next); setInput(""); setError(""); setIsLoading(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Request failed");
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply, listings: data.listings || [] }]);
    } catch (e) { setError(e.message || "Could not reach the assistant. Please try again."); }
    finally { setIsLoading(false); }
  };
  return (
    <>
      {isOpen && (
        <section className="fixed bottom-20 right-4 z-50 flex h-[min(540px,78vh)] w-[min(370px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#151029] shadow-2xl">
          <div className="bg-brand-dark text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center"><Sparkles size={17} /></span>
              <div><h3 className="font-bold text-sm leading-tight">Bechedaw Assistant</h3><p className="text-[11px] opacity-75">AI shopping assistant · real listings only</p></div>
            </div>
            <button type="button" onClick={() => setIsOpen(false)} aria-label="Close chat" className="opacity-80 hover:opacity-100"><X size={19} /></button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
            {messages.map((m, i) => (
              <div key={i} className={`max-w-[88%] ${m.role === "user" ? "ml-auto" : ""}`}>
                <div className={`whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm ${m.role === "user" ? "bg-brand text-white rounded-br-md" : "bg-neutral-100 dark:bg-white/10 rounded-bl-md"}`}>{m.content}</div>
                {m.listings?.length > 0 && (
                  <div className="mt-1.5 space-y-1">
                    {m.listings.slice(0, 3).map((l, j) => (
                      <a key={j} href={l.link} className="block text-xs font-semibold text-brand-dark dark:text-indigo-300 bg-brand/10 dark:bg-brand/20 rounded-lg px-2.5 py-1.5 hover:underline">{l.title} — {l.price} · {l.location}</a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isLoading && <div className="flex items-center gap-2 text-sm opacity-60"><span className="w-4 h-4 border-2 border-brand/30 border-t-brand rounded-full animate-spin" /> Searching real listings…</div>}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div ref={endRef} />
          </div>
          <div className="px-3 pb-1.5 flex flex-wrap gap-1.5">
            {suggestions.map((s) => <button key={s} onClick={() => send(s)} className="text-[11px] font-semibold border border-brand/40 text-brand-dark dark:text-indigo-300 rounded-full px-2.5 py-1 hover:bg-brand/10">{s}</button>)}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 border-t border-neutral-200 dark:border-white/10 p-3">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Describe what you need…" className="min-w-0 flex-1 rounded-xl border border-neutral-300 dark:border-white/15 dark:bg-white/5 px-3 py-2 text-sm" />
            <button type="submit" disabled={!input.trim() || isLoading} className="bg-brand hover:bg-brand-dark text-white px-3.5 rounded-xl disabled:opacity-50" aria-label="Send"><Send size={16} /></button>
          </form>
        </section>
      )}
      <button type="button" onClick={() => setIsOpen((o) => !o)} className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full bg-brand hover:bg-brand-dark text-white font-bold text-sm pl-4 pr-5 py-3 shadow-xl">
        {isOpen ? <X size={18} /> : <MessageCircle size={18} />} {isOpen ? "Close" : "Bechedaw Assistant"}
      </button>
    </>
  );
}
