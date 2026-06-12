import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Sparkles, Send, RefreshCw, Bot, User, HelpCircle, Coins } from "lucide-react";
import { ChatMessage, Expense, SavingGoal } from "../types";

interface FinanceChatProps {
  expenses: Expense[];
  goals: SavingGoal[];
  monthlyBudget: number;
}

const SHORTCUT_QUESTIONS = [
  "Como posso economizar R$ 200 este mês?",
  "Análise rápida dos meus maiores gastos",
  "Dicas para guardar reserva de emergência",
  "Meu orçamento atual está saudável?"
];

export default function FinanceChat({ expenses, goals, monthlyBudget }: FinanceChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: "Olá! Sou o **EcoBot**, seu consultor financeiro pessoal 🌿. Tenho acesso ao seu orçamento e despesas atuais. Como posso te orientar hoje para ajudar com seu bolso e suas metas?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on send message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      const response = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          expenses,
          goals,
          monthlyBudget
        })
      });

      const data = await response.json();
      if (data.success) {
        setMessages((prev) => [
          ...prev,
          {
            id: Math.random().toString(),
            role: "model",
            text: data.text,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: Math.random().toString(),
            role: "model",
            text: data.text || "Ops! Encontrei um problema técnico ao processar sua pergunta. Tente novamente por favor.",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          role: "model",
          text: "Desculpe, estou com dificuldades de conexão ao servidor. Verifique se o backend está ligado.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      sendMessage(inputText);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "model",
        text: "Histórico reiniciado! Digite uma pergunta para começarmos um novo planejamento estratégico.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div id="finance-chat-container" className="glass-card flex flex-col h-[520px] overflow-hidden shadow-xl">
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
            <Bot className="w-5 h-5 text-indigo-350" />
          </div>
          <div>
            <h3 className="font-semibold text-white flex items-center gap-1.5 text-sm sm:text-base font-display">
              EcoBot Coach Financeiro
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </h3>
            <p className="text-xs text-slate-400 font-medium">Equipe de Inteligência e Consultoria</p>
          </div>
        </div>
        <button
          onClick={clearChat}
          className="text-xs text-slate-400 hover:text-white transition-colors px-2 py-1 hover:bg-white/10 rounded-md cursor-pointer"
          title="Limpar Conversa"
        >
          Limpar histórico
        </button>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-transparent">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3.5 max-w-[85%] ${
              msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                msg.role === "user"
                  ? "bg-indigo-500/20 border-indigo-500/30 text-indigo-300"
                  : "bg-emerald-500/20 border-emerald-500/30 text-emerald-300"
              }`}
            >
              {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            
            <div className="space-y-1">
              <div
                className={`p-3.5 rounded-2xl text-sm ${
                  msg.role === "user"
                    ? "bg-indigo-650 text-white rounded-tr-none shadow-md"
                    : "bg-white/5 text-slate-150 border border-white/5 rounded-tl-none shadow-md"
                }`}
              >
                <div className="whitespace-pre-line leading-relaxed prose prose-sm">
                  {msg.text.includes("**") || msg.text.includes("`") || msg.text.includes("- ") ? (
                    // Light local regex-based parsing to avoid heavy components nested in bubbles
                    msg.text.split("\n").map((line, idx) => {
                      let processed = line;
                      // Replace bold markup
                      processed = processed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                      // Replace code markup
                      processed = processed.replace(/`(.*?)`/g, '<code style="background: rgba(255,255,255,0.15); color: #818cf8; padding: 2px 4px; border-radius: 4px; font-weight: bold;">$1</code>');
                      return (
                        <p
                          key={idx}
                          dangerouslySetInnerHTML={{ __html: processed }}
                          className={line.trim().startsWith("-") || line.trim().startsWith("*") ? "pl-2" : "mb-1 last:mb-0"}
                        />
                      );
                    })
                  ) : (
                    msg.text
                  )}
                </div>
              </div>
              <span className={`text-[10px] text-slate-500 block ${msg.role === "user" ? "text-right" : "text-left"}`}>
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-3 max-w-[85%] mr-auto">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 flex items-center justify-center shrink-0 animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-3.5 bg-white/5 border border-white/5 rounded-2xl rounded-tl-none flex items-center gap-2 text-slate-300 text-sm shadow-md">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
              <span>Pensando nas suas economias...</span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Suggestion / Shortcut Chips */}
      {messages.length === 1 && (
        <div className="px-6 py-2 bg-white/[0.02] border-t border-white/5">
          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <HelpCircle className="w-3 h-3 text-slate-400" /> Pergunta frequente rápida:
          </p>
          <div className="flex flex-wrap gap-2">
            {SHORTCUT_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => sendMessage(q)}
                className="text-xs bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 hover:border-slate-350 px-3 py-1.5 rounded-full transition-all text-left truncate cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Actions Bar */}
      <div className="p-4 border-t border-white/5 bg-white/[0.02] flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Perguntar ao consultor EcoBot..."
          className="flex-1 glass-input text-white text-sm py-2.5 px-4 rounded-xl focus:ring-1 focus:ring-indigo-500/50"
          id="chat-input-field"
        />
        <button
          onClick={() => sendMessage(inputText)}
          disabled={!inputText.trim() || loading}
          className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-805 text-white flex items-center justify-center shrink-0 transition-all cursor-pointer shadow-lg shadow-indigo-500/20"
          id="btn-chat-send"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
