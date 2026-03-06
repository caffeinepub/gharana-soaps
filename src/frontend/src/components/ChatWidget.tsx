import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Send, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// ─── Response Engine ────────────────────────────────────────────────────────

function getResponse(input: string): string {
  const q = input.toLowerCase().trim();

  // Greeting
  if (/\b(hello|hi|hey|namaste|namaskar|hola)\b/.test(q)) {
    return "Namaste! 🙏 How can I help you today? Ask me about our soaps, ingredients, offers, or how to order!";
  }

  // Thank you
  if (/\b(thank|thanks|thankyou|dhanyawad)\b/.test(q)) {
    return "You're welcome! 😊 Is there anything else I can help you with about Gharana Soaps?";
  }

  // Offer / discount / sale / promo
  if (/\b(offer|discount|sale|promo|code|coupon|deal|holi)\b/.test(q)) {
    return "Currently there are no active offers. Stay tuned — exciting deals are coming soon! Keep an eye on our website. 🧼";
  }

  // Rose Garden
  if (/rose.?garden|rose soap/i.test(q)) {
    return "🌹 **Rose Garden** — A delicate blend of rose petal extract and glycerin for silky smooth skin. Perfect for dry skin. ₹299";
  }

  // Haldi Chandan
  if (/haldi.?chandan|turmeric|sandalwood|chandan/i.test(q)) {
    return "✨ **Haldi Chandan** — Ancient Ayurvedic blend of turmeric + sandalwood for radiant, glowing skin. A favourite in Indian households! ₹279";
  }

  // Neem Aloe
  if (/neem.?aloe|neem|aloe.?vera|aloe/i.test(q)) {
    return "🌿 **Neem Aloe** — Purifying neem leaf + cooling aloe vera for clear, healthy skin. Nature's best defense against acne & pollution. ₹249";
  }

  // Milk & Honey
  if (/milk.*honey|honey.*milk|milk.?and.?honey/i.test(q)) {
    return "🍯 **Milk & Honey** — Deeply moisturizing milk proteins with raw honey for ultra-nourished, supple skin. Pure luxury at home! ₹319";
  }

  // All products / soaps list
  if (
    /\b(soaps?|products?|range|all|list|catalog|what.*(have|sell|offer))\b/.test(
      q,
    )
  ) {
    return `We have 4 beautiful soaps 🧼

1. 🌹 **Rose Garden** — Moisturizing, rose fragrance — ₹299
2. ✨ **Haldi Chandan** — Herbal, turmeric+sandalwood — ₹279
3. 🌿 **Neem Aloe** — Herbal, neem+aloe vera — ₹249
4. 🍯 **Milk & Honey** — Luxury, milk proteins+honey — ₹319

Order directly from our website! 🛒`;
  }

  // Price
  if (
    /\b(price|cost|how much|rate|rupee|rs\.?|₹|cheap|expensive|afford)\b/.test(
      q,
    )
  ) {
    return `Here are our product prices:

• 🌹 Rose Garden — **₹299**
• ✨ Haldi Chandan — **₹279**
• 🌿 Neem Aloe — **₹249**
• 🍯 Milk & Honey — **₹319**

Order on our website with Cash on Delivery! 🛒`;
  }

  // Ingredients / natural / chemical
  if (
    /\b(ingredient|natural|chemical|paraben|sulfate|artificial|ayurved|herbal|organic|safe|pure)\b/.test(
      q,
    )
  ) {
    return "🌿 All Gharana soaps are made with 100% natural, Ayurvedic ingredients — cold-pressed oils, herbal extracts, and ancient recipes. No parabens, sulfates, or synthetic fragrances ever! Safe for all skin types, including sensitive skin. 💚";
  }

  // Eco / recycle / packaging / environment
  if (
    /\b(eco|recycle|recycl|packaging|environment|planet|plastic|green|biodegradable|sustainable)\b/.test(
      q,
    )
  ) {
    return "♻️ Our packaging is 100% biodegradable and plastic-free — seed paper wraps and recycled cardboard. Every Gharana purchase is a vote for a cleaner, greener planet. We care for your skin AND the Earth! 🌍";
  }

  // Delivery / shipping / Blinkit / Zepto
  if (
    /\b(blinkit|zepto|swiggy|instamart|delivery|shipping|fast|quick|10.?min|courier)\b/.test(
      q,
    )
  ) {
    return "🚀 We're coming soon on **Blinkit** (10-minute delivery) and **Zepto** (lightning fast)! Stay tuned. Currently order from our website directly — easy and convenient! 📦";
  }

  // Order / buy / purchase / cart
  if (
    /\b(order|buy|purchase|cart|checkout|shop|how to (buy|get|order))\b/.test(q)
  ) {
    return "🛒 You can add soaps to your cart directly on this page! Click **Add to Cart** on any product. We're also coming soon on **Blinkit** and **Zepto** for 10-minute delivery. 🚀 Easy as that!";
  }

  // Contact / email / phone / reach
  if (
    /\b(contact|email|phone|call|reach|support|help|address|location|jaipur|rajasthan)\b/.test(
      q,
    )
  ) {
    return "📧 hello@gharanasoaps.in\n📞 +91 98765 43210\n📍 Jaipur, Rajasthan, India\n\nWe'd love to hear from you! 🙏";
  }

  // About / brand / story / gharana / who
  if (
    /\b(about|brand|story|who|gharana|founder|history|heritage|artisan|handcraft)\b/.test(
      q,
    )
  ) {
    return "🏡 **Gharana Soaps™** brings the goodness of traditional Indian soap-making to every home. Handcrafted by skilled artisans in small batches using ancient cold-process methods. Pure. Natural. From our home to yours. We believe every bar should tell a story of care and heritage. 🙏";
  }

  // Rating / reviews / quality
  if (
    /\b(rating|review|quality|customer|star|feedback|trust|recommend)\b/.test(q)
  ) {
    return "⭐⭐⭐⭐⭐ All our soaps are rated 5 stars by our customers! Hundreds of verified buyers from Mumbai, Delhi, Bangalore, and across India trust Gharana for their daily skincare. 💛";
  }

  // Default fallback
  return "I'm not sure about that, but I'm here to help with anything about Gharana Soaps! Try asking about our products, ingredients, or how to order. 🧼";
}

