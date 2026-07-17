import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, ArrowRight, Video, Presentation, Zap } from 'lucide-react';
import { motion } from 'motion/react';

interface HeroProps {
  onEstimateClick: () => void;
  onPortalClick: () => void;
}

export default function Hero({ onEstimateClick, onPortalClick }: HeroProps) {
  const [sliderPosition, setSliderPosition] = useState(50); // percentage (0-100)
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const position = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(position);
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <section id="hero" className="relative pt-28 sm:pt-36 pb-16 overflow-hidden bg-slate-950">
      {/* Background overlapping premium geometric spheres & rings (Kwity template inspiration) */}
      <div className="absolute -top-12 -left-12 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none animate-pulse-slow"></div>
      
      {/* Huge dark emerald abstract overlapping circle structure in background */}
      <div className="absolute top-10 left-10 md:left-24 w-72 h-72 rounded-full border-[24px] border-cyan-500/15 pointer-events-none animate-spin-slow"></div>
      <div className="absolute top-24 left-24 md:left-36 w-48 h-48 rounded-full border-[12px] border-cyan-800/10 pointer-events-none"></div>

      {/* Floating pastel spheres and blobs from the template */}
      {/* 1. Lavender sphere */}
      <div className="absolute top-1/4 right-[40%] w-12 h-12 bg-gradient-to-tr from-violet-500 to-indigo-300 rounded-full shadow-[inset_-5px_-5px_15px_rgba(0,0,0,0.1),0_10px_20px_rgba(158,125,255,0.35)] pointer-events-none animate-bounce" style={{ animationDuration: '6s' }}></div>
      {/* 2. Soft Rose sphere */}
      <div className="absolute bottom-20 left-[10%] w-16 h-16 bg-gradient-to-tr from-violet-400 to-rose-200 rounded-full shadow-[inset_-5px_-5px_15px_rgba(0,0,0,0.1),0_10px_20px_rgba(244,211,229,0.35)] pointer-events-none animate-bounce" style={{ animationDuration: '8s', animationDelay: '1s' }}></div>
      {/* 3. Small emerald sphere */}
      <div className="absolute top-[15%] right-[12%] w-8 h-8 bg-gradient-to-tr from-cyan-800 to-cyan-500 rounded-full shadow-[0_5px_15px_rgba(12,56,46,0.2)] pointer-events-none animate-pulse"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Text block */}
          <motion.div 
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 text-left space-y-6 sm:space-y-8"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-cyan-500 text-white text-xs font-bold tracking-wide" 
              id="hero-badge"
            >
              <Sparkles className="h-3.5 w-3.5 text-violet-400" />
              <span>THE ULTIMATE CREATIVE HUB</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-4xl sm:text-5xl lg:text-6xl font-light font-display leading-[1.1] tracking-tight text-slate-100" 
              id="hero-title"
            >
              A whole world of <br />
              <span className="italic font-display font-medium text-cyan-500 pr-1">creative design</span> <br />
              at your fingertips
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.8 }}
              className="text-slate-500 text-base sm:text-lg max-w-lg leading-relaxed font-sans font-medium" 
              id="hero-desc"
            >
              Unleash investor-ready presentation decks, premium interfaces, and high-impact brand assets. Precision-engineered by master designers for founders, startups, and elite teams worldwide.
            </motion.p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <motion.button
                onClick={onEstimateClick}
                whileHover={{ scale: 1.03, boxShadow: "0px 0px 20px rgba(255, 122, 0, 0.4)" }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="px-8 py-3.5 rounded-full bg-cyan-500 text-white border-2 border-cyan-500 font-extrabold text-sm shadow-md hover:bg-cyan-400 hover:border-cyan-400 active:translate-y-0.5 flex items-center justify-center space-x-2 cursor-pointer"
                id="hero-cta-estimate"
              >
                <span>Get Started Now</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>

              <motion.button
                onClick={onPortalClick}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="px-8 py-3.5 rounded-full bg-white hover:bg-slate-850 text-cyan-500 hover:text-cyan-400 font-extrabold text-sm border-2 border-slate-800 shadow-sm active:translate-y-0.5 flex items-center justify-center space-x-2 cursor-pointer"
                id="hero-cta-portal"
              >
                <Zap className="h-4 w-4 text-violet-400" />
                <span>Client Studio Portal</span>
              </motion.button>
            </div>

            {/* Quick Micro Credentials */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                <h4 className="text-3xl font-light text-slate-100 font-display italic">$45M+</h4>
                <p className="text-[10px] text-slate-600 font-mono font-bold tracking-widest uppercase">CLIENT FUNDING</p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                <h4 className="text-3xl font-light text-slate-100 font-display italic">1.5k+</h4>
                <p className="text-[10px] text-slate-600 font-mono font-bold tracking-widest uppercase">VIDEOS PRODUCED</p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.5 }}
              >
                <h4 className="text-3xl font-light text-slate-100 font-display italic">48hr</h4>
                <p className="text-[10px] text-slate-600 font-mono font-bold tracking-widest uppercase">EXPRESS TURN</p>
              </motion.div>
            </div>
          </motion.div>

          {/* Visual Showcase (Before/After comparison slider) */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col items-center w-full"
          >
            <div className="w-full text-center mb-3">
              <span className="text-xs font-mono text-slate-500 uppercase tracking-widest font-bold">Interactive comparison: Drag the slider</span>
            </div>
            
            <div 
              ref={containerRef}
              className="relative w-full aspect-[16/10] rounded-3xl overflow-hidden border border-slate-800 shadow-2xl cursor-ew-resize select-none"
              onMouseDown={() => setIsDragging(true)}
              onTouchStart={() => setIsDragging(true)}
              id="hero-slider-container"
            >
              {/* After: Slidecraft Design (Always visible on the bottom) */}
              <div className="absolute inset-0 bg-slate-900">
                <img 
                  src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=1200&auto=format&fit=crop" 
                  alt="Slidecraft Design" 
                  className="w-full h-full object-cover pointer-events-none"
                />
                
                {/* Visual Overlays for Elite slide content mockup */}
                <div className="absolute inset-0 bg-black/45 flex flex-col justify-between p-6 sm:p-10 text-left">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-mono tracking-widest bg-cyan-500 text-white font-bold px-3 py-1 rounded-full">SLIDECRAFT PREMIUM</span>
                    <span className="text-xs font-mono text-slate-300">PAGE 03</span>
                  </div>
                  <div className="space-y-4 max-w-md">
                    <h3 className="text-xl sm:text-3xl font-light font-display leading-tight text-white italic">
                      Fintech Market Valuation
                    </h3>
                    {/* Mock grid to show bento grid format */}
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="bg-slate-950/70 p-3 rounded-2xl border border-cyan-500/20">
                        <span className="text-2xl font-light text-cyan-500 font-mono italic">14.2x</span>
                        <p className="text-[10px] text-slate-300">Revenue Multiple</p>
                      </div>
                      <div className="bg-slate-950/70 p-3 rounded-2xl border border-violet-500/20">
                        <span className="text-2xl font-light text-violet-400 font-mono italic">+240%</span>
                        <p className="text-[10px] text-slate-300">CAGR Growth Run</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Before: Traditional Boring Slide (Clipped based on slider position) */}
              <div 
                className="absolute inset-0 bg-zinc-100"
                style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
              >
                <img 
                  src="https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=1200&auto=format&fit=crop" 
                  alt="Boring Bullets Slide" 
                  className="w-full h-full object-cover pointer-events-none filter grayscale saturate-50"
                />
                <div className="absolute inset-0 bg-white/90 flex flex-col justify-between p-6 sm:p-10 text-left text-neutral-800">
                  <div>
                    <span className="text-[10px] font-mono tracking-widest bg-neutral-800 text-white px-2 py-0.5 rounded-full">CONVENTIONAL OUTLINE</span>
                  </div>
                  <div className="space-y-3 max-w-md">
                    <h3 className="text-lg sm:text-2xl font-bold text-neutral-900">
                      Our Business Metrics
                    </h3>
                    <ul className="list-disc list-inside text-xs sm:text-sm text-neutral-600 space-y-1.5 font-sans leading-normal">
                      <li>We are expecting high valuations next year due to macro trends.</li>
                      <li>Our revenue multiple is valued at approximately 14.2x.</li>
                      <li>Year-over-year compound growth is around 240% projection.</li>
                      <li>We offer high security and liquidity services to partners.</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Slider Line handle divider */}
              <div 
                className="absolute top-0 bottom-0 w-0.5 bg-cyan-500 cursor-ew-resize z-20 shadow-[0_0_10px_#0C382E]"
                style={{ left: `${sliderPosition}%` }}
              >
                {/* Drag handle icon button */}
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-cyan-500 text-white flex items-center justify-center shadow-lg border-2 border-white pointer-events-none">
                  <span className="text-[10px] font-extrabold flex space-x-0.5">
                    <span>‹</span><span>›</span>
                  </span>
                </div>
              </div>

              {/* Slider tags overlay to visually guide the user */}
              <div className="absolute top-4 left-4 z-10 pointer-events-none bg-white/80 border border-slate-800 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] text-slate-500 font-mono font-bold">
                BEFORE (Traditional)
              </div>
              <div className="absolute top-4 right-4 z-10 pointer-events-none bg-cyan-500/10 border border-cyan-500/30 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] text-cyan-500 font-mono font-bold">
                AFTER (Slidecraft)
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
