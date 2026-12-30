import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquare, X, Send, Sparkles, User, Bot, Minimize2 } from "lucide-react";
import { chatWithAssistant, isAIEnabled } from "../lib/gemini";
import { cn } from "../lib/utils";

interface Message {
  role: "user" | "bot";
  text: string;
}

const SUGGESTED_PROMPTS = [
  "Summarize the current research",
  "Explain quantum coherence mapping",
  "What are the latest publications?",
];

export default function ResearchAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: "Greetings. I am the Nexus Research Assistant. How can I assist your scientific inquiries today?" }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (preset?: string) => {
    const userMsg = (preset ?? input).trim();
    if (!userMsg || isTyping) return;

    setInput("");
    // Pass the real conversation history so follow-up questions keep context.
    const history = messages.map((m) => ({ role: m.role, text: m.text }));
    setMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setIsTyping(true);

    const botResponse = await chatWithAssistant(history, userMsg);

    setMessages(prev => [...prev, { role: "bot", text: botResponse || "Error in synaptic transmission. Please repeat." }]);
    setIsTyping(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-[calc(100vw-3rem)] max-w-[400px] h-[500px] max-h-[calc(100dvh-7rem)] bg-neutral-900 border border-neutral-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-neutral-800 bg-neutral-900 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Sparkles size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-tight">Research Assistant</h3>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] text-emerald-500 uppercase font-mono tracking-widest">Systems Active</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-neutral-500 hover:text-white transition-colors"
              >
                <Minimize2 size={20} />
              </button>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin"
            >
              {messages.map((msg, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "flex flex-col gap-1 max-w-[85%]",
                    msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
                  )}
                >
                  <div className={cn(
                    "p-3 rounded-2xl text-sm leading-relaxed",
                    msg.role === "user" 
                      ? "bg-emerald-500 text-black font-medium rounded-tr-none" 
                      : "bg-neutral-800 text-neutral-200 rounded-tl-none border border-neutral-700"
                  )}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex items-center gap-2 text-neutral-500 italic text-xs ml-2">
                  <div className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce" />
                  <div className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                  Synthesizing insight...
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-neutral-800 bg-neutral-900">
              <div className="relative group">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  autoFocus
                  aria-label="Message the research assistant"
                  placeholder="Ask about methodology or data..."
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-emerald-500 transition-all placeholder:text-neutral-500"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || isTyping}
                  className="absolute right-2 top-1.5 p-1.5 rounded-lg bg-emerald-500 text-black hover:bg-emerald-400 disabled:opacity-50 disabled:grayscale transition-all"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close research assistant" : "Open research assistant"}
        aria-expanded={isOpen}
        className={cn(
          "w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl transition-all",
          isOpen 
            ? "bg-neutral-800 text-white border border-neutral-700" 
            : "bg-emerald-500 text-black hover:bg-emerald-400"
        )}
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </motion.button>
    </div>
  );
}
