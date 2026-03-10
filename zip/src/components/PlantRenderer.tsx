import React, { useEffect, useRef } from 'react';
import { PlantInstance, Species } from '../types';

interface PlantRendererProps {
  plant?: PlantInstance;
  speciesId?: string;
  species?: Species;
  stage?: 'seed' | 'sprout' | 'bud' | 'bloom' | 'evolved';
  status?: 'stable' | 'digesting' | 'evolving' | 'dormant';
  width?: number;
  height?: number;
  className?: string;
}

export const PlantRenderer: React.FC<PlantRendererProps> = ({ 
  plant, 
  speciesId,
  species, 
  stage,
  status,
  width = 300, 
  height = 400,
  className = ''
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
      time += 0.01;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const centerX = canvas.width / 2;
      const bottomY = canvas.height - 40;
      
      // Parse colors
      const baseColor = species?.baseColor || '#4ade80';
      const accentColor = species?.accentColor || '#22c55e';
      
      // Draw based on stage
      const currentStage = stage || plant?.stage || 'seed';
      const currentStatus = status || plant?.status || 'stable';
      const progress = plant ? plant.growthProgress / 100 : 1;
      
      ctx.save();
      
      // Draw soil/base
      drawBase(ctx, centerX, bottomY, canvas.width * 0.6);
      
      // Draw plant based on stage
      switch (currentStage) {
        case 'seed':
          drawSeed(ctx, centerX, bottomY - 10, baseColor, time);
          break;
        case 'sprout':
          drawSprout(ctx, centerX, bottomY, baseColor, accentColor, progress, time);
          break;
        case 'bud':
          drawBud(ctx, centerX, bottomY, baseColor, accentColor, progress, time);
          break;
        case 'bloom':
        case 'evolved':
          drawBloom(ctx, centerX, bottomY, baseColor, accentColor, progress, time, currentStage === 'evolved');
          break;
      }
      
      // Draw particles if stable or digesting
      if (currentStatus === 'digesting') {
        drawParticles(ctx, centerX, bottomY - 100, accentColor, time, 20);
      } else if (currentStatus === 'stable') {
        drawParticles(ctx, centerX, bottomY - 100, baseColor, time, 5);
      }

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [plant, species, stage, status]);

  // Drawing helper functions
  const drawBase = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number) => {
    ctx.beginPath();
    ctx.ellipse(x, y, width / 2, 15, 0, 0, Math.PI * 2);
    
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, width / 2);
    gradient.addColorStop(0, 'rgba(30, 41, 59, 0.8)');
    gradient.addColorStop(1, 'rgba(15, 23, 42, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fill();
  };

  const drawSeed = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string, time: number) => {
    const pulse = Math.sin(time * 3) * 2;
    
    ctx.beginPath();
    ctx.ellipse(x, y, 12 + pulse, 8 + pulse/2, 0, 0, Math.PI * 2);
    
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 15 + pulse * 2;
    ctx.fill();
    
    // Inner core
    ctx.beginPath();
    ctx.ellipse(x, y, 4, 3, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  };

  const drawSprout = (ctx: CanvasRenderingContext2D, x: number, y: number, color1: string, color2: string, progress: number, time: number) => {
    const height = 40 + progress * 60;
    const sway = Math.sin(time * 2) * 10;
    
    // Stem
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway, y - height/2, x + sway/2, y - height);
    
    ctx.strokeStyle = color1;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.shadowColor = color1;
    ctx.shadowBlur = 10;
    ctx.stroke();
    
    // Leaves
    const leafSize = 10 + progress * 15;
    
    ctx.save();
    ctx.translate(x + sway/2, y - height + 10);
    
    // Left leaf
    ctx.rotate(-Math.PI / 4 + Math.sin(time * 2.5) * 0.1);
    ctx.beginPath();
    ctx.ellipse(-leafSize/2, 0, leafSize, leafSize/2, 0, 0, Math.PI * 2);
    ctx.fillStyle = color2;
    ctx.fill();
    
    // Right leaf
    ctx.rotate(Math.PI / 2 + Math.cos(time * 2.5) * 0.1);
    ctx.beginPath();
    ctx.ellipse(leafSize/2, 0, leafSize, leafSize/2, 0, 0, Math.PI * 2);
    ctx.fillStyle = color2;
    ctx.fill();
    
    ctx.restore();
  };

  const drawBud = (ctx: CanvasRenderingContext2D, x: number, y: number, color1: string, color2: string, progress: number, time: number) => {
    const height = 100 + progress * 50;
    const sway = Math.sin(time * 1.5) * 15;
    
    // Stem
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway, y - height/2, x + sway * 0.8, y - height);
    
    ctx.strokeStyle = color1;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.shadowColor = color1;
    ctx.shadowBlur = 15;
    ctx.stroke();
    
    // Bud
    const budX = x + sway * 0.8;
    const budY = y - height;
    const budSize = 20 + progress * 15;
    const pulse = Math.sin(time * 4) * 2;
    
    ctx.beginPath();
    ctx.moveTo(budX, budY + 10);
    ctx.bezierCurveTo(
      budX - budSize, budY, 
      budX - budSize/2, budY - budSize * 1.5, 
      budX, budY - budSize * 2 - pulse
    );
    ctx.bezierCurveTo(
      budX + budSize/2, budY - budSize * 1.5, 
      budX + budSize, budY, 
      budX, budY + 10
    );
    
    const gradient = ctx.createLinearGradient(budX, budY + 10, budX, budY - budSize * 2);
    gradient.addColorStop(0, color1);
    gradient.addColorStop(1, color2);
    
    ctx.fillStyle = gradient;
    ctx.shadowColor = color2;
    ctx.shadowBlur = 20 + pulse * 2;
    ctx.fill();
  };

  const drawBloom = (ctx: CanvasRenderingContext2D, x: number, y: number, color1: string, color2: string, progress: number, time: number, isEvolved: boolean) => {
    const height = 150;
    const sway = Math.sin(time) * 20;
    
    // Stem
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway, y - height/2, x + sway * 0.5, y - height);
    
    ctx.strokeStyle = color1;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.shadowColor = color1;
    ctx.shadowBlur = 20;
    ctx.stroke();
    
    // Flower center
    const flowerX = x + sway * 0.5;
    const flowerY = y - height;
    
    // Petals
    const numPetals = isEvolved ? 12 : 8;
    const petalLength = 40 + (isEvolved ? 20 : 0) + Math.sin(time * 2) * 5;
    const petalWidth = 15 + (isEvolved ? 5 : 0);
    
    for (let i = 0; i < numPetals; i++) {
      const angle = (i / numPetals) * Math.PI * 2 + time * 0.2;
      
      ctx.save();
      ctx.translate(flowerX, flowerY);
      ctx.rotate(angle);
      
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(petalWidth, -petalLength/2, 0, -petalLength);
      ctx.quadraticCurveTo(-petalWidth, -petalLength/2, 0, 0);
      
      const gradient = ctx.createLinearGradient(0, 0, 0, -petalLength);
      gradient.addColorStop(0, color1);
      gradient.addColorStop(1, color2);
      
      ctx.fillStyle = gradient;
      ctx.globalAlpha = 0.8;
      ctx.fill();
      
      if (isEvolved) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.3;
        ctx.stroke();
      }
      
      ctx.restore();
    }
    
    // Core
    ctx.beginPath();
    ctx.arc(flowerX, flowerY, isEvolved ? 15 : 10, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 30;
    ctx.globalAlpha = 1;
    ctx.fill();
  };

  const drawParticles = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string, time: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const offset = i * 100;
      const px = x + Math.sin(time * 0.5 + offset) * 100;
      const py = y + Math.cos(time * 0.3 + offset) * 100 - (time * 20 + offset) % 200;
      
      ctx.beginPath();
      ctx.arc(px, py, Math.random() * 2 + 1, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.globalAlpha = Math.random() * 0.5 + 0.2;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  return (
    <div className={`relative flex justify-center items-center ${className}`}>
      <canvas 
        ref={canvasRef} 
        width={width * 2} // Retina display support
        height={height * 2}
        style={{ width, height }}
        className="max-w-full"
      />
    </div>
  );
};
