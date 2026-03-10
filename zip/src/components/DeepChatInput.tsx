import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const QUICK_TAGS = [
  "点累了", "不知所措", "想一个人待着", "有点难过",
  "还好", "很兴奋", "有点烦", "说不清楚"
];

interface DeepChatInputProps {
  onSubmit: (text: string) => void;
  disabled?: boolean;
}

export const DeepChatInput: React.FC<DeepChatInputProps> = ({ onSubmit, disabled = false }) => {
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showTags, setShowTags] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && !disabled && !isRecording) {
      onSubmit(text.trim());
      setText('');
      setShowTags(true);
    }
  };

  const handleMicClick = () => {
    if (isRecording) return;
    setIsRecording(true);
    setShowTags(false);
    setText('正在聆听……');
    
    // Simulate voice to text
    setTimeout(() => {
      setIsRecording(false);
      setText('我今天感觉有点累，但看到植物长大了些，心情好多了。');
      inputRef.current?.focus();
    }, 2000);
  };

  const handleFocus = () => {
    if (text === '') {
      setShowTags(false);
    }
  };

  const handleBlur = () => {
    // Small delay to allow clicking tags before they disappear
    setTimeout(() => {
      setShowTags(true);
    }, 150);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isRecording) {
      const val = e.target.value;
      setText(val);
      if (val === '') {
        setShowTags(true);
      } else {
        setShowTags(false);
      }
    }
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col gap-3">
      {/* Quick Tags */}
      <AnimatePresence>
        {showTags && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-wrap gap-2 px-2 overflow-hidden"
          >
            {QUICK_TAGS.map(tag => (
              <button
                key={tag}
                type="button"
                disabled={disabled || isRecording}
                onClick={() => {
                  setText(tag);
                  setShowTags(false);
                  inputRef.current?.focus();
                }}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 text-xs transition-colors border border-white/5"
              >
                {tag}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="relative flex items-center bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-full p-1.5 shadow-2xl transition-all focus-within:border-white/30 focus-within:bg-slate-900/80">
        <button 
          type="button"
          onClick={handleMicClick}
          className={`p-3 transition-colors rounded-full ${isRecording ? 'text-amber-500 animate-pulse' : 'text-slate-400 hover:text-white'}`}
          disabled={disabled}
        >
          <Mic size={18} />
        </button>
        
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder="和我说说..."
          disabled={disabled || isRecording}
          className={`flex-1 bg-transparent border-none outline-none px-2 text-sm ${isRecording ? 'text-amber-500/80 italic' : 'text-white placeholder:text-slate-500'}`}
        />
        
        <motion.button
          type="submit"
          disabled={!text.trim() || disabled || isRecording || text === '正在聆听……'}
          whileTap={{ scale: 0.95 }}
          className={`p-3 rounded-full flex items-center justify-center transition-all ${
            text.trim() && !disabled && !isRecording && text !== '正在聆听……'
              ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)]' 
              : 'bg-white/5 text-slate-500'
          }`}
        >
          <Send size={16} className={text.trim() && !disabled && !isRecording && text !== '正在聆听……' ? 'ml-0.5' : ''} />
        </motion.button>
      </form>
    </div>
  );
};
