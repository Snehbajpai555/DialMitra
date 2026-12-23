import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Send, Plus, Trash2, MessageSquare } from 'lucide-react';

const SUGGESTIONS = [
  'Write a call script for real estate',
  'WhatsApp message for follow-up',
  'How to handle price objection?',
  'Give me a polite reminder message',
];

function getAIReply(text) {
  const q = text.toLowerCase();

  if (q.includes('script')) {
    return `Here is a simple call script:\n\n"Hello, I am calling from DialMitra. Do you have 2 minutes to talk? I wanted to share a special offer that is available only for today."\n\nDo you want me to make it shorter or more formal?`;
  }

  if (q.includes('whatsapp') || q.includes('follow')) {
    return `Here is a WhatsApp follow-up message:\n\n"Hi, we spoke yesterday about the offer. Have you had a chance to think about it? I can confirm the best price for you today. Please reply and let me know."\n\nYou can copy this and send it from the WhatsApp page.`;
  }

  if (q.includes('price') || q.includes('objection') || q.includes('expensive') || q.includes('costly')) {
    return `To handle a price objection, say this:\n\n"I understand, price is important. That is why we created this plan according to your budget. If you confirm today, you will also get an extra benefit."\n\nAfter saying this, stay silent and let the customer speak.`;
  }

  if (q.includes('reminder')) {
    return `Here is a polite reminder message:\n\n"Hello, just a quick reminder. Will you be available for a call tomorrow at 11 AM? I will call you at that time."`;
  }

  if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
    return `Hello! I am Mitra AI. I can help you with call scripts, WhatsApp messages, follow-ups, and objection handling. What do you need?`;
  }

  if (q.includes('thank')) {
    return `You are welcome. Let me know if you need a script, message, or any sales help.`;
  }

  return `I understand. I can help you with "${text}".\n\nYou can ask me for:\n- A call script\n- A WhatsApp message\n- A follow-up message\n- A reply for price objection\n\nTell me what type of message you need.`;
}

export default function MitraAI() {
  const [messages, setMessages] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mitra_chat') || '[]');
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('mitra_chat', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const send = (text) => {
    const msg = (text || input).trim();
    if (!msg || typing) return;

    setMessages((prev) => [...prev, { role: 'user', text: msg }]);
    setInput('');
    setTyping(true);

    setTimeout(() => {
      setMessages((prev) => [...prev, { role: 'ai', text: getAIReply(msg) }]);
      setTyping(false);
    }, 1000);
  };

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem('mitra_chat');
  };

  return (
    <div className="p-6 max-w-[1100px] mx-auto w-full">
      {/* HEADER */}
      <div className="flex justify-between items-start mb-5">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            <Sparkles className="text-indigo-600" size={26} />
            Mitra AI
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Chat with AI for scripts, messages and sales help.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={clearChat}
            className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-50 transition"
          >
            <Plus size={16} /> New Chat
          </button>
          <button
            onClick={clearChat}
            className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-sm font-bold text-red-600 hover:bg-red-50 transition"
          >
            <Trash2 size={16} /> Clear
          </button>
        </div>
      </div>

      {/* CHAT BOX */}
      <div
        className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col"
        style={{ height: 'calc(100vh - 210px)' }}
      >
        {/* MESSAGES */}
        <div className="flex-1 overflow-y-auto p-5">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 grid place-items-center mb-4">
                <MessageSquare className="text-indigo-600" size={26} />
              </div>
              <h3 className="font-extrabold text-lg text-slate-900">
                How can Mitra AI help you?
              </h3>
              <p className="text-slate-500 text-sm mt-1 mb-5">
                Ask for a script, WhatsApp message, follow-up, or sales help
              </p>

              <div className="flex flex-wrap gap-2 justify-center max-w-[650px]">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-sm font-semibold bg-indigo-50 text-indigo-700 px-4 py-2.5 rounded-full hover:bg-indigo-100 transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4">
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] px-4 py-3 rounded-2xl text-[14px] leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-md'
                      : 'bg-slate-50 border border-slate-100 text-slate-800 rounded-bl-md'
                  }`}
                >
                  {m.text}
                </div>
              </motion.div>
            ))}

            {typing && (
              <div className="flex justify-start">
                <div className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl rounded-bl-md text-slate-500 text-sm font-semibold">
                  Mitra AI is typing...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        {/* INPUT */}
        <div className="border-t border-slate-100 p-4">
          {messages.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-3">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="text-xs font-semibold bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full hover:bg-indigo-50 hover:text-indigo-700 transition"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Message Mitra AI... e.g. Write a WhatsApp follow-up message"
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
            />
            <button
              onClick={() => send()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 rounded-xl font-bold flex items-center gap-2 transition"
            >
              <Send size={16} /> Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}