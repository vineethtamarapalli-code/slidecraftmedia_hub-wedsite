import React, { useState, useRef, useEffect } from 'react';
import { PORTFOLIO } from '../data';
import { PortfolioItem, SlideStep } from '../types';
import { motion } from 'motion/react';
import { 
  Play, ArrowRight, ChevronLeft, ChevronRight, X, Sparkles, 
  ExternalLink, RefreshCw, Cpu, Award, MessageSquare, Info,
  CheckCircle, PlayCircle, Star, Search, ShieldCheck, Check, Send, Eye,
  Globe, Laptop
} from 'lucide-react';

export default function Portfolio() {
  const [filter, setFilter] = useState<'all' | 'web' | 'ppt'>('all');
  const [selectedVideo, setSelectedVideo] = useState<PortfolioItem | null>(null);
  const [selectedVideoError, setSelectedVideoError] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<PortfolioItem | null>(null);
  const [selectedPoster, setSelectedPoster] = useState<PortfolioItem | null>(null);
  const [activeSlideDeck, setActiveSlideDeck] = useState<PortfolioItem | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  // Dynamic portfolio loaded from localStorage (synced with Admin Panel)
  const [portfolioList, setPortfolioList] = useState<PortfolioItem[]>(() => {
    const saved = localStorage.getItem('slidecraft_portfolio');
    return saved ? JSON.parse(saved) : PORTFOLIO;
  });

  useEffect(() => {
    const handleUpdate = () => {
      const saved = localStorage.getItem('slidecraft_portfolio');
      if (saved) {
        setPortfolioList(JSON.parse(saved));
      }
    };
    window.addEventListener('slidecraft_portfolio_updated', handleUpdate);
    return () => window.removeEventListener('slidecraft_portfolio_updated', handleUpdate);
  }, []);

  useEffect(() => {
    setSelectedVideoError(false);
  }, [selectedVideo]);

  // Photo Slideshow navigation cycling
  const photoItems = portfolioList.filter(item => item.category === 'photo');
  const handleNextPhoto = () => {
    if (!selectedPhoto) return;
    const idx = photoItems.findIndex(p => p.id === selectedPhoto.id);
    if (idx !== -1 && photoItems.length > 0) {
      const nextIdx = (idx + 1) % photoItems.length;
      setSelectedPhoto(photoItems[nextIdx]);
    }
  };
  const handlePrevPhoto = () => {
    if (!selectedPhoto) return;
    const idx = photoItems.findIndex(p => p.id === selectedPhoto.id);
    if (idx !== -1 && photoItems.length > 0) {
      const prevIdx = (idx - 1 + photoItems.length) % photoItems.length;
      setSelectedPhoto(photoItems[prevIdx]);
    }
  };

  // Advanced Web Application Mini-Simulators
  const [activeSimulation, setActiveSimulation] = useState<PortfolioItem | null>(null);
  const [webViewportMode, setWebViewportMode] = useState<'screenshot' | 'simulator' | 'live'>('screenshot');

  // 1. Ram Sita Khoj simulator state
  const [ramSitaPlayerName, setRamSitaPlayerName] = useState('');
  const [ramSitaRole, setRamSitaRole] = useState<string | null>(null);
  const [ramSitaGrid, setRamSitaGrid] = useState([
    { id: 1, name: 'Sita', isRam: false, clicked: false, roleDesc: 'The Empress of Mithila' },
    { id: 2, name: 'Lakshman', isRam: false, clicked: false, roleDesc: 'The Valiant Brother' },
    { id: 3, name: 'Ram', isRam: true, clicked: false, roleDesc: 'The Righteous Seventh Avatar' },
    { id: 4, name: 'Hanuman', isRam: false, clicked: false, roleDesc: 'The Lord of Devotion' },
    { id: 5, name: 'Ravan', isRam: false, clicked: false, roleDesc: 'The Scholar-King of Lanka' },
    { id: 6, name: 'Sugriva', isRam: false, clicked: false, roleDesc: 'The King of Vanaras' },
  ]);
  const [ramSitaWon, setRamSitaWon] = useState<boolean | null>(null);
  const [ramSitaLogs, setRamSitaLogs] = useState<string[]>([]);

  // 2. AirCanvas simulator state
  const [airCanvasColor, setAirCanvasColor] = useState('#06b6d4');
  const [airCanvasGesture, setAirCanvasGesture] = useState(true);
  const [airCanvasLines, setAirCanvasLines] = useState<{ x: number; y: number; color: string }[]>([]);
  const [isDrawingAir, setIsDrawingAir] = useState(false);
  const [airCanvasBrushSize, setAirCanvasBrushSize] = useState(6);

  // 3. JobHelper simulator state
  const [userSkills, setUserSkills] = useState('');
  const [jobMatchLoading, setJobMatchLoading] = useState(false);
  const [jobMatchScore, setJobMatchScore] = useState<number | null>(null);
  const [jobApplied, setJobApplied] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<number>(1);
  const [generatedPitch, setGeneratedPitch] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const filteredItems = portfolioList.filter(item => {
    if (!['web', 'ppt'].includes(item.category)) return false;
    if (filter === 'all') return true;
    return item.category === filter;
  });

  // Keep track of active item for the inline showcase preview box
  const [activeItem, setActiveItem] = useState<PortfolioItem>(() => {
    return filteredItems[0] || portfolioList.find(item => ['web', 'ppt'].includes(item.category)) || portfolioList[0];
  });

  // Re-sync activeItem if filter changes or list updates
  useEffect(() => {
    if (filteredItems.length > 0) {
      const isStillInList = filteredItems.some(item => item.id === activeItem?.id);
      if (!isStillInList) {
        setActiveItem(filteredItems[0]);
      }
    }
  }, [filter, portfolioList]);

  // Reset web viewport tab to 'screenshot' whenever activeItem changes
  useEffect(() => {
    setWebViewportMode('screenshot');
  }, [activeItem]);

  // Horizontal Carousel Scrolling & Dragging logic
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Auto-slide effect (slowly scroll left to right, pause on user interaction/hover)
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    let animationFrameId: number;
    let lastTime = performance.now();
    const speed = 20; // slow pixel rate per second

    const scrollLoop = (time: number) => {
      if (!isHovered && !isDragging && container) {
        const delta = (time - lastTime) / 1000;
        container.scrollLeft += speed * delta;

        // Loop seamlessly back to start when reaching extreme end
        if (container.scrollLeft >= container.scrollWidth - container.clientWidth - 1) {
          container.scrollLeft = 0;
        }
      }
      lastTime = time;
      animationFrameId = requestAnimationFrame(scrollLoop);
    };

    animationFrameId = requestAnimationFrame(scrollLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isHovered, isDragging]);

  // Auto-play presentation slides inside preview sandbox
  useEffect(() => {
    if (activeItem && activeItem.category === 'ppt' && activeItem.slides) {
      const interval = setInterval(() => {
        setCurrentSlideIndex((prev) => (prev + 1) % activeItem.slides!.length);
      }, 4000); // cycle slides every 4 seconds
      return () => clearInterval(interval);
    }
  }, [activeItem, activeItem?.slides?.length]);

  const handleMouseDown = (e: React.MouseEvent) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    setIsDragging(true);
    setStartX(e.pageX - container.offsetLeft);
    setScrollLeftState(container.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const container = scrollContainerRef.current;
    if (!container) return;
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX) * 1.5;
    container.scrollLeft = scrollLeftState - walk;
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    setIsDragging(true);
    setStartX(e.touches[0].pageX - container.offsetLeft);
    setScrollLeftState(container.scrollLeft);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const x = e.touches[0].pageX - container.offsetLeft;
    const walk = (x - startX) * 1.5;
    container.scrollLeft = scrollLeftState - walk;
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const handleOpenDeck = (item: PortfolioItem) => {
    if (item.slides) {
      setActiveSlideDeck(item);
      setCurrentSlideIndex(0);
    }
  };

  const handleNextSlide = () => {
    const activeDeck = activeSlideDeck || activeItem;
    if (activeDeck && activeDeck.slides) {
      setCurrentSlideIndex((prev) => (prev + 1) % activeDeck.slides!.length);
    }
  };

  const handlePrevSlide = () => {
    const activeDeck = activeSlideDeck || activeItem;
    if (activeDeck && activeDeck.slides) {
      setCurrentSlideIndex((prev) => (prev - 1 + activeDeck.slides!.length) % activeDeck.slides!.length);
    }
  };

  // Ram Sita Khoj Simulator helper logic
  const handleJoinRamSitaGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ramSitaPlayerName.trim()) return;
    const roles = ['Ayodhya Knight', 'Mithila Citizen', 'Vanara Warrior'];
    const assignedRole = roles[Math.floor(Math.random() * roles.length)];
    setRamSitaRole(assignedRole);
    setRamSitaWon(null);
    setRamSitaLogs([`Room initialized. Assigned secret faction: ${assignedRole.toUpperCase()}.`]);
    setRamSitaGrid(ramSitaGrid.map(item => ({ ...item, clicked: false })));
  };

  const handleRamSitaCardClick = (id: number) => {
    if (!ramSitaRole || ramSitaWon !== null) return;
    const clickedItem = ramSitaGrid.find(item => item.id === id);
    if (!clickedItem || clickedItem.clicked) return;

    const newGrid = ramSitaGrid.map(item => item.id === id ? { ...item, clicked: true } : item);
    setRamSitaGrid(newGrid);

    const logMsg = `Guessed character spot: ${clickedItem.name}.`;
    if (clickedItem.isRam) {
      setRamSitaWon(true);
      setRamSitaLogs(prev => [...prev, logMsg, `Victory! Ram has been successfully located. Faction wins! 🎉`]);
    } else {
      setRamSitaLogs(prev => [...prev, logMsg, `${clickedItem.name} was located instead. Keep seeking!`]);
      // Check if all non-Ram clicked
      const nonRams = newGrid.filter(item => !item.isRam);
      if (nonRams.every(item => item.clicked)) {
        setRamSitaWon(false);
        setRamSitaLogs(prev => [...prev, `Lanka shadow forces overwhelmed the search. Game over!`]);
      }
    }
  };

  // AirCanvas Canvas draw tracker logic
  useEffect(() => {
    if (activeSimulation?.id === 'aircanvas' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#020617';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw grid lines to make it look like tracking vectors
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;
        for (let i = 0; i < canvas.width; i += 30) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, canvas.height);
          ctx.stroke();
        }
        for (let j = 0; j < canvas.height; j += 30) {
          ctx.beginPath();
          ctx.moveTo(0, j);
          ctx.lineTo(canvas.width, j);
          ctx.stroke();
        }
      }
    }
  }, [activeSimulation]);

  const handleAirCanvasDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (e.type === 'mousedown') {
      setIsDrawingAir(true);
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else if (e.type === 'mousemove' && isDrawingAir) {
      ctx.lineWidth = airCanvasBrushSize;
      ctx.lineCap = 'round';
      ctx.strokeStyle = airCanvasColor;
      ctx.lineTo(x, y);
      ctx.stroke();
    } else if (e.type === 'mouseup' || e.type === 'mouseleave') {
      setIsDrawingAir(false);
    }
  };

  const handleClearAirCanvas = () => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#020617';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;
        for (let i = 0; i < canvas.width; i += 30) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, canvas.height);
          ctx.stroke();
        }
        for (let j = 0; j < canvas.height; j += 30) {
          ctx.beginPath();
          ctx.moveTo(0, j);
          ctx.lineTo(canvas.width, j);
          ctx.stroke();
        }
      }
    }
  };

  // JobHelper matchmaking logic
  const handleJobMatchCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userSkills.trim()) return;

    setJobMatchLoading(true);
    setJobMatchScore(null);
    setJobApplied(false);

    setTimeout(() => {
      // Calculate a funny/realistic matchmaking score based on skills length
      const base = 75;
      const bonus = Math.min(24, Math.floor(userSkills.length * 0.8));
      const finalScore = base + bonus;
      setJobMatchScore(finalScore);
      setJobMatchLoading(false);

      // Pre-generate a custom cover letter
      const jobNames = [
        "FinFlow SaaS Full-Stack Developer",
        "Apex DeFi Smart Contract Architect",
        "Nexa Group High-Fidelity UI Architect"
      ];
      const activeJobTitle = jobNames[selectedJobId - 1] || "Senior Platform Engineer";
      
      setGeneratedPitch(`Dear Hiring Manager,

I am writing to express my strong interest in the ${activeJobTitle} position. With direct experience in ${userSkills.trim() || 'responsive modern web systems'}, I have a proven track record of optimizing page load ratios by 45% and compiling solid database integrations.

I look forward to discussing how my visual engineering skills align with your roadmap!

Sincerely,
${ramSitaPlayerName || 'Applicant'}`);
    }, 1500);
  };

  // Renders visual aids for the slide walkthrough mockup
  const renderSlideVisual = (step: SlideStep) => {
    switch (step.visualType) {
      case 'bento':
        return (
          <div className="grid grid-cols-3 gap-2 h-44 sm:h-52 bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="col-span-2 bg-slate-900 border border-cyan-500/30 rounded p-3 flex flex-col justify-between">
              <div className="h-2 bg-slate-850 rounded w-1/2"></div>
              <div className="text-[18px] font-black text-cyan-400 font-mono">₹250+</div>
              <div className="h-1.5 bg-slate-850 rounded w-5/6"></div>
            </div>
            <div className="bg-slate-900 border border-violet-500/30 rounded p-3 flex flex-col justify-between">
              <div className="h-2 bg-slate-850 rounded w-5/6"></div>
              <div className="text-[10px] text-violet-400 font-bold uppercase font-mono">Bento 02</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded p-3 col-span-3 flex justify-between items-center">
              <div className="h-2 bg-slate-850 rounded w-1/3"></div>
              <div className="h-3 w-3 rounded-full bg-cyan-500 animate-pulse"></div>
            </div>
          </div>
        );
      case 'split':
        return (
          <div className="grid grid-cols-2 gap-3 h-44 sm:h-52 bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="bg-slate-900 border border-slate-850 rounded p-3 flex flex-col justify-between text-left">
              <span className="text-[8px] font-mono text-slate-500 uppercase font-black">Conventional Deck</span>
              <div className="space-y-1.5 pt-1">
                <div className="h-1 bg-slate-800 rounded w-full"></div>
                <div className="h-1 bg-slate-800 rounded w-5/6"></div>
                <div className="h-1 bg-slate-800 rounded w-4/5"></div>
              </div>
            </div>
            <div className="bg-cyan-950/20 border border-cyan-500/30 rounded p-3 flex flex-col justify-between text-left">
              <span className="text-[8px] font-mono text-cyan-400 uppercase font-black">Slidecraft Layout</span>
              <div className="space-y-1.5 pt-1">
                <div className="h-2 bg-cyan-500/30 rounded w-3/4"></div>
                <div className="h-1 bg-cyan-500/10 rounded w-5/6"></div>
              </div>
            </div>
          </div>
        );
      case 'numbers':
        return (
          <div className="grid grid-cols-2 gap-2 h-44 sm:h-52 bg-slate-950 p-4 rounded-xl border border-slate-800 items-center justify-center">
            <div className="bg-slate-900 border border-slate-850 p-4 rounded text-center">
              <span className="text-2xl font-black text-cyan-400 font-mono">98%</span>
              <span className="text-[8px] text-slate-500 block uppercase font-mono mt-1 font-bold">RECALL RATE</span>
            </div>
            <div className="bg-slate-900 border border-slate-850 p-4 rounded text-center">
              <span className="text-2xl font-black text-violet-400 font-mono">&lt; 48h</span>
              <span className="text-[8px] text-slate-500 block uppercase font-mono mt-1 font-bold">EXPRESS DELIVERY</span>
            </div>
          </div>
        );
      case 'flow':
        return (
          <div className="flex flex-col justify-between h-44 sm:h-52 bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="flex items-center space-x-3 bg-slate-900 p-2.5 rounded border border-slate-850">
              <div className="w-5 h-5 bg-cyan-500 text-black text-[9px] font-black rounded-full flex items-center justify-center">01</div>
              <div className="h-2 bg-slate-800 rounded w-1/2"></div>
            </div>
            <div className="w-0.5 h-6 bg-cyan-500/40 ml-5"></div>
            <div className="flex items-center space-x-3 bg-slate-900 p-2.5 rounded border border-slate-850">
              <div className="w-5 h-5 bg-cyan-500 text-black text-[9px] font-black rounded-full flex items-center justify-center">02</div>
              <div className="h-2 bg-slate-800 rounded w-1/3"></div>
            </div>
          </div>
        );
      case 'chart':
        return (
          <div className="flex items-end justify-between h-44 sm:h-52 bg-slate-950 p-4 rounded-xl border border-slate-800 gap-2">
            {[40, 80, 55, 95, 70].map((height, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <div 
                  className="w-full bg-cyan-500 rounded-t"
                  style={{ height: `${height}%` }}
                ></div>
                <span className="text-[8px] font-mono text-slate-600 mt-1">M{i+1}</span>
              </div>
            ))}
          </div>
        );
      default:
        return (
          <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between h-44 sm:h-52 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/10 rounded-full blur-2xl pointer-events-none"></div>
            <span className="text-[10px] font-mono text-violet-400 uppercase">Interactive Concept Map</span>
            <div className="space-y-2">
              <div className="h-3 bg-slate-800 rounded w-3/4 animate-pulse"></div>
              <div className="h-3 bg-slate-800 rounded w-1/2"></div>
            </div>
            <span className="text-xs text-slate-400 font-mono">Bespoke presentation code layout</span>
          </div>
        );
    }
  };

  return (
    <section id="portfolio" className="py-20 sm:py-28 bg-slate-950 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header with Filters */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-16 space-y-6 md:space-y-0">
          <div className="text-left space-y-3 max-w-2xl">
            <span className="px-4 py-1.5 bg-cyan-500 text-white font-bold text-xs rounded-full inline-block uppercase tracking-wider">
              Our Portfolio
            </span>
            <h2 className="text-3xl sm:text-5xl font-light font-display tracking-tight text-slate-100 leading-tight pt-2">
              Selected <span className="italic font-medium text-cyan-500">deliverables</span>
            </h2>
          </div>

          {/* Filtering Tabs */}
          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto" id="portfolio-filters">
            {(['all', 'web', 'ppt'] as const).map((cat) => {
              const isActive = filter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`relative px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center space-x-1.5 z-10 ${
                    isActive
                      ? 'text-white font-extrabold font-black'
                      : 'bg-slate-900 text-slate-400 border border-slate-850 hover:text-cyan-500 hover:bg-slate-900/60'
                  }`}
                  id={`portfolio-filter-btn-${cat}`}
                >
                  {isActive && (
                    <motion.span 
                      layoutId="activePortfolioTab"
                      className="absolute inset-0 bg-cyan-500 rounded-full -z-10 shadow-md"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span>
                    {cat === 'all' ? 'All Work' : 
                     cat === 'web' ? 'Web Apps' : 
                     'Presentations'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Interactive Deliverable Showcase Sandbox Box */}
        {false && activeItem && (
          <div className="mb-12 bg-slate-900/95 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl relative" id="deliverables-preview-box">
            {/* Stage Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Visual viewport space (Simulators or Slide Deck) */}
              <div className="lg:col-span-8 bg-slate-950 p-5 sm:p-8 flex flex-col justify-between min-h-[340px] sm:min-h-[420px] border-b lg:border-b-0 lg:border-r border-slate-850 relative">
                
                {activeItem.category === 'ppt' ? (
                  /* Live Walkthrough Slide Content Rendered Inline */
                  <div className="flex flex-col justify-between h-full space-y-4">
                    <div className="flex justify-between items-center text-xs text-slate-500 font-mono">
                      <span className="text-[9px] text-cyan-500 tracking-wider font-black uppercase">Slidecraft Compiled presentation Deck</span>
                      <span>{currentSlideIndex + 1} / {activeItem.slides?.length}</span>
                    </div>

                    <div className="my-auto space-y-4">
                      <div className="space-y-1">
                        <h4 className="text-xl sm:text-2xl font-black font-display text-white">
                          {activeItem.slides?.[currentSlideIndex]?.title}
                        </h4>
                        {activeItem.slides?.[currentSlideIndex]?.subtitle && (
                          <p className="text-xs sm:text-sm text-cyan-500 font-bold font-sans">
                            {activeItem.slides?.[currentSlideIndex]?.subtitle}
                          </p>
                        )}
                      </div>

                      <ul className="space-y-2 text-xs sm:text-sm text-slate-305 list-disc list-inside leading-relaxed font-sans max-w-lg">
                        {activeItem.slides?.[currentSlideIndex]?.content.map((bullet, index) => (
                          <li key={index} className="marker:text-cyan-400 font-medium">{bullet}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Miniature Slide Preview Boxes Strip */}
                    <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none border-t border-slate-900 mt-4 pt-3">
                      {activeItem.slides?.map((slide, sIdx) => {
                        const isSlideActive = currentSlideIndex === sIdx;
                        return (
                          <button
                            key={sIdx}
                            onClick={() => setCurrentSlideIndex(sIdx)}
                            className={`flex-shrink-0 w-16 h-10 rounded-lg bg-slate-900 border text-[8px] font-mono flex flex-col justify-between p-1.5 transition-all text-left cursor-pointer ${
                              isSlideActive 
                                ? 'border-cyan-500 ring-1 ring-cyan-500/45 text-white shadow-lg bg-cyan-950/20' 
                                : 'border-slate-850 text-slate-500 hover:border-slate-700 hover:text-slate-450'
                            }`}
                          >
                            <span className="font-extrabold leading-none">0{sIdx + 1}</span>
                            <span className="text-[7px] leading-none opacity-80 truncate block max-w-full font-bold">{slide.title}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono border-t border-slate-900 pt-3 mt-4">
                      <span>CLIENT: {activeItem.clientName}</span>
                      <span>SLIDECRAFT COMPILER v2.6</span>
                    </div>
                  </div>
                ) : (
                  /* Web Deliverable Container with Tabbed Viewports */
                  <div className="flex flex-col justify-between h-full space-y-4">
                    {/* Viewport Mode Selectors */}
                    <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-2 gap-2">
                      <div className="flex items-center space-x-1.5 bg-slate-900/90 p-0.5 rounded-lg border border-slate-850">
                        <button
                          onClick={() => setWebViewportMode('screenshot')}
                          className={`px-2.5 py-1 rounded-md text-[9px] sm:text-[10px] font-bold uppercase transition-all duration-150 cursor-pointer flex items-center space-x-1 ${
                            webViewportMode === 'screenshot'
                              ? 'bg-cyan-500 text-black font-extrabold shadow-sm'
                              : 'text-slate-400 hover:text-slate-100'
                          }`}
                        >
                          <Laptop className="h-3 w-3" />
                          <span>Front Page Preview</span>
                        </button>
                        
                        <button
                          onClick={() => setWebViewportMode('simulator')}
                          className={`px-2.5 py-1 rounded-md text-[9px] sm:text-[10px] font-bold uppercase transition-all duration-150 cursor-pointer flex items-center space-x-1 ${
                            webViewportMode === 'simulator'
                              ? 'bg-cyan-500 text-black font-extrabold shadow-sm'
                              : 'text-slate-400 hover:text-slate-100'
                          }`}
                        >
                          <Cpu className="h-3 w-3" />
                          <span>Interactive Simulator</span>
                        </button>

                        <button
                          onClick={() => setWebViewportMode('live')}
                          className={`px-2.5 py-1 rounded-md text-[9px] sm:text-[10px] font-bold uppercase transition-all duration-150 cursor-pointer flex items-center space-x-1 ${
                            webViewportMode === 'live'
                              ? 'bg-cyan-500 text-black font-extrabold shadow-sm'
                              : 'text-slate-400 hover:text-slate-100'
                          }`}
                        >
                          <Globe className="h-3 w-3" />
                          <span>Live Site</span>
                        </button>
                      </div>

                      <span className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider hidden sm:inline">
                        ID: {activeItem.id}
                      </span>
                    </div>

                    {/* Mode 1: screenshot */}
                    {webViewportMode === 'screenshot' && (
                      <div className="flex-1 flex flex-col justify-between animate-fadeIn h-full space-y-4">
                        {/* Simulated Browser Address Bar */}
                        <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-2 flex items-center justify-between space-x-2 text-[10px] font-mono">
                          <div className="flex items-center space-x-1.5 shrink-0">
                            <span className="w-2 h-2 rounded-full bg-red-500/80"></span>
                            <span className="w-2 h-2 rounded-full bg-yellow-500/80"></span>
                            <span className="w-2 h-2 rounded-full bg-green-500/80"></span>
                          </div>
                          
                          <div className="flex-1 bg-slate-950 border border-slate-850 rounded-md py-1 px-3 flex items-center justify-between text-slate-450">
                            <div className="flex items-center space-x-2 truncate">
                              <ShieldCheck className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
                              <span className="text-slate-300 select-all truncate text-[9px]">
                                {activeItem.projectUrl || `https://${activeItem.id}.slidecraft.media/`}
                              </span>
                            </div>
                            <span className="text-[8px] text-slate-600 uppercase font-black tracking-widest font-mono">SECURE</span>
                          </div>
                          
                          <div className="flex items-center space-x-1 shrink-0">
                            {activeItem.projectUrl && (
                              <a 
                                href={activeItem.projectUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="p-1 text-slate-450 hover:text-white hover:bg-slate-800 rounded transition-colors"
                                title="Open in new tab"
                              >
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Front Page Preview Viewport Card */}
                        <div className="flex-1 relative aspect-[16/10] sm:aspect-auto sm:h-[260px] rounded-2xl border border-slate-850 overflow-hidden bg-slate-950 group/browser-preview shadow-2xl">
                          <img 
                            src={activeItem.mediaUrl} 
                            alt={activeItem.title} 
                            className="w-full h-full object-cover pointer-events-none transition-transform duration-700 group-hover/browser-preview:scale-105"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent opacity-80"></div>
                          
                          {/* Floating Front Page details overlay */}
                          <div className="absolute bottom-4 left-4 right-4 text-left p-4 bg-slate-900/90 border border-slate-850 backdrop-blur-md rounded-xl flex items-center justify-between gap-4 shadow-xl">
                            <div>
                              <span className="text-[8px] font-mono font-black text-cyan-400 uppercase tracking-widest block">FRONT PAGE VIEWPORT</span>
                              <h4 className="text-xs sm:text-sm font-black text-white uppercase tracking-tight mt-0.5">{activeItem.title} Landing Preview</h4>
                              <p className="text-[9px] text-slate-400 font-semibold line-clamp-1 mt-0.5">High-end typographic layout and asset placement.</p>
                            </div>
                            <div className="flex space-x-2 shrink-0">
                              <button 
                                onClick={() => setWebViewportMode('simulator')}
                                className="px-3 py-1.5 bg-slate-950 border border-slate-850 text-[9px] font-mono font-black text-slate-300 hover:text-white rounded uppercase flex items-center space-x-1 transition-all cursor-pointer"
                              >
                                <Cpu className="h-3 w-3" />
                                <span>Try Demo</span>
                              </button>
                              {activeItem.projectUrl && (
                                <a 
                                  href={activeItem.projectUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-black text-[9px] rounded uppercase flex items-center space-x-1 transition-all cursor-pointer"
                                >
                                  <span>Visit Site</span>
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono border-t border-slate-900 pt-3">
                          <span>PLATFORM HOST: INFINITYFREE NETWORKS</span>
                          <span>SCREENSHOT PREVIEW SYNCHRONIZED</span>
                        </div>
                      </div>
                    )}

                    {/* Mode 2: simulator */}
                    {webViewportMode === 'simulator' && (
                      <div className="flex-1 flex flex-col justify-between animate-fadeIn h-full space-y-4">
                        <div className="flex justify-between items-center text-xs font-mono">
                          <span className="text-[9px] text-violet-400 font-black uppercase flex items-center space-x-1.5 animate-pulse">
                            <span className="w-2 h-2 rounded-full bg-violet-500"></span>
                            <span>IN-BROWSER FUNCTIONAL SIMULATOR ACTIVE</span>
                          </span>
                          <span className="text-slate-500 text-[10px]">PROJECT ID: {activeItem.id.toUpperCase()}</span>
                        </div>

                        {/* Specific simulators based on Active Item ID */}
                        {activeItem.id === 'ramasitagame' && (
                          <div className="my-auto space-y-4">
                            {!ramSitaRole ? (
                              <div className="max-w-md mx-auto text-center space-y-3 py-4">
                                <div className="p-2.5 bg-slate-900 rounded-full border border-slate-800 w-11 h-11 flex items-center justify-center mx-auto text-violet-400">
                                  <Star className="h-5 w-5 animate-spin" style={{ animationDuration: '4s' }} />
                                </div>
                                <h4 className="text-sm font-black font-display text-slate-100 uppercase">Initialize Ram Sita Khoj Match</h4>
                                <p className="text-[10px] text-slate-400 leading-relaxed font-semibold max-w-xs mx-auto">
                                  Multiplayer guessing game matching secret roles in real-time. Enter your player handle to generate a lobby.
                                </p>
                                <form onSubmit={handleJoinRamSitaGame} className="flex gap-2 max-w-xs mx-auto pt-1">
                                  <input 
                                    type="text"
                                    required
                                    value={ramSitaPlayerName}
                                    onChange={(e) => setRamSitaPlayerName(e.target.value)}
                                    placeholder="Type player handle..."
                                    className="flex-1 bg-slate-900 border-2 border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 outline-none"
                                  />
                                  <button 
                                    type="submit"
                                    className="px-3 py-1.5 bg-cyan-500 text-black border-2 border-black rounded text-xs font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-cyan-455 cursor-pointer"
                                  >
                                    Join Lobby
                                  </button>
                                </form>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                <div className="flex justify-between items-center bg-slate-900 p-2.5 rounded border border-slate-850">
                                  <span className="text-[10px] text-slate-400 font-mono">Faction: <strong className="text-cyan-400 font-bold">{ramSitaRole.toUpperCase()}</strong></span>
                                  {ramSitaWon === true && <span className="text-xs font-black text-green-455 font-mono">✓ VICTORY</span>}
                                  {ramSitaWon === false && <span className="text-xs font-black text-red-455 font-mono">✗ DEFEAT</span>}
                                  {ramSitaWon === null && <span className="text-[9px] text-slate-500 font-mono animate-pulse">SEEK RAM CHARACTER SPOTS</span>}
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                  {ramSitaGrid.map((spot) => (
                                    <button
                                      key={spot.id}
                                      onClick={() => handleRamSitaCardClick(spot.id)}
                                      className={`p-3.5 h-20 rounded-xl border-2 transition-all flex flex-col justify-between text-left cursor-pointer ${
                                        spot.clicked
                                          ? spot.isRam
                                            ? 'bg-cyan-500 border-black text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                                            : 'bg-slate-900 border-red-950 text-slate-500'
                                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-cyan-500/50 hover:bg-slate-950'
                                      }`}
                                    >
                                      <span className="text-[7px] font-mono text-slate-500">SPOT 0{spot.id}</span>
                                      {spot.clicked ? (
                                        <div>
                                          <span className="text-[10px] font-black uppercase block leading-none">{spot.name}</span>
                                          <span className="text-[6.5px] opacity-75 leading-none block mt-0.5">{spot.roleDesc}</span>
                                        </div>
                                      ) : (
                                        <span className="text-[9px] font-bold font-mono tracking-wider uppercase">? SECRET</span>
                                      )}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {activeItem.id === 'aircanvas' && (
                          <div className="my-auto space-y-3 relative">
                            {airCanvasGesture && (
                              <div className="absolute top-1 right-1 p-1.5 bg-slate-900/95 border border-cyan-500/30 rounded text-[8px] font-mono text-cyan-400 z-10 flex items-center space-x-1 shadow-md">
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-ping"></span>
                                <span>MediaPipe Vector Tracking Active: Pinch to Draw</span>
                              </div>
                            )}

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-slate-900 p-2.5 rounded border border-slate-850 gap-2">
                              <div className="flex items-center space-x-2">
                                <label className="text-[9px] text-slate-450 uppercase font-mono font-bold">Ink:</label>
                                <div className="flex space-x-1">
                                  {['#06b6d4', '#ec4899', '#eab308', '#22c55e', '#ffffff'].map((col) => (
                                    <button
                                      key={col}
                                      onClick={() => setAirCanvasColor(col)}
                                      className={`w-4 h-4 rounded-full border border-black ${airCanvasColor === col ? 'ring-2 ring-cyan-500 scale-110' : 'opacity-80'}`}
                                      style={{ backgroundColor: col }}
                                    ></button>
                                  ))}
                                </div>
                              </div>

                              <div className="flex items-center justify-between sm:justify-end space-x-3">
                                <label className="flex items-center space-x-1 text-[9px] font-mono text-slate-400 cursor-pointer select-none">
                                  <input 
                                    type="checkbox"
                                    checked={airCanvasGesture}
                                    onChange={(e) => setAirCanvasGesture(e.target.checked)}
                                    className="rounded accent-cyan-500 cursor-pointer scale-90"
                                  />
                                  <span>Webcam Vector Overlay</span>
                                </label>
                                <button
                                  onClick={handleClearAirCanvas}
                                  className="px-2 py-0.5 bg-slate-950 border border-slate-800 text-[8px] font-mono uppercase text-slate-400 hover:text-white rounded"
                                >
                                  Reset Ink
                                </button>
                              </div>
                            </div>

                            <div className="relative aspect-video rounded-xl overflow-hidden border-2 border-slate-850 bg-slate-950 max-h-[220px]">
                              <canvas
                                ref={canvasRef}
                                width={640}
                                height={360}
                                onMouseDown={handleAirCanvasDraw}
                                onMouseMove={handleAirCanvasDraw}
                                onMouseUp={handleAirCanvasDraw}
                                onMouseLeave={handleAirCanvasDraw}
                                className="w-full h-full cursor-crosshair"
                              />
                              {airCanvasGesture && (
                                <div className="absolute bottom-1.5 left-1.5 w-20 h-14 bg-black/90 rounded border border-slate-800 overflow-hidden text-[6px] font-mono text-slate-500 p-1 flex flex-col justify-between shadow-lg">
                                  <div className="flex justify-between items-center text-cyan-500 font-bold">
                                    <span>CAM_INPUT</span>
                                    <span className="h-1 w-1 rounded-full bg-green-500 animate-pulse"></span>
                                  </div>
                                  <div className="relative flex-1 bg-neutral-900 mt-0.5 rounded flex items-center justify-center">
                                    <span className="text-[5px] text-cyan-400 font-mono">98.2% SENS</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {activeItem.id === 'jobhelper' && (
                          <div className="my-auto space-y-3">
                            <div className="grid grid-cols-3 gap-1.5">
                              {[
                                { id: 1, title: 'PHP Fullstack Dev', rate: '₹4k / hr' },
                                { id: 2, title: 'DeFi Architect', rate: '₹6.5k / hr' },
                                { id: 3, title: 'UI Architect', rate: '₹5.5k / hr' }
                              ].map((job) => (
                                <button
                                  key={job.id}
                                  onClick={() => {
                                    setSelectedJobId(job.id);
                                    setJobMatchScore(null);
                                    setJobApplied(false);
                                  }}
                                  className={`p-2.5 rounded-lg border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                                    selectedJobId === job.id
                                      ? 'bg-cyan-950/20 border-cyan-500 shadow-[2px_2px_0px_0px_rgba(6,182,212,0.1)]'
                                      : 'bg-slate-950 border-slate-900 text-slate-400'
                                  }`}
                                >
                                  <h5 className="text-[9px] font-black text-slate-100 uppercase truncate leading-none">{job.title}</h5>
                                  <span className="text-[8px] text-cyan-400 font-mono mt-1 font-bold">{job.rate}</span>
                                </button>
                              ))}
                            </div>

                            <form onSubmit={handleJobMatchCheck} className="space-y-2 bg-slate-900 p-3 rounded-lg border border-slate-850">
                              <div className="space-y-1">
                                <label className="text-[9px] font-mono text-slate-450 uppercase block font-bold">1. Input Applicant Skill Stack:</label>
                                <textarea
                                  required
                                  value={userSkills}
                                  onChange={(e) => setUserSkills(e.target.value)}
                                  placeholder="E.g., PHP, MySQL, CSS Tailwind, React..."
                                  className="w-full h-10 bg-slate-950 border-2 border-slate-800 rounded p-1.5 text-xs text-slate-200 outline-none placeholder:text-slate-700 resize-none font-semibold"
                                />
                              </div>
                              <button
                                type="submit"
                                disabled={jobMatchLoading}
                                className="w-full py-1.5 bg-cyan-500 hover:bg-cyan-400 text-black border border-black rounded text-[10px] font-black flex items-center justify-center space-x-1 cursor-pointer disabled:opacity-50"
                              >
                                {jobMatchLoading ? (
                                  <>
                                    <RefreshCw className="h-3 w-3 animate-spin" />
                                    <span>Scanning Semantic requirements...</span>
                                  </>
                                ) : (
                                  <span>Match Core Algorithms</span>
                                )}
                              </button>
                            </form>
                          </div>
                        )}

                        <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono border-t border-slate-900 pt-3 mt-4">
                          <span>CLIENT: {activeItem.clientName}</span>
                          <span>SIMULATED VIRTUAL CORE v2.6</span>
                        </div>
                      </div>
                    )}

                    {/* Mode 3: live */}
                    {webViewportMode === 'live' && (
                      <div className="flex-1 flex flex-col justify-between animate-fadeIn h-full space-y-4">
                        {/* Simulated Browser Address Bar */}
                        <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-2 flex items-center justify-between space-x-2 text-[10px] font-mono">
                          <div className="flex items-center space-x-1.5 shrink-0">
                            <span className="w-2 h-2 rounded-full bg-red-500/80"></span>
                            <span className="w-2 h-2 rounded-full bg-yellow-500/80"></span>
                            <span className="w-2 h-2 rounded-full bg-green-500/80"></span>
                          </div>
                          
                          <div className="flex-1 bg-slate-950 border border-slate-850 rounded-md py-1 px-3 flex items-center justify-between text-slate-455">
                            <div className="flex items-center space-x-2 truncate">
                              <Globe className="h-3.5 w-3.5 text-cyan-450 shrink-0 animate-spin" style={{ animationDuration: '6s' }} />
                              <span className="text-slate-300 select-all truncate text-[9px]">
                                {activeItem.projectUrl || `https://${activeItem.id}.slidecraft.media/`}
                              </span>
                            </div>
                            <span className="text-[8px] text-cyan-500 font-black tracking-widest font-mono">LIVE IFRAME</span>
                          </div>
                          
                          <div className="flex items-center space-x-1 shrink-0">
                            {activeItem.projectUrl && (
                              <a 
                                href={activeItem.projectUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="p-1 text-slate-450 hover:text-white hover:bg-slate-800 rounded transition-colors"
                                title="Open in new tab"
                              >
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Actual live website Iframe */}
                        <div className="flex-1 relative aspect-[16/10] sm:aspect-auto sm:h-[260px] rounded-2xl border border-slate-850 overflow-hidden bg-slate-950 shadow-2xl">
                          {activeItem.projectUrl ? (
                            <iframe 
                              src={activeItem.projectUrl} 
                              title={activeItem.title}
                              className="w-full h-full border-0 bg-slate-950"
                              referrerPolicy="no-referrer"
                              sandbox="allow-scripts allow-same-origin allow-popups"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 space-y-3 bg-slate-950 text-slate-400">
                              <Globe className="h-8 w-8 text-slate-600" />
                              <p className="text-xs font-semibold">No external URL provided for this item.</p>
                            </div>
                          )}
                          
                          {/* Disclaimer banner about iframe loading policy on free hosts */}
                          <div className="absolute bottom-2 left-2 right-2 p-1.5 bg-black/90 border border-slate-800 rounded-lg text-[8px] font-mono text-slate-400 text-center flex items-center justify-center space-x-2 shadow-lg backdrop-blur-sm">
                            <span className="text-amber-500 font-black">ℹ NOTE:</span>
                            <span>Free web hosting domains can restrict direct iframe embeds. Click external tab icon if page shows blank!</span>
                            {activeItem.projectUrl && (
                              <a 
                                href={activeItem.projectUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-cyan-400 hover:underline font-bold flex items-center gap-0.5 shrink-0"
                              >
                                <span>Open Direct</span>
                                <ExternalLink className="h-2.5 w-2.5" />
                              </a>
                            )}
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono border-t border-slate-900 pt-3">
                          <span>INTEGRATED BROWSER BRIDGE v1.2</span>
                          <span>LIVE PORTAL BRIDGE SECURED</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right panel details & sidebar walkthrough steps */}
              <div className="lg:col-span-4 p-5 sm:p-8 flex flex-col justify-between space-y-6 bg-slate-900">
                <div className="space-y-4 text-left">
                  <div className="flex items-center space-x-2">
                    <span className="p-1.5 bg-cyan-950 text-cyan-500 rounded-lg border border-cyan-850">
                      {activeItem.category === 'ppt' ? <Sparkles className="h-4 w-4" /> : <Cpu className="h-4 w-4" />}
                    </span>
                    <h3 className="text-xs sm:text-sm font-black font-display text-slate-100 uppercase tracking-tight">
                      {activeItem.category === 'ppt' ? "Slide Walkthrough" : "Active Simulation"}
                    </h3>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                    {activeItem.description}
                  </p>

                  {/* Render Visual assist for presentations */}
                  {activeItem.category === 'ppt' && activeItem.slides && (
                    <div className="pt-1.5">
                      {renderSlideVisual(activeItem.slides[currentSlideIndex])}
                    </div>
                  )}

                  {/* Job Match Score check panel */}
                  {activeItem.category === 'web' && activeItem.id === 'jobhelper' && jobMatchScore !== null && (
                    <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-2 text-[10px] font-sans animate-fadeIn">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-900">
                        <span className="font-mono text-cyan-450 font-bold">SEMANTIC SCORE</span>
                        <span className="font-black text-cyan-400 font-mono">{jobMatchScore}% READY</span>
                      </div>
                      <p className="text-[9px] text-slate-400 font-semibold line-clamp-3 italic">
                        "{generatedPitch.slice(0, 100)}..."
                      </p>
                      <button 
                        type="button"
                        onClick={() => setJobApplied(true)}
                        className="w-full py-1 bg-cyan-500 hover:bg-cyan-400 text-black font-black text-[9px] rounded uppercase cursor-pointer"
                      >
                        {jobApplied ? "Application Lodged! ✓" : "Commit Semantic Match"}
                      </button>
                    </div>
                  )}
                </div>

                {/* Sub-controls inside sandbox */}
                <div className="space-y-3.5 pt-4 border-t border-slate-850">
                  <div className="flex gap-2 w-full">
                    {activeItem.category === 'ppt' ? (
                      <div className="flex flex-col w-full space-y-2">
                        <div className="flex gap-2 w-full">
                          <button
                            onClick={handlePrevSlide}
                            className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900 flex-1 flex justify-center items-center transition-colors cursor-pointer"
                            title="Previous Slide"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            onClick={handleNextSlide}
                            className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900 flex-1 flex justify-center items-center transition-colors cursor-pointer"
                            title="Next Slide"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                        <button
                          onClick={() => handleOpenDeck(activeItem)}
                          className="p-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-black text-[10px] uppercase w-full flex justify-center items-center gap-1.5 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Open Fullscreen Deck</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setActiveSimulation(activeItem)}
                        className="p-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-black text-[10px] uppercase flex-1 flex justify-center items-center gap-1.5 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Open Fullscreen Stage</span>
                      </button>
                    )}
                  </div>

                  <div className="text-[8px] text-center text-slate-500 font-mono flex items-center justify-center space-x-1 uppercase">
                    <RefreshCw className="h-2.5 w-2.5 animate-spin" style={{ animationDuration: '6s' }} />
                    <span>Real-time preview synchronized</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Simple, compact, and intuitive auto-scrolling horizontal layout with glassmorphism (extends full-width to the edges) */}
      <div className="relative w-full overflow-hidden flex flex-col py-6 my-6 bg-slate-900/10 border-y border-slate-800/10" id="portfolio-marquee-container">
        {/* Custom heavy fade masks for seamless display margins */}
        <div className="absolute left-0 top-0 bottom-0 w-8 sm:w-20 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent z-20 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-8 sm:w-20 bg-gradient-to-l from-slate-950 via-slate-950/80 to-transparent z-20 pointer-events-none" />
        
        <div className="flex w-max animate-marquee-ltr gap-4 sm:gap-6 items-stretch py-2">
          {/* Render 3 repetitions to achieve an ultra-smooth continuous loop */}
          {[...filteredItems, ...filteredItems, ...filteredItems].map((item, idx) => {
            const uniqueKey = `${item.id}-marquee-${idx}`;
            return (
              <motion.div
                key={uniqueKey}
                whileHover={{ scale: 1.01, y: -2 }}
                onClick={() => {
                  if (item.category === 'ppt') {
                    handleOpenDeck(item);
                  } else if (item.category === 'web') {
                    setActiveSimulation(item);
                  }
                }}
                className="w-[280px] sm:w-[340px] h-[340px] sm:h-[400px] flex-shrink-0 relative overflow-hidden rounded-3xl border border-slate-850 bg-slate-950 flex flex-col justify-end group cursor-pointer shadow-xl transition-all duration-300 hover:border-cyan-500/50"
                id={`portfolio-item-card-${item.id}-${idx}`}
              >
                {/* Photo background */}
                <img
                  src={item.mediaUrl}
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-108 pointer-events-none z-0"
                  loading="lazy"
                />
                {/* Overlay Gradient for contrast */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/30 to-black/90 z-1" />

                {/* Badge */}
                <div className="absolute top-3 left-3 z-10">
                  <span className="text-[8px] font-black tracking-wider font-mono uppercase bg-cyan-500 text-black px-2.5 py-1 rounded-full shadow-lg">
                    {item.category === 'web' ? 'Web App' : 'Presentation'}
                  </span>
                </div>

                {/* Glassmorphism panel for title and caption - reduced white shadow and glare */}
                <div className="relative z-10 m-3 sm:m-4 p-3.5 sm:p-4 rounded-2xl border border-white/[0.04] bg-slate-950/65 backdrop-blur-md text-white space-y-2 select-none group-hover:border-cyan-500/20 transition-all duration-300 shadow-none">
                  <div className="flex items-center justify-between text-[8px] text-white/60 font-mono font-bold">
                    <span>{item.clientName}</span>
                    <span>PROJECT ID: {item.id.toUpperCase()}</span>
                  </div>
                  
                  <h3 className="text-xs sm:text-sm font-black text-white group-hover:text-cyan-300 transition-colors leading-snug">
                    {item.title}
                  </h3>
                  
                  <p className="text-white/70 text-[9px] sm:text-[10px] leading-relaxed font-medium line-clamp-2">
                    {item.description}
                  </p>

                  {/* Action footer inside glassmorphic panel */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                    {/* Tags */}
                    <div className="flex flex-wrap gap-1">
                      {item.tags.slice(0, 1).map((tag) => (
                        <span key={tag} className="text-[7px] font-mono font-extrabold text-cyan-300 bg-black/40 px-2 py-0.5 rounded-full border border-white/5">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5">
                      {item.projectUrl && (
                        <a
                          href={item.projectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-black text-[9px] font-black uppercase rounded-xl transition-all duration-300 shadow-md transform hover:scale-105"
                        >
                          <ExternalLink className="h-2.5 w-2.5" />
                          <span>Open</span>
                        </a>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.category === 'ppt') {
                            handleOpenDeck(item);
                          } else if (item.category === 'web') {
                            setActiveSimulation(item);
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/15 hover:bg-white/25 border border-white/15 text-white text-[9px] font-bold uppercase rounded-xl transition-all duration-300 shadow-md"
                      >
                        <Eye className="h-2.5 w-2.5" />
                        <span>Preview</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      </div>

      {/* Slide Walkthrough Overlay Drawer / Modal */}
      {activeSlideDeck && activeSlideDeck.slides && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn" id="slide-deck-modal">
          <div className="bg-slate-900 border-2 border-slate-800 rounded-2xl w-full max-w-4xl overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative">
            <button
              onClick={() => setActiveSlideDeck(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-950/60 hover:bg-slate-950 rounded-lg transition-colors border border-slate-800 z-10"
              id="slide-deck-close"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
              {/* Actual interactive slide viewport */}
              <div className="md:col-span-8 bg-slate-950 p-6 sm:p-10 flex flex-col justify-between aspect-[16/10] border-r-2 border-slate-800 relative">
                
                {/* Slide Header */}
                <div className="flex justify-between items-center text-xs text-slate-500 font-mono">
                  <span className="text-[10px] text-cyan-500 tracking-wider font-black">SLIDECRAFT INTERACTIVE DECK</span>
                  <span>{currentSlideIndex + 1} / {activeSlideDeck.slides.length}</span>
                </div>

                {/* Active Slide Content */}
                <div className="my-8 space-y-4">
                  <div className="space-y-1">
                    <h4 className="text-xl sm:text-3xl font-black font-display text-white">
                      {activeSlideDeck.slides[currentSlideIndex].title}
                    </h4>
                    {activeSlideDeck.slides[currentSlideIndex].subtitle && (
                      <p className="text-xs sm:text-sm text-cyan-500 font-bold font-sans">
                        {activeSlideDeck.slides[currentSlideIndex].subtitle}
                      </p>
                    )}
                  </div>

                  <ul className="space-y-2 text-xs sm:text-sm text-slate-300 list-disc list-inside leading-relaxed font-sans max-w-lg">
                    {activeSlideDeck.slides[currentSlideIndex].content.map((bullet, index) => (
                      <li key={index} className="marker:text-cyan-500 font-medium">{bullet}</li>
                    ))}
                  </ul>
                </div>

                {/* Slide Footer */}
                <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono border-t border-slate-900 pt-4">
                  <span>CLIENT: {activeSlideDeck.clientName}</span>
                  <span>PREVIEW PLATFORM v2.6</span>
                </div>
              </div>

              {/* Side Walkthrough Controls */}
              <div className="md:col-span-4 p-6 sm:p-8 flex flex-col justify-between space-y-6 bg-slate-900">
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <span className="p-1.5 bg-cyan-950 text-cyan-500 rounded-lg border border-cyan-850">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <h3 className="text-base font-black font-display text-slate-100">Slide Walkthrough</h3>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                    This deck demonstrates Slidecraft’s custom content hierarchy. Click Next to witness the narrative flow built for Series-A investment committees.
                  </p>

                  {/* Render Visual Assist */}
                  <div className="pt-2">
                    {renderSlideVisual(activeSlideDeck.slides[currentSlideIndex])}
                  </div>
                </div>

                {/* Pagination Controls */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <button
                      onClick={handlePrevSlide}
                      className="p-3 rounded-xl bg-slate-950 border-2 border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-850 flex-1 flex justify-center items-center transition-colors cursor-pointer"
                      id="slide-deck-prev"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={handleNextSlide}
                      className="p-3 rounded-xl bg-slate-950 border-2 border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-850 flex-1 flex justify-center items-center transition-colors cursor-pointer"
                      id="slide-deck-next"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="text-[10px] text-center text-slate-500 font-mono flex items-center justify-center space-x-1">
                    <RefreshCw className="h-3 w-3 animate-spin" style={{ animationDuration: '5s' }} />
                    <span>Real-time layout synchronization active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Web Application Simulation Portal Modal */}
      {activeSimulation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn" id="simulation-modal">
          <div className="bg-slate-900 border-2 border-slate-850 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl relative">
            <button
              onClick={() => {
                setActiveSimulation(null);
                setRamSitaRole(null);
                setRamSitaWon(null);
                setUserSkills('');
                setJobMatchScore(null);
                setJobApplied(false);
              }}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-950/60 hover:bg-slate-950 rounded-lg transition-colors border border-slate-800 z-10"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              
              {/* Left Panel: Simulator Stage */}
              <div className="md:col-span-8 bg-slate-950 p-6 sm:p-8 flex flex-col justify-between min-h-[460px] border-r-2 border-slate-850">
                
                {/* Simulator Header */}
                <div className="flex justify-between items-center text-xs font-mono pb-4 border-b border-slate-900">
                  <span className="text-[10px] text-violet-400 font-black uppercase flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-violet-500 animate-ping"></span>
                    <span>ACTIVE HARDWARE SIMULATION MODE</span>
                  </span>
                  <span className="text-slate-500">PROJECT ID: {activeSimulation.id.toUpperCase()}</span>
                </div>

                {/* 1. Ram Sita Khoj Simulator */}
                {activeSimulation.id === 'ramasitagame' && (
                  <div className="my-auto space-y-6">
                    {!ramSitaRole ? (
                      <div className="max-w-md mx-auto text-center space-y-4">
                        <div className="p-3 bg-slate-900 rounded-full border border-slate-800 w-12 h-12 flex items-center justify-center mx-auto text-violet-400">
                          <Star className="h-6 w-6 animate-spin" style={{ animationDuration: '4s' }} />
                        </div>
                        <h4 className="text-lg font-black font-display text-slate-100 uppercase">Initialize Ram Sita Khoj Match</h4>
                        <p className="text-xs text-slate-450 leading-relaxed font-semibold">
                          Venkata Sai's multiplayer guessing game matches random secret character roles in real-time. Enter your player handle to generate a game lobby.
                        </p>
                        <form onSubmit={handleJoinRamSitaGame} className="flex gap-2">
                          <input 
                            type="text"
                            required
                            value={ramSitaPlayerName}
                            onChange={(e) => setRamSitaPlayerName(e.target.value)}
                            placeholder="Type player handle..."
                            className="flex-1 bg-slate-900 border-2 border-slate-800 rounded px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 outline-none"
                          />
                          <button 
                            type="submit"
                            className="px-4 py-2 bg-cyan-500 text-black border-2 border-black rounded text-xs font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-cyan-400 cursor-pointer"
                          >
                            Join Lobby
                          </button>
                        </form>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center bg-slate-900 p-3 rounded border border-slate-850">
                          <span className="text-xs text-slate-400">Faction: <strong className="text-cyan-400 font-mono font-bold">{ramSitaRole.toUpperCase()}</strong></span>
                          {ramSitaWon === true && <span className="text-xs font-black text-green-400 font-mono">✓ VICTORY</span>}
                          {ramSitaWon === false && <span className="text-xs font-black text-red-400 font-mono">✗ DEFEAT</span>}
                          {ramSitaWon === null && <span className="text-[10px] text-slate-500 font-mono animate-pulse">FIND THE SPOT WITH RAM</span>}
                        </div>

                        {/* Grid of mystery spots */}
                        <div className="grid grid-cols-3 gap-3">
                          {ramSitaGrid.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => handleRamSitaCardClick(item.id)}
                              className={`p-4 h-24 rounded-xl border-2 transition-all flex flex-col justify-between text-left cursor-pointer ${
                                item.clicked
                                  ? item.isRam
                                    ? 'bg-cyan-500 border-black text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                                    : 'bg-slate-900 border-red-950 text-slate-500'
                                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-cyan-500/50 hover:bg-slate-950'
                              }`}
                            >
                              <span className="text-[10px] font-mono text-slate-500">SPOT 0{item.id}</span>
                              {item.clicked ? (
                                <div>
                                  <span className="text-xs font-black uppercase block">{item.name}</span>
                                  <span className="text-[8px] opacity-75 leading-none block">{item.roleDesc}</span>
                                </div>
                              ) : (
                                <span className="text-xs font-bold font-mono tracking-widest uppercase">? SECRET</span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. AirCanvas Simulator */}
                {activeSimulation.id === 'aircanvas' && (
                  <div className="my-auto space-y-4 relative">
                    
                    {/* Floating Video Overlay showing gesture feedback */}
                    {airCanvasGesture && (
                      <div className="absolute top-2 right-2 p-2 bg-slate-900/90 border border-cyan-500/30 rounded-lg text-[9px] font-mono text-cyan-400 z-10 flex items-center space-x-1.5 shadow-md">
                        <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping"></span>
                        <span>MediaPipe Tracking Active: Draw Mode (Pinch Index & Thumb)</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between bg-slate-900 p-3 rounded border border-slate-850">
                      <div className="flex items-center space-x-3">
                        <label className="text-[10px] text-slate-450 uppercase font-mono font-bold">Select Ink Palette:</label>
                        <div className="flex space-x-1.5">
                          {['#06b6d4', '#ec4899', '#eab308', '#22c55e', '#ffffff'].map((col) => (
                            <button
                              key={col}
                              onClick={() => setAirCanvasColor(col)}
                              className={`w-5 h-5 rounded-full border border-black ${airCanvasColor === col ? 'ring-2 ring-cyan-500 scale-110' : 'opacity-80'}`}
                              style={{ backgroundColor: col }}
                            ></button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center space-x-4">
                        <label className="flex items-center space-x-1.5 text-[10px] font-mono text-slate-400 cursor-pointer select-none">
                          <input 
                            type="checkbox"
                            checked={airCanvasGesture}
                            onChange={(e) => setAirCanvasGesture(e.target.checked)}
                            className="rounded accent-cyan-500 cursor-pointer"
                          />
                          <span>Webcam Vector Overlay</span>
                        </label>
                        <button
                          onClick={handleClearAirCanvas}
                          className="px-2.5 py-1 bg-slate-950 border border-slate-800 text-[10px] font-mono uppercase text-slate-400 hover:text-white rounded"
                        >
                          Reset Ink
                        </button>
                      </div>
                    </div>

                    <div className="relative aspect-video rounded-xl overflow-hidden border-2 border-slate-850 bg-slate-950">
                      <canvas
                        ref={canvasRef}
                        width={640}
                        height={360}
                        onMouseDown={handleAirCanvasDraw}
                        onMouseMove={handleAirCanvasDraw}
                        onMouseUp={handleAirCanvasDraw}
                        onMouseLeave={handleAirCanvasDraw}
                        className="w-full h-full cursor-crosshair"
                      />

                      {/* Mock webcam stream video tag representation in corner */}
                      {airCanvasGesture && (
                        <div className="absolute bottom-2 left-2 w-24 h-18 bg-black/80 rounded border border-slate-800 overflow-hidden text-[8px] font-mono text-slate-500 p-1 flex flex-col justify-between shadow-lg">
                          <div className="flex justify-between items-center text-cyan-500 font-bold">
                            <span>CAM_INPUT</span>
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span>
                          </div>
                          {/* Animated vector frame lines inside mock video feed */}
                          <div className="relative flex-1 bg-neutral-900 mt-0.5 rounded flex items-center justify-center">
                            <div className="w-10 h-10 rounded-full border border-dashed border-cyan-500/40 animate-pulse flex items-center justify-center">
                              <span className="text-[6px] text-cyan-400 font-bold font-mono">98.2%</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 3. JobHelper Simulator */}
                {activeSimulation.id === 'jobhelper' && (
                  <div className="my-auto space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        { id: 1, title: 'PHP Fullstack Dev', rate: '₹4,000 / hr', hours: 'Part-time' },
                        { id: 2, title: 'Smart Contract Architect', rate: '₹6,500 / hr', hours: 'Contract' },
                        { id: 3, title: 'DeFi Front-End Architect', rate: '₹5,500 / hr', hours: 'Full-time' }
                      ].map((job) => (
                        <button
                          key={job.id}
                          onClick={() => {
                            setSelectedJobId(job.id);
                            setJobMatchScore(null);
                            setJobApplied(false);
                          }}
                          className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                            selectedJobId === job.id
                              ? 'bg-cyan-950/20 border-cyan-500 shadow-[2px_2px_0px_0px_rgba(6,182,212,0.15)]'
                              : 'bg-slate-950 border-slate-900 text-slate-400'
                          }`}
                        >
                          <span className="text-[9px] font-mono text-slate-500 uppercase font-black">{job.hours}</span>
                          <h5 className="text-xs font-black text-slate-100 uppercase mt-1 leading-snug">{job.title}</h5>
                          <span className="text-[10px] text-cyan-400 font-mono mt-2 font-bold">{job.rate}</span>
                        </button>
                      ))}
                    </div>

                    <form onSubmit={handleJobMatchCheck} className="space-y-3 bg-slate-900 p-4 rounded-xl border border-slate-850">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-450 uppercase block font-bold">1. Input Applicant Skill Stack:</label>
                        <textarea
                          required
                          value={userSkills}
                          onChange={(e) => setUserSkills(e.target.value)}
                          placeholder="E.g., PHP, MySQL, CSS Tailwind, WebRTC, React, Node.js..."
                          className="w-full h-16 bg-slate-950 border-2 border-slate-800 rounded p-2 text-xs text-slate-200 outline-none placeholder:text-slate-700 resize-none font-semibold"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={jobMatchLoading}
                        className="w-full py-2 bg-cyan-500 hover:bg-cyan-400 text-black border-2 border-black rounded text-xs font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {jobMatchLoading ? (
                          <>
                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                            <span>Scanning Semantic Requirements...</span>
                          </>
                        ) : (
                          <>
                            <Award className="h-4 w-4" />
                            <span>Analyze Match & Auto-write Pitch</span>
                          </>
                        )}
                      </button>
                    </form>

                    {/* Match Score Display */}
                    {jobMatchScore !== null && (
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-850 animate-fadeIn items-center">
                        <div className="sm:col-span-4 text-center space-y-1">
                          <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Match Score</span>
                          <span className="text-3xl font-black font-mono text-cyan-400">{jobMatchScore}%</span>
                          <span className="text-[9px] bg-green-500/10 border border-green-500/40 text-green-400 px-2 py-0.5 rounded font-bold uppercase block mt-1">Excellent Candidate</span>
                        </div>
                        <div className="sm:col-span-8 space-y-2 text-xs leading-relaxed">
                          <p className="text-slate-350 font-semibold">Match score completed successfully. Slidecraft Copywriter generated a custom pitch proposal tailored for the target agency:</p>
                          <textarea
                            readOnly
                            value={generatedPitch}
                            className="w-full h-24 bg-slate-900 border border-slate-850 rounded p-2 text-[10px] font-mono text-slate-300 outline-none resize-none font-medium"
                          />
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(generatedPitch);
                              setJobApplied(true);
                            }}
                            className="px-3 py-1.5 bg-slate-900 text-cyan-400 hover:text-cyan-300 border border-slate-800 rounded text-[10px] font-bold flex items-center space-x-1.5 cursor-pointer font-mono"
                          >
                            {jobApplied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-cyan-400" />
                                <span>Proposal Copied to Clipboard!</span>
                              </>
                            ) : (
                              <>
                                <Send className="h-3.5 w-3.5" />
                                <span>Copy generated cover letter</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Simulator Footer */}
                <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono border-t border-slate-900 pt-4 mt-4">
                  <span>FRAME RATE STATUS: 60FPS</span>
                  <span>SECURE PROTOCOL LOCAL DEV MODE</span>
                </div>
              </div>

              {/* Right Panel: Simulator Logs & Information */}
              <div className="md:col-span-4 p-6 sm:p-8 flex flex-col justify-between bg-slate-900 min-h-[460px]">
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <span className="p-1.5 bg-violet-950 text-violet-400 rounded-lg border border-violet-900">
                      <Cpu className="h-4 w-4" />
                    </span>
                    <h3 className="text-base font-black font-display text-slate-100 uppercase tracking-tight">System Logger</h3>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                    This interactive sandbox simulates the real production logic, database interactions, and computer vision models crafted by Slidecraft.
                  </p>

                  {/* Simulator specific logs */}
                  {activeSimulation.id === 'ramasitagame' ? (
                    <div className="space-y-2.5">
                      <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Lobby Console Output:</span>
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 h-44 overflow-y-auto scrollbar-none font-mono text-[9px] text-slate-300 space-y-1.5 font-medium">
                        {ramSitaLogs.map((log, index) => (
                          <div key={index} className="flex items-start space-x-1">
                            <span className="text-cyan-500 font-bold">&gt;</span>
                            <span className="leading-normal">{log}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : activeSimulation.id === 'aircanvas' ? (
                    <div className="space-y-3">
                      <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Brush Spec Specifications:</span>
                      <div className="space-y-3 bg-slate-950 p-3 rounded-lg border border-slate-850 text-[10px] font-mono leading-normal font-medium">
                        <div className="flex justify-between text-slate-400">
                          <span>Brush Color:</span>
                          <span className="text-cyan-400 font-bold uppercase">{airCanvasColor}</span>
                        </div>
                        <div className="space-y-1 pt-1.5 border-t border-slate-900">
                          <div className="flex justify-between text-slate-400">
                            <span>Brush Diameter:</span>
                            <span className="text-slate-200">{airCanvasBrushSize}px</span>
                          </div>
                          <input 
                            type="range"
                            min="2"
                            max="20"
                            value={airCanvasBrushSize}
                            onChange={(e) => setAirCanvasBrushSize(parseInt(e.target.value))}
                            className="w-full accent-cyan-500 h-1.5 bg-slate-900 rounded cursor-pointer mt-1"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">SaaS Match Parameters:</span>
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 text-[10px] font-mono space-y-1.5 leading-normal text-slate-400 font-medium">
                        <div className="flex justify-between">
                          <span>Target Role:</span>
                          <span className="text-slate-100 font-bold">Job ID #{selectedJobId}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>API Threshold:</span>
                          <span className="text-slate-150">92% semantic overlap</span>
                        </div>
                        <div className="flex justify-between">
                          <span>License status:</span>
                          <span className="text-cyan-500 font-bold">UNLIMITED ACCESS</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-6 border-t border-slate-850">
                  <button
                    onClick={() => {
                      setActiveSimulation(null);
                      setRamSitaRole(null);
                      setRamSitaWon(null);
                      setUserSkills('');
                      setJobMatchScore(null);
                      setJobApplied(false);
                    }}
                    className="w-full py-3 bg-slate-950 hover:bg-slate-850 text-slate-100 border-2 border-slate-850 rounded-xl text-xs font-black transition-all cursor-pointer text-center"
                  >
                    Exit Simulation Sandbox
                  </button>
                </div>

              </div>

            </div>
          </div>
        </div>
      )}

      {/* Video Overlay Player Modal */}
      {selectedVideo && (() => {
        const isYouTube = selectedVideo.videoUrl?.includes('youtube.com') || selectedVideo.videoUrl?.includes('youtu.be') || selectedVideo.videoUrl?.includes('embed');
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm animate-fadeIn" id="video-player-modal">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl relative">
              <button
                onClick={() => setSelectedVideo(null)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-950/60 hover:bg-slate-950 rounded-lg transition-colors border border-slate-800 z-10"
                id="video-player-close"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="p-4 sm:p-6 space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-cyan-500 uppercase tracking-widest font-black">
                    {selectedVideo.clientName} &bull; {isYouTube ? 'YouTube Clip' : 'Direct Video'}
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-slate-100">{selectedVideo.title}</h3>
                </div>
                <div className="aspect-video w-full rounded-xl overflow-hidden border border-slate-800 bg-black">
                  {selectedVideo.videoUrl && !selectedVideoError ? (
                    isYouTube ? (
                      <iframe
                        src={selectedVideo.videoUrl}
                        title={selectedVideo.title}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    ) : (
                      <video
                        src={selectedVideo.videoUrl}
                        controls
                        autoPlay
                        preload="auto"
                        className="w-full h-full object-contain"
                        onError={() => setSelectedVideoError(true)}
                      />
                    )
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-sm p-6 text-center">
                      <Play className="h-12 w-12 text-slate-600 mb-2 animate-pulse" />
                      <span className="font-bold text-slate-300">Format or Streaming Not Supported</span>
                      <span className="text-[11px] text-slate-500 mt-1 max-w-xs leading-normal">
                        This video stream or codec is unsupported by your current browser engine or sandbox constraints.
                      </span>
                    </div>
                  )}
                </div>
                <p className="text-xs text-slate-400">
                  Notice: Sound design and frame-rate are optimized for modern iOS, Android, and web engines.
                </p>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Photo Lightroom-Style Slideshow Modal */}
      {selectedPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-xl animate-fadeIn" id="photo-slideshow-modal">
          {/* Close Area */}
          <div className="absolute inset-0 cursor-default" onClick={() => setSelectedPhoto(null)}></div>
          
          <div className="relative w-full max-w-5xl flex flex-col items-center justify-center space-y-6 z-10">
            {/* Top Bar with metadata & close */}
            <div className="w-full flex justify-between items-center px-4">
              <div className="text-left">
                <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest font-black block">
                  Studio Photography Series
                </span>
                <span className="text-xs text-slate-400 font-semibold">{selectedPhoto.clientName}</span>
              </div>
              
              <button
                onClick={() => setSelectedPhoto(null)}
                className="p-2.5 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-full transition-colors border border-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Main Stage: Image with Back/Next Arrows */}
            <div className="w-full flex items-center justify-between gap-4">
              {/* Back Arrow */}
              {photoItems.length > 1 && (
                <button
                  onClick={handlePrevPhoto}
                  className="p-4 rounded-full bg-slate-900/80 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800/80 transition-all cursor-pointer shrink-0"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
              )}

              {/* Centered Image display frame */}
              <div className="flex-1 max-h-[60vh] flex items-center justify-center relative rounded-3xl overflow-hidden border border-slate-800 bg-black/40 p-2 shadow-2xl">
                <img
                  src={selectedPhoto.mediaUrl}
                  alt={selectedPhoto.title}
                  className="max-h-[55vh] object-contain rounded-2xl pointer-events-none select-none animate-scaleIn"
                />
              </div>

              {/* Next Arrow */}
              {photoItems.length > 1 && (
                <button
                  onClick={handleNextPhoto}
                  className="p-4 rounded-full bg-slate-900/80 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800/80 transition-all cursor-pointer shrink-0"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              )}
            </div>

            {/* Bottom Caption & description metadata card */}
            <div className="w-full max-w-3xl bg-slate-900/80 border border-slate-800 rounded-2xl p-6 text-center space-y-3 shadow-xl backdrop-blur-md">
              <h3 className="text-xl font-bold font-display text-white">{selectedPhoto.title}</h3>
              <p className="text-slate-350 text-xs leading-relaxed max-w-2xl mx-auto font-semibold">
                {selectedPhoto.description}
              </p>
              <div className="flex flex-wrap gap-1.5 justify-center pt-2">
                {selectedPhoto.tags.map((tag) => (
                  <span key={tag} className="text-[9px] font-mono text-slate-400 bg-slate-950 border border-slate-850 px-2.5 py-0.5 rounded-full font-bold">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Poster Cinematic Fullscreen Detail Modal */}
      {selectedPoster && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-lg animate-fadeIn" id="poster-detail-modal">
          <div className="absolute inset-0 cursor-default" onClick={() => setSelectedPoster(null)}></div>
          
          <div className="bg-slate-900 border-2 border-slate-850 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl relative z-10 grid grid-cols-1 md:grid-cols-12 max-h-[90vh] md:max-h-[80vh]">
            
            {/* Close Button */}
            <button
              onClick={() => setSelectedPoster(null)}
              className="absolute top-4 right-4 p-2.5 text-slate-400 hover:text-white bg-slate-950/80 hover:bg-slate-950 rounded-xl transition-colors border border-slate-800 z-10"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left Column: Portrait Poster Image Showcase */}
            <div className="md:col-span-6 bg-black flex items-center justify-center p-4 h-[40vh] md:h-full relative border-b md:border-b-0 md:border-r border-slate-800">
              <img
                src={selectedPoster.mediaUrl}
                alt={selectedPoster.title}
                className="max-h-full object-contain shadow-2xl rounded-lg pointer-events-none"
              />
            </div>

            {/* Right Column: Information & Details caption */}
            <div className="md:col-span-6 p-6 sm:p-10 flex flex-col justify-between overflow-y-auto bg-slate-900/40">
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono text-violet-400 uppercase tracking-widest font-black block">
                    {selectedPoster.clientName} &bull; Creative Print
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-white font-display leading-tight">
                    {selectedPoster.title}
                  </h3>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-850/60">
                  <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Creative Brief / Caption</span>
                  <p className="text-slate-350 text-xs leading-relaxed font-semibold">
                    {selectedPoster.description}
                  </p>
                </div>
              </div>

              <div className="space-y-6 pt-6 border-t border-slate-850/60 mt-6 md:mt-0">
                <div className="flex flex-wrap gap-1.5">
                  {selectedPoster.tags.map((tag) => (
                    <span key={tag} className="text-[9px] font-mono text-slate-400 bg-slate-950 border border-slate-800 px-2.5 py-0.5 rounded-full font-bold">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between text-[9px] font-mono text-slate-500">
                  <span>FORMAT: TALL VERTICAL RENDER</span>
                  <span>SLIDECRAFT CREATIVE STUDIO &copy; 2026</span>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}
    </section>
  );
}
