
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, User, Bot, Loader2, Maximize2, Minimize2 } from 'lucide-react';
import clsx from 'clsx';
import { askGeneralAssistant } from '../services/geminiService';

interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
}

const GlobalAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'ai',
      content: 'Assalomu alaykum! Men sizning bojxona yordamchingizman. Menga istalgan savol berishingiz mumkin.'
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const responseText = await askGeneralAssistant(history, userMsg.content);
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: responseText
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-full shadow-lg shadow-blue-500/30 flex items-center justify-center text-white hover:scale-110 transition-transform duration-300 group"
        title="AI Yordamchi"
      >
        <MessageSquare size={26} className="group-hover:animate-pulse"/>
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white animate-bounce"></span>
      </button>
    );
  }

  return (
    <div 
      className={clsx(
        "fixed right-4 z-50 bg-white/90 backdrop-blur-xl border border-white/60 shadow-2xl transition-all duration-300 overflow-hidden flex flex-col",
        isMinimized ? "bottom-4 w-72 h-14 rounded-2xl" : "bottom-4 w-full md:w-[380px] h-[500px] md:h-[600px] rounded-[2rem]"
      )}
    >
      {/* Header */}
      <div 
        className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-between shrink-0 cursor-pointer"
        onClick={() => setIsMinimized(!isMinimized)}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center text-white">
            <Bot size={18} />
          </div>
          <div>
            <h3 className="text-white font-bold text-sm">Smart Customs AI</h3>
            <p className="text-blue-100 text-[10px] flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span> Online
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }} className="p-1.5 hover:bg-white/20 rounded-lg text-white">
            {isMinimized ? <Maximize2 size={14}/> : <Minimize2 size={14}/>}
          </button>
          <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-white/20 rounded-lg text-white">
            <X size={16}/>
          </button>
        </div>
      </div>

      {/* Content */}
      {!isMinimized && (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-50/50">
            {messages.map((msg) => (
              <div key={msg.id} className={clsx("flex gap-3 max-w-[90%]", msg.role === 'user' ? "ml-auto flex-row-reverse" : "")}>
                <div className={clsx(
                  "w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold",
                  msg.role === 'ai' ? "bg-white border border-slate-200 text-blue-600" : "bg-blue-600 text-white"
                )}>
                  {msg.role === 'ai' ? <Bot size={16}/> : <User size={16}/>}
                </div>
                <div className={clsx(
                  "p-3 rounded-2xl text-sm shadow-sm whitespace-pre-wrap",
                  msg.role === 'user' ? "bg-blue-600 text-white rounded-tr-sm" : "bg-white text-slate-700 border border-slate-100 rounded-tl-sm"
                )}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0 text-blue-600">
                  <Bot size={16}/>
                </div>
                <div className="bg-white p-3 rounded-2xl rounded-tl-sm shadow-sm border border-slate-100 flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin text-blue-500"/>
                  <span className="text-xs text-slate-400 font-medium">Yozmoqda...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-white border-t border-slate-100">
            <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
              <input 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Savolingizni yozing..." 
                className="flex-1 bg-transparent border-none outline-none text-sm px-3 py-1 text-slate-700 placeholder:text-slate-400"
              />
              <button 
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isLoading}
                className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-200"
              >
                <Send size={16}/>
              </button>
            </div>
            <p className="text-[10px] text-center text-slate-400 mt-2">
              AI xatoga yo'l qo'yishi mumkin. Ma'lumotlarni tekshiring.
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default GlobalAssistant;
