import React, { useState, useEffect, useRef } from 'react';
import { useUser } from '../context/UserContext';
import { sendChatMessage } from '../services/chatService';
import { FiSend, FiCpu, FiLoader, FiTerminal } from 'react-icons/fi';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

const QUICK_PROMPTS = [
  'Should I start a SIP?',
  'Suggest insurance policies based on my travel.',
  'Am I saving enough of my salary?',
  'Explain my monthly wellness score.',
];

export const AIAssistant: React.FC = () => {
  const { currentUser } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize with system greet
  useEffect(() => {
    setMessages([
      {
        id: 'greet',
        sender: 'ai',
        text: `Hello ${currentUser.name}! I am your SBI LifePulse Personal Financial Coach. I can help analyze your transactions, evaluate your monthly spending wellness, and suggest investment and insurance opportunities aligned with your milestones. How can I help you today?`,
        timestamp: new Date(),
      },
    ]);
  }, [currentUser.id]);

  // Scroll to bottom on updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSend = async (text: string) => {
    if (!text.trim() || sending) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setSending(true);

    try {
      const responseData = await sendChatMessage(text.trim(), currentUser.id);
      
      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: responseData.response,
        timestamp: new Date(),
      };
      
      setMessages((prev) => [...prev, aiMessage]);
    } catch (e) {
      console.error(e);
      const errorMessage: Message = {
        id: `err-${Date.now()}`,
        sender: 'ai',
        text: 'Sorry, I encountered an issue processing your request. Please check that the backend service is up and running.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-10rem)] w-full flex-col rounded-2xl border border-gray-100 bg-white shadow-premium">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-50 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-primary/20">
            <FiCpu className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-secondary m-0">SBI LifePulse Advisor</h2>
            <p className="text-[10px] text-accent font-bold uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
              Gemini Agents Connected
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-gray-50 px-3 py-1.5 text-[11px] font-bold text-gray-500 border border-gray-100">
          <FiTerminal />
          <span>Persona: {currentUser.name}</span>
        </div>
      </div>

      {/* Chat Bubble Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex w-full ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[75%] gap-3.5 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              {/* Avatar indicator */}
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                msg.sender === 'user'
                  ? 'bg-secondary text-white'
                  : 'bg-primary text-white shadow-md shadow-primary/10'
              }`}>
                {msg.sender === 'user' ? currentUser.avatar : <FiCpu />}
              </div>

              {/* Text balloon */}
              <div className={`rounded-2xl px-4 py-3 text-xs leading-relaxed font-medium ${
                msg.sender === 'user'
                  ? 'bg-primary text-white rounded-tr-none font-semibold'
                  : 'bg-gray-100 text-gray-800 rounded-tl-none border border-gray-100/50'
              }`}>
                {msg.text.split('\n').map((line, i) => (
                  <p key={i} className={i > 0 ? 'mt-2' : ''}>
                    {line}
                  </p>
                ))}
                <span className={`block mt-1 text-[8.5px] text-right font-bold ${
                  msg.sender === 'user' ? 'text-white/60' : 'text-gray-400'
                }`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        ))}

        {sending && (
          <div className="flex w-full justify-start">
            <div className="flex max-w-[75%] gap-3.5 items-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-md shadow-primary/10">
                <FiCpu className="animate-spin" />
              </div>
              <div className="rounded-2xl rounded-tl-none bg-gray-50 border border-gray-100/30 px-5 py-3 text-xs font-semibold text-gray-500 flex items-center gap-2">
                <FiLoader className="animate-spin" />
                <span>Gemini agent formulation...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input panel */}
      <div className="border-t border-gray-100 px-6 py-4 bg-gray-50/40 rounded-b-2xl">
        {/* Quick Chips */}
        {messages.length <= 2 && !sending && (
          <div className="mb-4 flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt)}
                className="rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-600 transition-premium hover:border-primary hover:bg-primary/5 hover:text-primary"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Input box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(inputText);
          }}
          className="flex items-center gap-3 bg-white border border-gray-200 rounded-2xl p-1.5 shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 transition-premium"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Ask about SIPs, emergency buffers, or goals...`}
            className="flex-1 border-0 bg-transparent px-3 py-2 text-xs font-semibold text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-0"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || sending}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-primary/15 transition-premium hover:bg-primary/95 disabled:opacity-50 disabled:shadow-none"
          >
            <FiSend className="h-4.5 w-4.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
export default AIAssistant;