// ─── Types ──────────────────────────────────────────────────────────────────

interface Message {
  id: number;
  role: "bot" | "user";
  text: string;
}

const QUICK_SUGGESTIONS = [
  { label: "What soaps do you have? 🧼", id: 1 },
  { label: "What are the prices? ₹", id: 2 },
  { label: "What are the ingredients? 🌿", id: 3 },
  { label: "How do I order? 🛒", id: 4 },
  { label: "Tell me about Gharana ♻️", id: 5 },
];

const WELCOME_MESSAGE: Message = {
  id: 0,
  role: "bot",
  text: "Namaste! 🙏 I'm Gharana AI, your soap companion. Ask me about our products, ingredients, prices, or how to order!",
};

// ─── TypingDots ──────────────────────────────────────────────────────────────

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block w-2 h-2 rounded-full"
          style={{ backgroundColor: "oklch(0.55 0.14 42)" }}
          animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
          transition={{
            duration: 0.9,
            repeat: Number.POSITIVE_INFINITY,
            delay: i * 0.18,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

// ─── MessageBubble ────────────────────────────────────────────────────────────

function MessageBubble({ message }: { message: Message }) {
  const isBot = message.role === "bot";

  // Parse bold text (**word**) and line breaks
  const renderText = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        const inner = part.slice(2, -2);
        return <strong key={`bold-${inner}`}>{inner}</strong>;
      }
      return part.split("\n").map((line, j, arr) => (
        <span key={`line-${part.slice(0, 8)}-${j}`}>
          {line}
          {j < arr.length - 1 && <br />}
        </span>
      ));
    });
  };

  return (
    <motion.div
      className={`flex items-end gap-2 mb-3 ${isBot ? "justify-start" : "justify-end"}`}
      initial={{ opacity: 0, y: 10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {isBot && (
        <div
          className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0 border"
          style={{ borderColor: "oklch(0.78 0.14 65 / 0.6)" }}
        >
          <img
            src="/assets/generated/gharana-logo-transparent.dim_400x400.png"
            alt="Gharana AI"
            className="w-full h-full object-contain bg-amber-50"
          />
        </div>
      )}
      <div
        className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
          isBot ? "rounded-bl-sm" : "rounded-br-sm"
        }`}
        style={
          isBot
            ? {
                backgroundColor: "oklch(0.975 0.015 75)",
                color: "oklch(0.22 0.05 50)",
                border: "1px solid oklch(0.88 0.04 65)",
              }
            : {
                backgroundColor: "oklch(0.55 0.14 42)",
                color: "oklch(0.99 0.005 70)",
              }
        }
      >
        {renderText(message.text)}
      </div>
    </motion.div>
  );
}

// ─── ChatWidget ───────────────────────────────────────────────────────────────

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);

  // Auto-scroll to bottom when new messages arrive (use count as proxy)
  const messageCount = messages.length;
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll triggered by count+typing changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messageCount, isTyping]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [isOpen]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: Message = {
      id: nextId.current++,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setShowSuggestions(false);
    setIsTyping(true);

    setTimeout(() => {
      const botResponse = getResponse(trimmed);
      const botMsg: Message = {
        id: nextId.current++,
        role: "bot",
        text: botResponse,
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <>
      {/* ── Chat Panel ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            data-ocid="chat.modal"
            className="fixed bottom-24 right-4 sm:right-6 z-50 flex flex-col overflow-hidden rounded-2xl shadow-2xl"
            style={{
              width: "min(380px, calc(100vw - 2rem))",
              height: "520px",
              backgroundColor: "oklch(0.975 0.015 75)",
              border: "1px solid oklch(0.88 0.04 65)",
              boxShadow:
                "0 20px 60px oklch(0.22 0.05 50 / 0.25), 0 4px 16px oklch(0.55 0.14 42 / 0.15)",
            }}
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.94 }}
            transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-3 flex-shrink-0"
              style={{ backgroundColor: "oklch(0.38 0.09 55)" }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-full overflow-hidden border-2 flex-shrink-0"
                  style={{ borderColor: "oklch(0.78 0.14 65 / 0.7)" }}
                >
                  <img
                    src="/assets/generated/gharana-logo-transparent.dim_400x400.png"
                    alt="Gharana AI"
                    className="w-full h-full object-contain bg-amber-50"
                  />
                </div>
                <div>
                  <p
                    className="font-display font-bold text-sm leading-tight"
                    style={{ color: "oklch(0.975 0.015 75)" }}
                  >
                    Gharana AI 🧴
                  </p>
                  <p
                    className="text-xs"
                    style={{ color: "oklch(0.75 0.04 65)" }}
                  >
                    Ask me anything about our soaps
                  </p>
                </div>
              </div>

              {/* Online indicator */}
              <div className="flex items-center gap-3">
                <span
                  className="flex items-center gap-1.5 text-xs"
                  style={{ color: "oklch(0.78 0.12 145)" }}
                >
                  <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
                  Online
                </span>
                <button
                  type="button"
                  data-ocid="chat.close_button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
                  style={{ color: "oklch(0.9 0.02 72)" }}
                  aria-label="Close chat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 px-4 py-3">
              <div>
                {messages.map((msg) => (
                  <MessageBubble key={msg.id} message={msg} />
                ))}

                {/* Typing indicator */}
                <AnimatePresence>
                  {isTyping && (
                    <motion.div
                      className="flex items-end gap-2 mb-3"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div
                        className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0 border"
                        style={{ borderColor: "oklch(0.78 0.14 65 / 0.6)" }}
                      >
                        <img
                          src="/assets/generated/gharana-logo-transparent.dim_400x400.png"
                          alt=""
                          className="w-full h-full object-contain bg-amber-50"
                        />
                      </div>
                      <div
                        className="rounded-2xl rounded-bl-sm"
                        style={{
                          backgroundColor: "oklch(0.975 0.015 75)",
                          border: "1px solid oklch(0.88 0.04 65)",
                        }}
                      >
                        <TypingDots />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Quick suggestion chips (shown after welcome, before first user message) */}
                <AnimatePresence>
                  {showSuggestions && (
                    <motion.div
                      className="mt-2 mb-1 flex flex-wrap gap-2"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.2 }}
                    >
                      {QUICK_SUGGESTIONS.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          data-ocid={
                            `chat.suggestion.${s.id}` as `chat.suggestion.${number}`
                          }
                          onClick={() => sendMessage(s.label)}
                          className="text-xs px-3 py-1.5 rounded-full font-medium transition-all hover:opacity-90 active:scale-95"
                          style={{
                            backgroundColor: "oklch(0.55 0.14 42 / 0.1)",
                            color: "oklch(0.45 0.12 42)",
                            border: "1px solid oklch(0.55 0.14 42 / 0.3)",
                          }}
                        >
                          {s.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div ref={bottomRef} />
              </div>
            </ScrollArea>

            {/* Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 px-3 py-3 flex-shrink-0 border-t"
              style={{ borderColor: "oklch(0.88 0.04 65)" }}
            >
              <input
                ref={inputRef}
                data-ocid="chat.input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about soaps, offers…"
                disabled={isTyping}
                className="flex-1 text-sm px-3 py-2 rounded-xl outline-none transition-all disabled:opacity-50"
                style={{
                  backgroundColor: "oklch(0.97 0.012 74)",
                  color: "oklch(0.22 0.05 50)",
                  border: "1px solid oklch(0.88 0.04 65)",
                }}
                aria-label="Chat message input"
              />
              <button
                type="submit"
                data-ocid="chat.submit_button"
                disabled={!input.trim() || isTyping}
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all hover:opacity-90 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: "oklch(0.55 0.14 42)",
                  color: "oklch(0.99 0.005 70)",
                }}
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Floating Toggle Button ── */}
      <motion.button
        type="button"
        data-ocid="chat.open_modal_button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="fixed bottom-6 right-4 sm:right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-2xl"
        style={{
          backgroundColor: "oklch(0.55 0.14 42)",
          color: "oklch(0.99 0.005 70)",
        }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.93 }}
        aria-label={isOpen ? "Close chat" : "Open Gharana AI chat"}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <X className="w-6 h-6" />
            </motion.span>
          ) : (
            <motion.span
              key="open"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <MessageCircle className="w-6 h-6" />
            </motion.span>
          )}
        </AnimatePresence>

        {/* Pulsing notification dot */}
        <AnimatePresence>
          {!isOpen && (
            <motion.span
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#ef4444" }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ duration: 0.2 }}
            >
              <motion.span
                className="absolute w-full h-full rounded-full"
                style={{ backgroundColor: "#ef4444" }}
                animate={{ scale: [1, 1.7, 1], opacity: [0.8, 0, 0.8] }}
                transition={{
                  duration: 1.8,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }}
              />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </>
  );
}
