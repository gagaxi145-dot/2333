import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';

interface LivingSphereProps {
  color?: string;
  intensity?: number; // 0-1
  isListening?: boolean;
  isProcessing?: boolean;
  size?: number;
}

export const LivingSphere: React.FC<LivingSphereProps> = ({
  color = '#C8E8FF',
  intensity = 0.5,
  isListening = false,
  isProcessing = false,
  size = 120
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    const render = () => {
      time += 0.02 + (isProcessing ? 0.05 : 0) + (isListening ? 0.02 : 0);
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const baseRadius = (canvas.width / 2) * 0.6;
      
      // Draw multiple layers for depth
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        
        const points = 8;
        for (let i = 0; i <= points; i++) {
          const angle = (i / points) * Math.PI * 2;
          
          // Complex noise-like movement
          const noise1 = Math.sin(angle * 3 + time * (1 + layer * 0.2)) * 0.1;
          const noise2 = Math.cos(angle * 2 - time * 0.8) * 0.1;
          const activityMultiplier = isProcessing ? 2 : isListening ? 1.5 : 1;
          const pulse = Math.sin(time * 2) * 0.05 * intensity * activityMultiplier;
          
          const radius = baseRadius * (1 + noise1 + noise2 + pulse) * (1 - layer * 0.15);
          
          const x = centerX + Math.cos(angle) * radius;
          const y = centerY + Math.sin(angle) * radius;
          
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            // Smooth curves
            const prevAngle = ((i - 1) / points) * Math.PI * 2;
            const prevNoise1 = Math.sin(prevAngle * 3 + time * (1 + layer * 0.2)) * 0.1;
            const prevNoise2 = Math.cos(prevAngle * 2 - time * 0.8) * 0.1;
            const prevRadius = baseRadius * (1 + prevNoise1 + prevNoise2 + pulse) * (1 - layer * 0.15);
            
            const prevX = centerX + Math.cos(prevAngle) * prevRadius;
            const prevY = centerY + Math.sin(prevAngle) * prevRadius;
            
            const cpX = (prevX + x) / 2;
            const cpY = (prevY + y) / 2;
            
            ctx.quadraticCurveTo(prevX, prevY, cpX, cpY);
          }
        }
        
        ctx.closePath();
        
        // Styling
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, baseRadius * 1.5);
        
        // Parse hex color to rgba
        const r = parseInt(color.slice(1, 3), 16);
        const g = parseInt(color.slice(3, 5), 16);
        const b = parseInt(color.slice(5, 7), 16);
        
        const opacity = layer === 0 ? 0.15 : layer === 1 ? 0.3 : 0.6;
        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${opacity * (isProcessing ? 1.5 : 1)})`);
        gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        
        ctx.fillStyle = gradient;
        ctx.fill();
        
        if (layer === 2) {
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.8 + intensity * 0.2})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [color, intensity, isListening, isProcessing]);

  return (
    <motion.div 
      className="relative flex items-center justify-center"
      animate={{ 
        scale: isListening ? 1.05 : isProcessing ? 0.95 : 1,
      }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
    >
      <canvas 
        ref={canvasRef} 
        width={size * 2} 
        height={size * 2} 
        style={{ width: size, height: size }}
        className="filter drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]"
      />
      
      {/* Core glow */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-xl mix-blend-screen"
        style={{ 
          width: size * 0.4, 
          height: size * 0.4,
          backgroundColor: color,
          opacity: 0.4 + intensity * 0.3
        }}
      />
    </motion.div>
  );
};
