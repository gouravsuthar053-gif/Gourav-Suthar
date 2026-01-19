
import React, { useState, useRef, useEffect } from 'react';
import { Send, X, Loader2, Sparkles, ExternalLink, MapPin } from 'lucide-react';
import { getWoodWizardResponse } from '../services/gemini';
// Import GroundingChunk directly from @google/genai to avoid local interface mismatches
import { GroundingChunk } from '@google/genai';

interface Message {
  role: 'user' | 'ai';
  text: string;
  grounding?: GroundingChunk[];
}

export const AIWizard: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsLoading(true);

    const result = await getWoodWizardResponse(userMsg);
    // Fix: Using result.grounding which now correctly matches the imported GroundingChunk[] type
    setMessages(prev => [...prev, { 
      role: 'ai', 
      text: result.text || 'I am speechless.',
      grounding: result.grounding 
    }]);
    setIsLoading(false);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 bg-[#8b5e3c] text-white p-4 rounded-full shadow-2xl hover:bg-[#2d241e] transition-all transform hover:scale-110 flex items-center gap-2"
      >
        <Sparkles size={24} />
        <span className="hidden md:inline font-bold pr-2">Ask the Wood Wizard</span>
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-[90vw] md:w-[400px] h-[500px] bg-white rounded-2xl shadow-2xl flex flex-col border border-stone-200 overflow-hidden animate-in fade-in slide-in-from-bottom-10">
          <div className="bg-[#2d241e] text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#8b5e3c] flex items-center justify-center">
                <Sparkles size={16} />
              </div>
              <div>
                <h3 className="font-bold text-sm">The Wood Wizard</h3>
                <p className="text-[10px] text-stone-400">Powered by Google</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:text-stone-300">
              <X size={20} />
            </button>
          </div>

          <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-stone-50">
            {messages.length === 0 && (
              <div className="text-center py-8 px-4">
                <p className="text-sm text-stone-500 leading-relaxed italic">
                  "Greetings. I can find nearby showrooms on Google Maps or help you understand wood grains. What is on your mind?"
                </p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                  m.role === 'user' 
                    ? 'bg-[#8b5e3c] text-white rounded-tr-none' 
                    : 'bg-white text-stone-800 shadow-sm border border-stone-200 rounded-tl-none'
                }`}>
                  {m.text}
                </div>
                {m.grounding && m.grounding.length > 0 && (
                  <div className="mt-2 space-y-1 w-full max-w-[85%]">
                    {m.grounding.map((chunk, idx) => (
                      <a 
                        key={idx} 
                        href={chunk.maps?.uri || chunk.web?.uri || '#'} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-2 bg-white border border-stone-200 rounded-lg text-[10px] font-bold text-blue-600 hover:bg-blue-50 transition-colors"
                      >
                        {chunk.maps ? <MapPin size={12} /> : <ExternalLink size={12} />}
                        <span className="truncate">{chunk.maps?.title || chunk.web?.title || 'Open in Google'}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white p-3 rounded-2xl shadow-sm border border-stone-200 rounded-tl-none flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin text-[#8b5e3c]" />
                  <span className="text-xs text-stone-400 font-medium">Searching Google...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="p-4 border-t border-stone-100 flex gap-2">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Find showrooms near me..."
              className="flex-grow bg-stone-100 border-none px-4 py-2 text-sm rounded-full focus:ring-1 focus:ring-[#8b5e3c]"
            />
            <button 
              onClick={handleSend}
              className="bg-[#8b5e3c] text-white p-2 rounded-full hover:bg-[#2d241e] transition-colors"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
