import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface FloatingLabelProps {
  text: string;
  visible: boolean;
  x?: number;
  y?: number;
}

export const FloatingLabel: React.FC<FloatingLabelProps> = ({ text, visible, x = 0, y = -40 }) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: y + 10, scale: 0.9 }}
          animate={{ opacity: 1, y: y, scale: 1 }}
          exit={{ opacity: 0, y: y - 10, scale: 0.9 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="absolute pointer-events-none z-50"
          style={{ left: '50%', translateX: '-50%', top: '50%', translateY: '-50%' }}
        >
          <div className="bg-slate-900/80 backdrop-blur-md border border-white/10 text-white/90 text-xs px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            {text}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
