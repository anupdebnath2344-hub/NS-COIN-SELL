import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, MessageSquare, Sparkles, User, HelpCircle, ShieldCheck, Coins } from 'lucide-react';
import { sendAIChatMessage } from '../lib/api';
import { WebsiteSettings } from '../types';

interface AIAssistantChatProps {
  settings: WebsiteSettings | null;
  isOpen?: boolean;
  onClose?: () => void;
  isFullPage?: boolean;
}

interface Message {
  sender: 'bot' | 'user';
  text: string;
  time: string;
}

export const AIAssistantChat: React.FC<AIAssistantChatProps> = ({ settings, isOpen, onClose, isFullPage }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'bot',
      text: `Hello! I am **NS Coin Assistant**. How can I help you today? Ask me about selling coins, our verified bKash username (**${settings?.bkashUsername || 'onlineanupexpert'}**), live coin rates, or uploading your transfer receipt!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend = input) => {
    if (!textToSend.trim()) return;
    const userMsg: Message = {
      sender: 'user',
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const answer = await sendAIChatMessage(textToSend);
      setMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: answer,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: `To sell your NS Coins, send them to username **${settings?.bkashUsername || 'onlineanupexpert'}**, take a screenshot, and submit it on the Sell Page for instant bKash payment!`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    'What is the bKash send username?',
    'How long does bKash payout take?',
    'What is the price for 5000 Coins?',
    'How do I upload my screenshot?',
    'What are the website rules?'
  ];

  const containerClasses = isFullPage
    ? "max-w-4xl mx-auto rounded-3xl bg-[#0a0a0a] border border-white/10 shadow-2xl overflow-hidden flex flex-col h-[700px] backdrop-blur-md"
    : "fixed bottom-6 right-6 z-50 w-full max-w-md h-[560px] rounded-3xl bg-[#0a0a0a] border border-white/15 shadow-2xl flex flex-col overflow-hidden backdrop-blur-md animate-in zoom-in-95 duration-200";

  if (!isFullPage && !isOpen) return null;

  return (
    <div className={containerClasses}>
      
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 p-4 flex items-center justify-between text-black shadow-md shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#0a0a0a] flex items-center justify-center text-amber-400 shadow">
            <Bot className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="font-black text-base flex items-center gap-1.5">
              <span>NS Coin Assistant</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </h3>
            <p className="text-[11px] font-bold opacity-80">24/7 AI Escrow & Support Agent</p>
          </div>
        </div>
        {!isFullPage && onClose && (
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-black/10 transition-colors">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm bg-[#050505]">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center font-bold ${
              m.sender === 'user'
                ? 'bg-blue-500 text-white'
                : 'bg-white/10 border border-white/15 text-amber-400'
            }`}>
              {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div className={`max-w-[80%] rounded-2xl p-3.5 space-y-1 ${
              m.sender === 'user'
                ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-tr-none shadow-md'
                : 'bg-white/5 border border-white/10 text-slate-200 rounded-tl-none shadow-lg'
            }`}>
              <div className="leading-relaxed whitespace-pre-wrap">
                {m.text.split('**').map((part, i) =>
                  i % 2 === 1 ? <strong key={i} className={m.sender === 'bot' ? 'text-amber-400' : 'text-white'}>{part}</strong> : part
                )}
              </div>
              <span className="block text-[10px] opacity-60 text-right pt-1">{m.time}</span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 items-center text-xs text-slate-400">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-slate-900 px-4 py-2.5 rounded-2xl border border-slate-800 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce delay-100" />
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce delay-200" />
              <span>NS Coin Assistant is checking verified rules...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Question Pills */}
      <div className="p-2.5 bg-[#0a0a0a] border-t border-white/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
        {quickQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-amber-500/20 hover:border-amber-500/40 border border-white/10 text-[11px] font-semibold text-slate-300 hover:text-amber-300 whitespace-nowrap transition-all shrink-0"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={e => { e.preventDefault(); handleSend(); }}
        className="p-3 bg-[#0a0a0a] border-t border-white/10 flex gap-2 shrink-0"
      >
        <input
          type="text"
          placeholder="Ask about bKash payout, coin rate, screenshot..."
          value={input}
          onChange={e => setInput(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-blue-400"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="p-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold hover:brightness-110 disabled:opacity-50 transition-all shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
};
