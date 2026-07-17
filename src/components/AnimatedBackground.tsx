import React from 'react';
import { motion } from 'motion/react';

export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-50 pointer-events-none overflow-hidden select-none bg-slate-950/40">
      {/* Subtle Premium Tech Grid Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] sm:opacity-[0.04]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(120, 119, 198, 0.2) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(120, 119, 198, 0.2) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Radiant Glow Orb 1 - Premium Orange */}
      <motion.div
        style={{ willChange: 'transform' }}
        animate={{
          x: [0, 40, -20, 0],
          y: [0, -60, 40, 0],
          scale: [1, 1.15, 0.9, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-1/4 -left-20 w-80 h-80 sm:w-[450px] sm:h-[450px] rounded-full bg-[#FF7A00]/5 sm:bg-[#FF7A00]/6 blur-[100px] sm:blur-[130px]"
      />

      {/* Radiant Glow Orb 2 - Sunset Gold */}
      <motion.div
        style={{ willChange: 'transform' }}
        animate={{
          x: [0, -50, 30, 0],
          y: [0, 80, -40, 0],
          scale: [1, 0.85, 1.1, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-1/4 right-[-10%] w-[350px] h-[350px] sm:w-[500px] sm:h-[500px] rounded-full bg-[#FFAA00]/4 sm:bg-[#FFAA00]/5 blur-[90px] sm:blur-[120px]"
      />

      {/* Radiant Glow Orb 3 - Soft Pastel Violet */}
      <motion.div
        style={{ willChange: 'transform' }}
        animate={{
          x: [0, 30, -30, 0],
          y: [0, 30, 60, 0],
          scale: [0.9, 1.1, 0.95, 0.9],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-10 right-1/4 w-72 h-72 sm:w-[380px] sm:h-[380px] rounded-full bg-indigo-500/3 blur-[80px] sm:blur-[110px]"
      />

      {/* Ambient Moving Starry/Dot Grid Particles */}
      <div className="absolute inset-0 opacity-[0.15]">
        <div className="absolute top-[12%] left-[15%] w-1.5 h-1.5 rounded-full bg-[#FF7A00] animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute top-[25%] right-[20%] w-1 h-1 rounded-full bg-violet-400 animate-pulse" style={{ animationDuration: '6s', animationDelay: '1s' }} />
        <div className="absolute bottom-[35%] left-[8%] w-1 h-1 rounded-full bg-cyan-400 animate-pulse" style={{ animationDuration: '5s', animationDelay: '2s' }} />
        <div className="absolute bottom-[18%] right-[12%] w-1.5 h-1.5 rounded-full bg-[#FFAA00] animate-pulse" style={{ animationDuration: '7s', animationDelay: '0.5s' }} />
        <div className="absolute top-[60%] left-[45%] w-1.5 h-1.5 rounded-full bg-[#FF7A00] animate-pulse" style={{ animationDuration: '9s', animationDelay: '1.5s' }} />
      </div>

      {/* Decorative vertical lines for a high-end structural outline */}
      <div className="absolute left-8 right-8 top-0 bottom-0 border-l border-r border-slate-900/[0.02] pointer-events-none hidden lg:block" />
    </div>
  );
}
