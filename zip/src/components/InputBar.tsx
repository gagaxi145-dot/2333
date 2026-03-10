import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic } from 'lucide-react';
import { motion } from 'motion/react';

interface InputBarProps {
  onSubmit: (text: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export const InputBar: React.FC<InputBarProps> = ({ onSubmit, placeholder = "记录此刻的心情...", disabled = false }) => {
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && !disabled) {
      onSubmit(text.trim());
      setText('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full max-w-md mx-auto">
      <div className="relative flex items-center bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-full p-1.5 shadow-2xl transition-all focus-within:border-white/30 focus-within:bg-slate-900/80">
        <button 
          type="button"
          className="p-3 text-slate-400 hover:text-white transition-colors rounded-full"
          disabled={disabled}
        >
          <Mic size={18} />
        </button>
        
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="flex-1 bg-transparent border-none outline-none text-white placeholder:text-slate-500 px-2 text-sm"
        />
        
        <motion.button
          type="submit"
          disabled={!text.trim() || disabled}
          whileTap={{ scale: 0.95 }}
          className={`p-3 rounded-full flex items-center justify-center transition-all ${
            text.trim() && !disabled 
              ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)]' 
              : 'bg-white/5 text-slate-500'
          }`}
        >
          <Send size={16} className={text.trim() && !disabled ? 'ml-0.5' : ''} />
        </motion.button>
      </div>
    </form>
  );
};
