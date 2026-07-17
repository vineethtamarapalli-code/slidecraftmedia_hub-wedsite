import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, X, ChevronLeft, ChevronRight, Eye, Film, Camera, 
  Sparkles, Layers, Image as ImageIcon, ExternalLink, Volume2, VolumeX, Check,
  Plus, MessageSquare, Send, Trophy, Landmark, Award
} from 'lucide-react';
import { PortfolioItem } from '../types';
import { PORTFOLIO } from '../data';

export default function GalleryHighlights() {
  const [filter, setFilter] = useState<'all' | 'video' | 'photo' | 'event' | 'champion'>('all');
  const [selectedVideo, setSelectedVideo] = useState<PortfolioItem | null>(null);
  const [selectedVideoError, setSelectedVideoError] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<PortfolioItem | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [activeVideoError, setActiveVideoError] = useState(false);

  // Dynamic portfolio loaded from localStorage (synced with Admin Panel)
  const [portfolioList, setPortfolioList] = useState<PortfolioItem[]>(() => {
    const saved = localStorage.getItem('slidecraft_portfolio');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as PortfolioItem[];
        if (!parsed.some(item => item.id === 'hackathon-winner-2026')) {
          const seedItem = PORTFOLIO.find(p => p.id === 'hackathon-winner-2026');
          if (seedItem) {
            const merged = [seedItem, ...parsed];
            localStorage.setItem('slidecraft_portfolio', JSON.stringify(merged));
            return merged;
          }
        }
        return parsed;
      } catch (e) {
        return PORTFOLIO;
      }
    }
    return PORTFOLIO;
  });

  useEffect(() => {
    const handleUpdate = () => {
      const saved = localStorage.getItem('slidecraft_portfolio');
      if (saved) {
        try {
          setPortfolioList(JSON.parse(saved));
        } catch (e) {
          console.error("Failed to parse updated portfolio list");
        }
      }
    };
    window.addEventListener('slidecraft_portfolio_updated', handleUpdate);
    return () => window.removeEventListener('slidecraft_portfolio_updated', handleUpdate);
  }, []);

  // Filter only the media-specific visual deliverables
  const mediaItems = portfolioList.filter(item => 
    ['photo', 'video', 'event', 'champion'].includes(item.category)
  );

  // Apply sub-filters
  const filteredItems = mediaItems.filter(item => {
    if (filter === 'all') return true;
    return item.category === filter;
  });

  // Photo Slideshow navigation cycling
  const photoItems = mediaItems.filter(item => item.category === 'photo');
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

  // Active item selected for the Showcase theater box
  const [activeItem, setActiveItem] = useState<PortfolioItem>(() => {
    return mediaItems.find(item => item.id === 'hackathon-winner-2026') || filteredItems[0] || mediaItems[0] || portfolioList[0];
  });

  // Re-sync active item if filter changes
  useEffect(() => {
    if (filteredItems.length > 0) {
      const isStillInList = filteredItems.some(item => item.id === activeItem?.id);
      if (!isStillInList) {
        setActiveItem(filteredItems[0]);
      }
    }
  }, [filter, portfolioList]);

  useEffect(() => {
    setActiveVideoError(false);
  }, [activeItem]);

  useEffect(() => {
    setSelectedVideoError(false);
  }, [selectedVideo]);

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
    const speed = 16; // slow pixel rate per second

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

  // Safe extraction of collage items
  const item1 = mediaItems.find(item => item.id === 'manual-loop-clip') || mediaItems[0];
  const item2 = mediaItems.find(item => item.id === 'cinematic-studio-shoot') || mediaItems[1] || mediaItems[0];
  const item3 = mediaItems.find(item => item.category === 'champion') || mediaItems.find(item => item.id === 'hackathon-winner-2026') || mediaItems[2] || mediaItems[0];
  const item4 = mediaItems.find(item => item.id === 'brand-anthem-video') || mediaItems[3] || mediaItems[0];
  const item5 = mediaItems.find(item => item.id === 'ramasitagame') || mediaItems[4] || mediaItems[1] || mediaItems[0];

  // Scrolling target for "SHOW MORE ▸" button
  const filtersRef = useRef<HTMLDivElement>(null);
  const scrollToFilters = () => {
    filtersRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Comments state
  const [activeSidebarTab, setActiveSidebarTab] = useState<'details' | 'comments'>('details');
  const [commentsList, setCommentsList] = useState<{ id: string; author: string; affiliation?: string; text: string; timestamp: string }[]>([]);
  const [newCommentName, setNewCommentName] = useState('');
  const [newCommentAffiliation, setNewCommentAffiliation] = useState('');
  const [newCommentText, setNewCommentText] = useState('');

  // Load comments dynamically for activeItem
  useEffect(() => {
    if (!activeItem) return;
    const key = `gallery_comments_${activeItem.id}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        setCommentsList(JSON.parse(saved));
      } catch (e) {
        setCommentsList([]);
      }
    } else {
      // Seed default comments if any exist for this ID
      const defaultComments: Record<string, typeof commentsList> = {
        'hackathon-winner-2026': [
          { id: '1', author: 'Rohan Sharma', affiliation: 'GMRIT Student', text: 'Outstanding smart campus presentation! Love the interactive routes and live telemetry widgets.', timestamp: '2 hours ago' },
          { id: '2', author: 'Ananya Roy', affiliation: 'Hackathon Judge', text: 'GMRIT represented incredibly well! A deserving 1st Place champion trophy.', timestamp: '1 day ago' },
          { id: '3', author: 'Prof. J. Prasad', affiliation: 'JNTU CSE', text: 'Highly sophisticated UI and great video editing in the live preview.', timestamp: '2 days ago' }
        ],
        'ramasitagame': [
          { id: '1', author: 'Karan Malhotra', affiliation: 'Game Dev Enthusiast', text: 'This is such an engaging game! Combining historical cultural stories with multiplayer JSON rooms is genius.', timestamp: '3 days ago' },
          { id: '2', author: 'Siddharth Rao', affiliation: 'Beta Tester', text: 'Tailwind styling is super fluid. Extremely fun to play with friends!', timestamp: '4 days ago' }
        ],
        'brand-anthem-video': [
          { id: '1', author: 'Sarah Jenkins', affiliation: 'FinFlow Marketing', text: 'This cinematic is breathtaking! Slidecraft is absolute world-class.', timestamp: '1 week ago' }
        ],
        'manual-loop-clip': [
          { id: '1', author: 'Liam S.', affiliation: 'Creative Coder', text: 'Hypnotic particle system. The physical equations look pristine.', timestamp: '5 days ago' }
        ]
      };
      const seeded = defaultComments[activeItem.id] || [];
      setCommentsList(seeded);
      localStorage.setItem(key, JSON.stringify(seeded));
    }
  }, [activeItem]);

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem || !newCommentName.trim() || !newCommentText.trim()) return;

    const newComment = {
      id: `comment-${Date.now()}`,
      author: newCommentName.trim(),
      affiliation: newCommentAffiliation.trim() || undefined,
      text: newCommentText.trim(),
      timestamp: 'Just now'
    };

    const updated = [...commentsList, newComment];
    setCommentsList(updated);
    localStorage.setItem(`gallery_comments_${activeItem.id}`, JSON.stringify(updated));

    // Reset comment input fields
    setNewCommentName('');
    setNewCommentAffiliation('');
    setNewCommentText('');
  };

  // Quick Upload Form Modal State
  const [showQuickUpload, setShowQuickUpload] = useState(false);
  const [quickItem, setQuickItem] = useState({
    title: '',
    category: 'champion' as any,
    mediaUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1200&auto=format&fit=crop',
    description: '',
    clientName: '',
    tags: '',
    videoUrl: '',
    collegeLogoUrl: '',
    collegeName: '',
    championName: '',
    championComments: '',
    projectUrl: ''
  });

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `quick-c-${Date.now()}`;
    const category = quickItem.category;
    const isVideo = category === 'video' || (category === 'champion' && !!quickItem.videoUrl) || !!quickItem.videoUrl;

    const completeItem: PortfolioItem = {
      id,
      title: quickItem.title || 'Untitled Highlight',
      category: category,
      mediaType: isVideo ? 'video' : 'image',
      mediaUrl: quickItem.mediaUrl || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=600&auto=format&fit=crop',
      description: quickItem.description || '',
      clientName: quickItem.clientName || 'SlideCraft Studio',
      tags: quickItem.tags ? quickItem.tags.split(',').map(t => t.trim()).filter(Boolean) : ['highlight'],
      projectUrl: quickItem.projectUrl || '',
      videoUrl: quickItem.videoUrl || '',
      collegeLogoUrl: quickItem.collegeLogoUrl || '',
      collegeName: quickItem.collegeName || '',
      championName: quickItem.championName || '',
      championComments: quickItem.championComments || '',
      isChampion: category === 'champion'
    };

    const updated = [completeItem, ...portfolioList];
    setPortfolioList(updated);
    localStorage.setItem('slidecraft_portfolio', JSON.stringify(updated));

    // Dispatch event so that Admin Panel syncs
    window.dispatchEvent(new Event('slidecraft_portfolio_updated'));

    // Reset and close
    setShowQuickUpload(false);
    setActiveItem(completeItem);
    setQuickItem({
      title: '',
      category: 'champion',
      mediaUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1200&auto=format&fit=crop',
      description: '',
      clientName: '',
      tags: '',
      videoUrl: '',
      collegeLogoUrl: '',
      collegeName: '',
      championName: '',
      championComments: '',
      projectUrl: ''
    });
  };

  return (
    <section id="gallery" className="py-24 sm:py-32 bg-[#070b13] border-t border-b border-slate-900 relative">
      {/* Background Ambience */}
      <div className="absolute top-1/4 left-10 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header with Memories, Highlights & Gallery */}
        <div className="text-center space-y-3 max-w-3xl mx-auto mb-16" id="gallery-main-header">
          <span className="px-4 py-1.5 bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-black text-xs rounded-full inline-block uppercase tracking-widest">
            Memories & Highlights
          </span>
          <h2 className="text-3xl sm:text-5xl font-light font-display tracking-tight text-[#f0950b] leading-tight pt-2 uppercase">
            Memories, Highlights <span className="italic font-medium text-slate-100 font-serif font-semibold">&</span> Gallery
          </h2>
          <p className="text-white text-sm sm:text-base font-medium max-w-2xl mx-auto pt-1">
            Experience our proudest milestones, celebration reels, and community archives.
          </p>
        </div>
        
        {/* ================= ROYAL MERIDIAN HOLIDAY TEMPLATE COLLAGE ================= */}
        {item1 && (
          <div className="relative mb-24 max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 relative items-stretch">
              
              {/* Item 1 - Left Column, Top Row */}
              <div 
                className="md:col-span-4 h-64 md:h-[320px] relative rounded-3xl overflow-hidden border border-slate-800 shadow-xl group cursor-pointer"
                onClick={() => { setActiveItem(item1); }}
              >
                <img 
                  src={item1.mediaUrl} 
                  alt={item1.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity"></div>
                <div className="absolute bottom-5 left-5 right-5 text-left">
                  <span className="text-[8px] font-mono font-black uppercase text-cyan-400 bg-cyan-950/85 px-2 py-0.5 rounded-full border border-cyan-800/40">
                    {item1.category === 'video' ? 'VIDEO' : item1.category === 'champion' ? '🏆 CHAMPION' : 'SNAP'}
                  </span>
                  <h4 className="text-xs sm:text-sm font-black text-slate-100 uppercase tracking-tight mt-1.5 truncate">
                    {item1.title}
                  </h4>
                  <p className="text-[9px] text-slate-450 truncate font-medium">{item1.clientName}</p>
                </div>
              </div>

              {/* Item 2 - Center Column, Top Row */}
              <div 
                className="md:col-span-5 h-64 md:h-[260px] relative rounded-3xl overflow-hidden border border-slate-800 shadow-xl group cursor-pointer"
                onClick={() => { setActiveItem(item2); }}
              >
                <img 
                  src={item2.mediaUrl} 
                  alt={item2.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity"></div>
                <div className="absolute bottom-5 left-5 right-5 text-left">
                  <span className="text-[8px] font-mono font-black uppercase text-cyan-400 bg-cyan-950/85 px-2 py-0.5 rounded-full border border-cyan-800/40">
                    {item2.category === 'video' ? 'VIDEO' : item2.category === 'champion' ? '🏆 CHAMPION' : 'SNAP'}
                  </span>
                  <h4 className="text-xs sm:text-sm font-black text-slate-100 uppercase tracking-tight mt-1.5 truncate">
                    {item2.title}
                  </h4>
                  <p className="text-[9px] text-slate-450 truncate font-medium">{item2.clientName}</p>
                </div>
              </div>

              {/* Item 3 - Right Column, Tall Portrait Span */}
              <div 
                className="md:col-span-3 md:row-span-2 h-80 md:h-[580px] relative rounded-3xl overflow-hidden border border-slate-800 shadow-xl group cursor-pointer"
                onClick={() => { setActiveItem(item3); }}
              >
                <img 
                  src={item3.mediaUrl} 
                  alt={item3.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent opacity-90 group-hover:opacity-95 transition-opacity"></div>
                
                {item3.category === 'champion' && (
                  <div className="absolute top-4 right-4 bg-amber-500 text-slate-950 text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1 shadow-lg animate-bounce z-10">
                    <Trophy className="h-3 w-3" /> Winner
                  </div>
                )}
                
                <div className="absolute bottom-5 left-5 right-5 text-left space-y-1">
                  <span className="text-[8px] font-mono font-black uppercase text-amber-400 bg-amber-950/85 px-2 py-0.5 rounded-full border border-amber-800/40 inline-block">
                    {item3.category === 'champion' ? '🏆 CHAMPION ANNOUNCEMENT' : 'HIGHLIGHT'}
                  </span>
                  <h4 className="text-sm font-black text-slate-100 uppercase tracking-tight leading-tight">
                    {item3.title}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-semibold">{item3.clientName}</p>
                  <p className="text-[10px] text-slate-500 leading-snug line-clamp-3 pt-1">
                    {item3.description}
                  </p>
                </div>
              </div>

              {/* Item 4 - Left Column, Bottom row (Offset) */}
              <div 
                className="md:col-span-4 h-64 md:h-[235px] relative rounded-3xl overflow-hidden border border-slate-800 shadow-xl group cursor-pointer -mt-4 md:-mt-14"
                onClick={() => { setActiveItem(item4); }}
              >
                <img 
                  src={item4.mediaUrl} 
                  alt={item4.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity"></div>
                <div className="absolute bottom-5 left-5 right-5 text-left">
                  <span className="text-[8px] font-mono font-black uppercase text-cyan-400 bg-cyan-950/85 px-2 py-0.5 rounded-full border border-cyan-800/40">
                    {item4.category === 'video' ? 'VIDEO' : item4.category === 'champion' ? '🏆 CHAMPION' : 'SNAP'}
                  </span>
                  <h4 className="text-xs sm:text-sm font-black text-slate-100 uppercase tracking-tight mt-1.5 truncate">
                    {item4.title}
                  </h4>
                  <p className="text-[9px] text-slate-450 truncate font-medium">{item4.clientName}</p>
                </div>
              </div>

              {/* Center-Bottom Typography / Action Block */}
              <div className="md:col-span-5 flex flex-col justify-center items-center text-center p-6 bg-slate-950/40 border border-slate-850 rounded-3xl -mt-4 md:-mt-20 h-[240px] relative overflow-hidden group">
                <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-amber-500/20 to-transparent"></div>
                <span className="text-[9px] font-mono tracking-[0.25em] text-amber-500 font-black uppercase">
                  MEMORIES & HIGHLIGHTS
                </span>
                <h1 className="text-3xl md:text-4xl font-light font-display tracking-tight text-white mt-1.5 mb-1">
                  GALLERY
                </h1>
                <p className="text-slate-450 text-[10px] font-bold max-w-xs mt-1 leading-relaxed">
                  Behold SlideCraft's high-octane cinematic updates & college champion announcements.
                </p>
                
                <button 
                  onClick={scrollToFilters}
                  className="mt-4 px-5 py-2 bg-gradient-to-r from-[#c25934] to-[#ea580c] hover:from-[#d66239] hover:to-[#f97316] text-white rounded-full text-[9px] font-black uppercase tracking-widest shadow-lg flex items-center gap-1.5 transition-all cursor-pointer transform hover:scale-105 active:scale-95"
                >
                  <span>SHOW MORE</span>
                  <span className="text-xs">▸</span>
                </button>

                {/* Pulsing Quick Upload Trigger in Collage block */}
                <button
                  onClick={() => setShowQuickUpload(true)}
                  className="absolute -bottom-3 -right-3 sm:-bottom-4 sm:-right-4 w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 rounded-full shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:shadow-[0_0_30px_rgba(245,158,11,0.6)] flex items-center justify-center transition-all duration-300 transform hover:scale-110 active:scale-95 group z-30 cursor-pointer"
                  title="Quick-Upload Champion or Highlight"
                >
                  <Plus className="h-6 w-6 stroke-[3px] group-hover:rotate-90 transition-transform duration-300" />
                </button>
              </div>

              {/* Item 5 - Left Column, Small screen layout support only */}
              {item5 && (
                <div 
                  className="h-64 relative rounded-3xl overflow-hidden border border-slate-800 shadow-xl group cursor-pointer md:hidden"
                  onClick={() => { setActiveItem(item5); }}
                >
                  <img src={item5.mediaUrl} alt={item5.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-slate-950/60"></div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* Dynamic Media Filter Area */}
        <div ref={filtersRef} className="flex flex-col md:flex-row md:items-end md:justify-between mb-12 pt-8 border-t border-slate-900 scroll-mt-24">
          <div className="text-left space-y-2">
            <span className="text-[10px] font-mono text-amber-500 font-bold uppercase tracking-widest block">
              FILTER MEDIA REELS
            </span>
            <h3 className="text-xl sm:text-2xl font-black font-display text-white uppercase tracking-tight">
              Interactive Media Library
            </h3>
          </div>

          {/* Categories Sub-Filters */}
          <div className="flex flex-wrap items-center gap-2 mt-4 md:mt-0" id="gallery-filters">
            {[
              { id: 'all', label: 'All Media', icon: Layers },
              { id: 'champion', label: '🏆 Champions', icon: Trophy },
              { id: 'event', label: 'Hackathons', icon: Sparkles },
              { id: 'video', label: 'Videos', icon: Film },
              { id: 'photo', label: 'Photography', icon: Camera }
            ].map((cat) => {
              const isActive = filter === cat.id;
              const IconComp = cat.icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => setFilter(cat.id as any)}
                  className={`relative px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center space-x-2 z-10 ${
                    isActive
                      ? 'text-white font-extrabold font-black'
                      : 'bg-slate-950 text-slate-400 border border-slate-850 hover:text-amber-500 hover:bg-slate-950/80'
                  }`}
                  id={`gallery-filter-btn-${cat.id}`}
                >
                  {isActive && (
                    <motion.span 
                      layoutId="activeGalleryTab"
                      className="absolute inset-0 bg-amber-500 rounded-full -z-10 shadow-lg"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <IconComp className="h-3.5 w-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty state when no highlights exist */}
        {filteredItems.length === 0 && (
          <div className="text-center py-20 bg-slate-950 rounded-3xl border border-slate-900 space-y-4">
            <Sparkles className="h-10 w-10 text-slate-600 mx-auto animate-pulse" />
            <p className="text-sm font-mono text-slate-400">No matching assets found in this category.</p>
            <p className="text-xs text-slate-500">Click the "+" button to upload a new champion/highlight!</p>
          </div>
        )}

        {/* Cinematics & Media Live Preview Theater Box with Comments Section */}
        {false && activeItem && (
          <div className="mb-12 bg-slate-950/90 border border-slate-850 rounded-3xl overflow-hidden shadow-2xl relative animate-fadeIn" id="gallery-preview-theater">
            {/* Stage Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 animate-fadeIn">
              
              {/* Left Stage Column: Media Viewport */}
              <div className="lg:col-span-7 bg-black aspect-video w-full flex items-center justify-center lg:border-r border-slate-850 relative">
                {activeItem.category === 'video' && activeItem.videoUrl ? (
                  activeItem.videoUrl.includes('youtube.com') || activeItem.videoUrl.includes('youtu.be') || activeItem.videoUrl.includes('embed') ? (
                    /* YouTube Embed Player */
                    <iframe
                      src={activeItem.videoUrl}
                      title={activeItem.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  ) : !activeVideoError ? (
                    /* Direct MP4 HTML5 Video Player with sound toggle */
                    <div className="w-full h-full relative">
                      <video
                        src={activeItem.videoUrl}
                        key={activeItem.videoUrl}
                        loop
                        muted={isMuted}
                        playsInline
                        autoPlay
                        preload="auto"
                        className="w-full h-full object-cover"
                        onError={() => setActiveVideoError(true)}
                      />
                      <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[9px] text-white font-mono flex items-center gap-1">
                        {isMuted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3 text-amber-500" />}
                        <span>{isMuted ? "Muted" : "Audio On"}</span>
                      </div>
                    </div>
                  ) : (
                    /* Format not supported fallback */
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-450 text-sm p-8 text-center bg-slate-950">
                      <Film className="h-12 w-12 text-slate-700 mb-2 animate-pulse" />
                      <span className="font-bold text-slate-300">Video Format Not Supported</span>
                      <span className="text-[11px] text-slate-500 mt-1 max-w-sm leading-normal">
                        This direct MP4 source is not supported by your browser engine. Try checking your administrative direct links or network status.
                      </span>
                    </div>
                  )
                ) : (
                  /* Photographic Highlight preview */
                  <div className="w-full h-full relative overflow-hidden flex items-center justify-center bg-slate-950">
                    <img
                      src={activeItem.mediaUrl}
                      alt={activeItem.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent pointer-events-none" />
                  </div>
                )}
              </div>

              {/* Right Stage Column: Combined Description & COMMENTS SIDEBAR */}
              <div className="lg:col-span-5 flex flex-col h-full bg-slate-900/20 text-left justify-between border-t lg:border-t-0 border-slate-850">
                
                {/* Tabs selection triggers */}
                <div className="flex border-b border-slate-850 bg-slate-950/65">
                  <button
                    onClick={() => setActiveSidebarTab('details')}
                    className={`flex-1 py-3 text-center text-xs font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                      activeSidebarTab === 'details'
                        ? 'text-amber-500 border-amber-500 font-extrabold'
                        : 'text-slate-500 border-transparent hover:text-slate-300'
                    }`}
                  >
                    Details
                  </button>
                  <button
                    onClick={() => setActiveSidebarTab('comments')}
                    className={`flex-1 py-3 text-center text-xs font-bold uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 cursor-pointer ${
                      activeSidebarTab === 'comments'
                        ? 'text-amber-500 border-amber-500 font-extrabold'
                        : 'text-slate-500 border-transparent hover:text-slate-300'
                    }`}
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>Comments ({commentsList.length})</span>
                  </button>
                </div>

                {/* Tab content viewport */}
                <div className="p-6 flex-1 overflow-y-auto max-h-[340px] space-y-4">
                  {activeSidebarTab === 'details' ? (
                    <div className="space-y-4">
                      
                      <div className="flex items-center space-x-2">
                        <span className="p-1.5 bg-amber-500/10 text-amber-500 rounded-lg border border-amber-500/20">
                          {activeItem.category === 'video' ? <Film className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
                        </span>
                        <h3 className="text-xs font-black font-display text-slate-350 uppercase tracking-tight">
                          {activeItem.category === 'champion' ? '🏆 College Champion' : activeItem.category === 'video' ? "Cinematic Asset" : "Media Snapshot"}
                        </h3>
                      </div>

                      <h4 className="text-base sm:text-lg font-black font-display text-white leading-tight uppercase tracking-tight">
                        {activeItem.title}
                      </h4>

                      <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                        {activeItem.description}
                      </p>

                      {/* Prestigious Champion Metadata Panel (If category is champion) */}
                      {(activeItem.category === 'champion' || activeItem.isChampion) && (
                        <div className="bg-gradient-to-br from-amber-950/40 via-yellow-950/15 to-slate-950/80 border border-amber-500/25 rounded-2xl p-4 space-y-3.5 shadow-xl shadow-amber-500/5 relative overflow-hidden group">
                          <div className="absolute top-0 right-0 p-2 opacity-5">
                            <Trophy className="h-16 w-16 text-amber-500" />
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <Trophy className="h-3.5 w-3.5 text-amber-500" />
                            <span className="text-[9px] font-mono font-black text-amber-400 uppercase tracking-widest">
                              OFFICIAL COLLEGE CHAMPION
                            </span>
                          </div>
                          
                          <div className="flex items-center space-x-3.5">
                            <div className="w-12 h-12 rounded-full border border-amber-500/40 p-0.5 bg-slate-950 overflow-hidden shadow-md shrink-0 flex items-center justify-center">
                              {activeItem.collegeLogoUrl ? (
                                <img 
                                  src={activeItem.collegeLogoUrl} 
                                  alt={activeItem.collegeName || 'Logo'} 
                                  className="w-full h-full object-contain rounded-full bg-white p-0.5"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <Landmark className="h-6 w-6 text-amber-500" />
                              )}
                            </div>
                            <div>
                              <h4 className="text-xs font-black text-white uppercase tracking-tight">
                                {activeItem.championName || 'Trophy Champion'}
                              </h4>
                              <p className="text-[10px] text-amber-400/90 font-mono font-bold uppercase">
                                {activeItem.collegeName || activeItem.clientName}
                              </p>
                            </div>
                          </div>

                          {activeItem.championComments && (
                            <div className="bg-slate-950/60 p-3 rounded-lg border border-amber-500/10">
                              <span className="text-[8px] font-mono text-slate-500 uppercase font-black block mb-1">Champion Remarks:</span>
                              <p className="text-[10px] text-slate-300 italic font-medium leading-relaxed">
                                "{activeItem.championComments}"
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono border-t border-slate-850/60 pt-3">
                        <span>CLIENT: {activeItem.clientName}</span>
                        <span>2026</span>
                      </div>

                      <div className="flex flex-wrap gap-1 pt-1.5">
                        {activeItem.tags.map((tag) => (
                          <span key={tag} className="text-[8px] font-mono text-slate-450 bg-slate-950 border border-slate-850 px-2.5 py-0.5 rounded font-bold">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    /* Comments Feed Tab content */
                    <div className="space-y-4">
                      <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
                        {commentsList.map((comm) => (
                          <div key={comm.id} className="bg-slate-950/40 border border-slate-850 p-3 rounded-xl space-y-1">
                            <div className="flex justify-between items-center text-[9px] font-mono">
                              <span className="font-extrabold text-slate-200">{comm.author}</span>
                              <span className="text-slate-500">{comm.timestamp}</span>
                            </div>
                            {comm.affiliation && (
                              <div className="text-[8px] font-mono text-amber-500 font-bold uppercase">
                                {comm.affiliation}
                              </div>
                            )}
                            <p className="text-[10px] text-slate-300 font-semibold leading-relaxed mt-1">
                              {comm.text}
                            </p>
                          </div>
                        ))}
                        {commentsList.length === 0 && (
                          <div className="text-center py-6 text-slate-500 text-[10px] uppercase font-mono tracking-wider">
                            No comments yet. Be the first to comment!
                          </div>
                        )}
                      </div>

                      {/* Comment Input form */}
                      <form onSubmit={handleAddComment} className="space-y-2 border-t border-slate-850 pt-3">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            required
                            placeholder="Your Name"
                            value={newCommentName}
                            onChange={(e) => setNewCommentName(e.target.value)}
                            className="bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 text-[10px] text-white outline-none focus:border-amber-500 font-bold"
                          />
                          <input
                            type="text"
                            placeholder="College/Company"
                            value={newCommentAffiliation}
                            onChange={(e) => setNewCommentAffiliation(e.target.value)}
                            className="bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 text-[10px] text-white outline-none focus:border-amber-500 font-bold"
                          />
                        </div>
                        <div className="relative">
                          <textarea
                            required
                            rows={1}
                            placeholder="Type comment..."
                            value={newCommentText}
                            onChange={(e) => setNewCommentText(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 rounded pl-3 pr-9 py-1.5 text-[10px] text-white outline-none focus:border-amber-500 font-semibold resize-none"
                          />
                          <button
                            type="submit"
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-amber-500 hover:text-amber-400 transition-colors cursor-pointer"
                          >
                            <Send className="h-3 w-3" />
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>

                {/* Theater Actions Footer */}
                <div className="p-6 bg-slate-950/50 border-t border-slate-850 flex gap-2">
                  {/* Audio toggle button (Direct MP4 videos only) */}
                  {activeItem.category === 'video' && activeItem.videoUrl && !(activeItem.videoUrl.includes('youtube.com') || activeItem.videoUrl.includes('youtu.be') || activeItem.videoUrl.includes('embed')) && (
                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className="px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900 flex-1 flex justify-center items-center gap-1.5 text-xs font-bold transition-all cursor-pointer"
                      title="Toggle Sound"
                    >
                      {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-amber-500" />}
                      <span>{isMuted ? "Unmute" : "Mute"}</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      if (activeItem.category === 'video') {
                        setSelectedVideo(activeItem);
                      } else {
                        setSelectedPhoto(activeItem);
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase flex-1 flex justify-center items-center gap-1.5 transition-all shadow-md cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Fullscreen</span>
                  </button>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* ================= DYNAMIC MEDIA VIEWPORT: SIMPLE COMPACT RESPONSIVE GRID LAYOUT ================= */}
      </div>

      {/* Simple, compact, and intuitive auto-scrolling horizontal layout with glassmorphism (extends full-width to the edges) */}
      <div className="relative w-full overflow-hidden flex flex-col py-6 my-6 bg-slate-900/10 border-y border-slate-800/10" id="gallery-marquee-container">
        {/* Custom heavy fade masks for seamless display margins */}
        <div className="absolute left-0 top-0 bottom-0 w-8 sm:w-20 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent z-20 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-8 sm:w-20 bg-gradient-to-l from-slate-950 via-slate-950/80 to-transparent z-20 pointer-events-none" />
        
        <div className="flex w-max animate-marquee-ltr gap-4 sm:gap-6 items-stretch py-2">
          {/* Render 3 repetitions to achieve an ultra-smooth continuous loop */}
          {[...filteredItems, ...filteredItems, ...filteredItems].map((item, idx) => {
            const uniqueKey = `${item.id}-marquee-${idx}`;
            const isChamp = item.category === 'champion' || !!item.isChampion;
            return (
              <motion.div
                key={uniqueKey}
                whileHover={{ scale: 1.01, y: -2 }}
                onClick={() => {
                  if (item.category === 'video') {
                    setSelectedVideo(item);
                  } else {
                    setSelectedPhoto(item);
                  }
                }}
                className="w-[280px] sm:w-[340px] h-[340px] sm:h-[400px] flex-shrink-0 relative overflow-hidden rounded-3xl border border-slate-850 bg-slate-950 flex flex-col justify-end group cursor-pointer shadow-xl transition-all duration-300 hover:border-amber-500/50"
                id={`gallery-item-card-${item.id}-${idx}`}
              >
                {/* Photo background */}
                <img
                  src={item.mediaUrl}
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-108 pointer-events-none z-0"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
                {/* Overlay Gradient for contrast */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/30 to-black/90 z-1" />

                {/* Badge */}
                <div className="absolute top-3 left-3 z-10 flex items-center gap-1">
                  <span className={`text-[8px] font-black tracking-wider font-mono uppercase px-2.5 py-1 rounded-full shadow-lg ${
                    isChamp ? 'bg-amber-500 text-slate-950' : 'bg-slate-900/90 text-slate-300 border border-slate-800'
                  }`}>
                    {isChamp ? '🏆 CHAMPION' : item.category === "video" ? "Video" : item.category === "event" ? "Event" : "Photo"}
                  </span>
                </div>

                {/* Glassmorphism panel for title and caption - reduced white shadow and glare */}
                <div className="relative z-10 m-3 sm:m-4 p-3.5 sm:p-4 rounded-2xl border border-white/[0.04] bg-slate-950/65 backdrop-blur-md text-white space-y-2 select-none group-hover:border-amber-500/30 transition-all duration-300 shadow-none">
                  <div className="flex items-center justify-between text-[8px] text-white/60 font-mono font-bold">
                    <span>{item.clientName}</span>
                    <span>PROJECT ID: {item.id.toUpperCase()}</span>
                  </div>
                  
                  <h3 className="text-xs sm:text-sm font-black text-white group-hover:text-amber-500 transition-colors leading-snug">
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
                        <span key={tag} className="text-[7px] font-mono font-extrabold text-amber-450 bg-black/40 px-2 py-0.5 rounded-full border border-white/5">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5">
                      {item.projectUrl ? (
                        <a
                          href={item.projectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-[9px] font-black uppercase rounded-xl transition-all duration-300 shadow-md transform hover:scale-105"
                        >
                          <ExternalLink className="h-2.5 w-2.5" />
                          <span>Open</span>
                        </a>
                      ) : (
                        <a
                          href={item.mediaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-[9px] font-black uppercase rounded-xl transition-all duration-300 shadow-md transform hover:scale-105"
                        >
                          <ExternalLink className="h-2.5 w-2.5" />
                          <span>Open File</span>
                        </a>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.category === 'video') {
                            setSelectedVideo(item);
                          } else {
                            setSelectedPhoto(item);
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

      {/* ================= LIGHTBOX / FULLSCREEN MODALS ================= */}
      <AnimatePresence>
        {/* Video Overlay Player Modal */}
        {selectedVideo && (() => {
          const isYouTube = selectedVideo.videoUrl?.includes('youtube.com') || selectedVideo.videoUrl?.includes('youtu.be') || selectedVideo.videoUrl?.includes('embed');
          return (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-sm"
              id="gallery-video-modal"
            >
              <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl relative">
                <button
                  onClick={() => setSelectedVideo(null)}
                  className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-950/60 hover:bg-slate-950 rounded-lg transition-colors border border-slate-800 z-10 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="p-4 sm:p-6 space-y-4 text-left">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest font-black">
                      {selectedVideo.clientName} &bull; {isYouTube ? 'YouTube Clip' : 'Reel Preview'}
                    </span>
                    <h3 className="text-lg sm:text-xl font-black text-slate-100 uppercase tracking-tight">{selectedVideo.title}</h3>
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
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-450 text-sm p-6 text-center">
                        <Play className="h-12 w-12 text-slate-600 mb-2 animate-pulse" />
                        <span className="font-bold text-slate-300">Format or Streaming Not Supported</span>
                        <span className="text-[11px] text-slate-500 mt-1 max-w-xs leading-normal">
                          This video stream or codec is unsupported by your current browser engine or sandbox constraints.
                        </span>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                    {selectedVideo.description}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })()}

        {/* Photo Lightroom-Style Modal */}
        {selectedPhoto && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-xl"
            id="gallery-photo-modal"
          >
            {/* Close Area */}
            <div className="absolute inset-0 cursor-default" onClick={() => setSelectedPhoto(null)}></div>
            
            <div className="relative w-full max-w-5xl flex flex-col items-center justify-center space-y-6 z-10">
              {/* Top Bar with metadata & close */}
              <div className="w-full flex justify-between items-center px-4">
                <div className="text-left">
                  <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest font-black block animate-fadeIn">
                    Photography Showcase
                  </span>
                  <span className="text-xs text-slate-400 font-bold">{selectedPhoto.clientName}</span>
                </div>
                
                <button
                  onClick={() => setSelectedPhoto(null)}
                  className="p-2 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-full transition-colors border border-slate-800 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Main Stage: Image with Back/Next Arrows */}
              <div className="w-full flex items-center justify-between gap-2 sm:gap-4">
                {/* Back Arrow */}
                {photoItems.length > 1 && (
                  <button
                    onClick={handlePrevPhoto}
                    className="p-3 sm:p-4 rounded-full bg-slate-900/90 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800/80 transition-all cursor-pointer shrink-0"
                  >
                    <ChevronLeft className="h-5 sm:h-6 w-5 sm:w-6" />
                  </button>
                )}

                {/* Centered Image display frame */}
                <div className="flex-1 max-h-[60vh] flex items-center justify-center relative rounded-2xl overflow-hidden border border-slate-800 bg-black/40 p-2 shadow-2xl">
                  <img
                    src={selectedPhoto.mediaUrl}
                    alt={selectedPhoto.title}
                    className="max-h-[55vh] object-contain rounded-xl pointer-events-none select-none"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Next Arrow */}
                {photoItems.length > 1 && (
                  <button
                    onClick={handleNextPhoto}
                    className="p-3 sm:p-4 rounded-full bg-slate-900/90 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800/80 transition-all cursor-pointer shrink-0"
                  >
                    <ChevronRight className="h-5 sm:h-6 w-5 sm:w-6" />
                  </button>
                )}
              </div>

              {/* Bottom Caption */}
              <div className="w-full max-w-2xl bg-slate-900/90 border border-slate-800 rounded-2xl p-6 text-center space-y-3 shadow-xl backdrop-blur-md">
                <h3 className="text-lg font-bold font-display text-white uppercase tracking-tight">{selectedPhoto.title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed font-semibold">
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
          </motion.div>
        )}

        {/* Quick Upload Champion Modal */}
        {showQuickUpload && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md"
          >
            <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl w-full max-w-2xl p-6 sm:p-8 overflow-y-auto max-h-[92vh] shadow-2xl relative text-left">
              
              <button
                onClick={() => setShowQuickUpload(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-950/60 hover:bg-slate-950 rounded-xl border border-slate-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-6">
                <span className="text-[9px] font-mono font-black text-amber-500 uppercase tracking-widest block">
                  ⚡ QUICK PORTAL PUBLISHER
                </span>
                <h3 className="text-xl font-black text-white uppercase tracking-tight">
                  Upload Gallery Highlight / Champion
                </h3>
                <p className="text-[10px] text-slate-450 mt-1 font-semibold">
                  Post direct media update, cinematic reels, or college hackathon winners to the live public gallery feed.
                </p>
              </div>

              <form onSubmit={handleQuickSubmit} className="space-y-4">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-450 uppercase font-bold">Event or Project Title</label>
                    <input
                      type="text"
                      required
                      placeholder="E.g., Grand Hackathon Cup 1st Prize"
                      value={quickItem.title}
                      onChange={(e) => setQuickItem({ ...quickItem, title: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-white outline-none focus:border-amber-500 font-bold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-450 uppercase font-bold">Category</label>
                    <select
                      value={quickItem.category}
                      onChange={(e) => setQuickItem({ ...quickItem, category: e.target.value as any })}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-white outline-none focus:border-amber-500 font-bold"
                    >
                      <option value="champion">College Champion Announcement 🏆</option>
                      <option value="event">Hackathon / Event Update</option>
                      <option value="video">Cinematic Video Highlight</option>
                      <option value="photo">Studio Photography Snap</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-450 uppercase font-bold">Main Banner / Thumbnail Image URL</label>
                    <input
                      type="text"
                      required
                      placeholder="Unsplash, cloud storage, or hosted image link"
                      value={quickItem.mediaUrl}
                      onChange={(e) => setQuickItem({ ...quickItem, mediaUrl: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-white outline-none focus:border-amber-500 font-semibold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-450 uppercase font-bold">Video Link (Optional - Youtube or direct MP4)</label>
                    <input
                      type="text"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={quickItem.videoUrl}
                      onChange={(e) => setQuickItem({ ...quickItem, videoUrl: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-white outline-none focus:border-amber-500 font-semibold"
                    />
                  </div>
                </div>

                {/* Conditional fields for Champion */}
                {quickItem.category === 'champion' && (
                  <div className="bg-amber-950/20 border border-amber-900/30 p-4 rounded-2xl space-y-4">
                    <h4 className="text-[9px] font-mono font-black text-amber-500 uppercase tracking-widest flex items-center gap-1">
                      <span>🏆 Official Champion Profiles Setup</span>
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-slate-300 uppercase font-bold">Champion / Winner Name</label>
                        <input
                          type="text"
                          required={quickItem.category === 'champion'}
                          placeholder="E.g., Vikas Patel & SmartCity Team"
                          value={quickItem.championName}
                          onChange={(e) => setQuickItem({ ...quickItem, championName: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-white outline-none focus:border-amber-500 font-bold"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-slate-300 uppercase font-bold">College / Institution Name</label>
                        <input
                          type="text"
                          required={quickItem.category === 'champion'}
                          placeholder="E.g., GMR Institute of Technology"
                          value={quickItem.collegeName}
                          onChange={(e) => setQuickItem({ ...quickItem, collegeName: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-white outline-none focus:border-amber-500 font-bold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-slate-300 uppercase font-bold">College / Champion Logo URL (Optional)</label>
                        <input
                          type="text"
                          placeholder="E.g., https://college-logo.png"
                          value={quickItem.collegeLogoUrl}
                          onChange={(e) => setQuickItem({ ...quickItem, collegeLogoUrl: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-white outline-none focus:border-amber-500 font-semibold"
                        />
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-slate-300 uppercase font-bold">Champion Key Remarks & Comments</label>
                        <input
                          type="text"
                          placeholder="E.g., We built an IoT automated smart campus platform..."
                          value={quickItem.championComments}
                          onChange={(e) => setQuickItem({ ...quickItem, championComments: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-white outline-none focus:border-amber-500 font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-450 uppercase font-bold">Host / Client Name</label>
                    <input
                      type="text"
                      required
                      placeholder="E.g., GMRIT College / SlideCraft team"
                      value={quickItem.clientName}
                      onChange={(e) => setQuickItem({ ...quickItem, clientName: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-white outline-none focus:border-amber-500 font-bold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-450 uppercase font-bold">Tags / Keywords (comma separated)</label>
                    <input
                      type="text"
                      placeholder="E.g., winner, first, campus, smartcity"
                      value={quickItem.tags}
                      onChange={(e) => setQuickItem({ ...quickItem, tags: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-white outline-none focus:border-amber-500 font-semibold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-450 uppercase font-bold">Caption & Detailed Description</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Provide explanatory context, winners list, and highlights of this update."
                    value={quickItem.description}
                    onChange={(e) => setQuickItem({ ...quickItem, description: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-white outline-none focus:border-amber-500 font-semibold"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowQuickUpload(false)}
                    className="px-4 py-2 text-slate-400 hover:text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg cursor-pointer"
                  >
                    Publish to Feed
                  </button>
                </div>

              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
