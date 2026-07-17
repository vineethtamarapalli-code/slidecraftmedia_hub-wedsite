import React, { useState, useEffect } from 'react';
import { 
  DollarSign, Clock, CheckCircle2, ChevronRight, Presentation, 
  Layout, FileText, Video, Image, CalendarDays, Sparkles, Zap, Cpu, Award 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface EstimatorProps {
  onQuoteSubmit: (quoteDetails: string) => void;
  selectedServiceId: string;
}

export default function Estimator({ onQuoteSubmit, selectedServiceId }: EstimatorProps) {
  // Main service tab selected in estimator
  const [activeService, setActiveService] = useState<'ppt' | 'web' | 'doc' | 'vid' | 'photo' | 'event'>('ppt');
  
  // Proposal modal overlay states
  const [showProposal, setShowProposal] = useState(false);
  const [proposalCode, setProposalCode] = useState('');

  // Surcharges and rates state loaded from localStorage
  const [rates, setRates] = useState({
    pptBestRate: 100,
    pptProRate: 150,
    pptPremiumRate: 250,
    webAimlRate: 200,
    webWebRate: 350,
    webScienceRate: 500,
    docProRate: 3,
    docPremiumRate: 5,
    vidRate: 250,
    photoRate: 50,
    eventStandardRate: 500,
    eventPremiumRate: 1200,
    expressMarkup: 0.35
  });

  useEffect(() => {
    const loadRates = () => {
      const saved = localStorage.getItem('slidecraft_rates');
      if (saved) {
        setRates(JSON.parse(saved));
      }
    };
    loadRates();
    window.addEventListener('slidecraft_rates_updated', loadRates);
    return () => window.removeEventListener('slidecraft_rates_updated', loadRates);
  }, []);

  // Service-specific sub-states
  const [pptTier, setPptTier] = useState<'best' | 'pro' | 'premium'>('premium');
  const [pptSlides, setPptSlides] = useState(15);
  
  const [webTier, setWebTier] = useState<'aiml' | 'web' | 'science'>('web');
  const [webComplexity, setWebComplexity] = useState(1); // multiplier/units
  
  const [docTier, setDocTier] = useState<'pro' | 'premium'>('premium');
  const [docPages, setDocPages] = useState(25);
  
  const [vidCount, setVidCount] = useState(3);
  const [photoCount, setPhotoCount] = useState(10);
  
  const [eventTier, setEventTier] = useState<'standard' | 'premium'>('premium');

  const [speed, setSpeed] = useState<'standard' | 'express'>('standard');

  // Trigger state adjustments if selectedServiceId is passed from parent (like clicking on a service card)
  useEffect(() => {
    if (selectedServiceId && ['ppt', 'web', 'doc', 'vid', 'photo', 'event'].includes(selectedServiceId)) {
      setActiveService(selectedServiceId as any);
      // Smoothly scroll to the estimator so they see it
      const element = document.getElementById('estimator');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [selectedServiceId]);

  // Cost calculation based on SQL tables
  const calculateCost = () => {
    let baseCostINR = 0;
    let description = '';

    switch (activeService) {
      case 'ppt':
        const slideRate = pptTier === 'best' ? rates.pptBestRate : pptTier === 'pro' ? rates.pptProRate : rates.pptPremiumRate;
        baseCostINR = pptSlides * slideRate;
        description = `Presentation Design (${pptTier.toUpperCase()} Tier): ${pptSlides} Slides x ₹${slideRate}/slide`;
        break;
      case 'web':
        const webRate = webTier === 'aiml' ? rates.webAimlRate : webTier === 'web' ? rates.webWebRate : webTier === 'science' ? rates.webScienceRate : rates.webWebRate;
        baseCostINR = webComplexity * webRate;
        description = `Website Design (${webTier === 'aiml' ? 'AI/ML' : webTier === 'web' ? 'Web' : 'Science'} Project): ${webComplexity} Core Module(s) x ₹${webRate}`;
        break;
      case 'doc':
        const pageRate = docTier === 'pro' ? rates.docProRate : rates.docPremiumRate;
        baseCostINR = docPages * pageRate;
        description = `Document Design (${docTier.toUpperCase()} Tier): ${docPages} Pages x ₹${pageRate}/page`;
        break;
      case 'vid':
        baseCostINR = vidCount * rates.vidRate;
        description = `Video Editing (Custom Edits): ${vidCount} Videos x ₹${rates.vidRate}/video`;
        break;
      case 'photo':
        baseCostINR = photoCount * rates.photoRate;
        description = `Photo Editing (Custom Retouching): ${photoCount} Photos x ₹${rates.photoRate}/photo`;
        break;
      case 'event':
        const eventRate = eventTier === 'standard' ? rates.eventStandardRate : rates.eventPremiumRate;
        baseCostINR = eventRate;
        description = `Event Assets (${eventTier.toUpperCase()} Tier): Full Asset Pack (Flat Rate ₹${eventRate})`;
        break;
    }

    const expressSurcharge = speed === 'express' ? Math.round(baseCostINR * rates.expressMarkup) : 0;
    const totalINR = baseCostINR + expressSurcharge;

    return {
      baseCostINR,
      expressSurcharge,
      totalINR,
      description
    };
  };

  const { baseCostINR, expressSurcharge, totalINR, description } = calculateCost();

  const getEstimatedTimeline = () => {
    if (speed === 'express') {
      return '48 - 72 Hours';
    }
    return '5 - 7 Business Days';
  };

  const handleDownloadInvoiceFile = () => {
    const invoiceContent = `=====================================================
                 SLIDECRAFT MEDIA STUDIO
            OFFICIAL BUSINESS PROPOSAL & INTAKE
=====================================================
Intake Code: ${proposalCode}
Issue Date : July 13, 2026
Client Faction: Portal Workspace Guest
Status     : APPROVED & SIGNED

-----------------------------------------------------
PROJECT SUMMARY:
-----------------------------------------------------
- Primary Category: ${activeService.toUpperCase()} Service Group
- Breakdown Details: ${description}
- Surcharge Speed  : ${speed.toUpperCase()} Delivery Priority
- Target Timeline  : ${getEstimatedTimeline()}

-----------------------------------------------------
FINANCIAL BREAKDOWN:
-----------------------------------------------------
Base Assets Cost   : ₹${baseCostINR} INR
Priority Surcharge : ₹${expressSurcharge} INR
-----------------------------------------------------
TOTAL AMOUNT       : ₹${totalINR} INR
-----------------------------------------------------

-----------------------------------------------------
TERMS & COMPLIANCE:
-----------------------------------------------------
1. Slidecraft Media guarantees full source file access
   upon completion of standard intake rounds.
2. High-fidelity layouts are covered by automated NDAs.
3. Express turnaround assets carry real-time vector checks.

Signed,
Venkata Sai
Founder & Executive Lead, Slidecraft Media
=====================================================`;

    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Slidecraft_Proposal_${proposalCode}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleBookQuote = () => {
    const code = `SC-${Math.floor(1000 + Math.random() * 9000)}`;
    setProposalCode(code);
    setShowProposal(true);

    const details = `Estimated Quote Log:
- Service Category: ${activeService.toUpperCase()}
- Breakdown: ${description}
- Speed: ${speed.toUpperCase()} priority (${speed === 'express' ? '35% speed markup' : 'standard timeline'})
- Total Estimate: ₹${totalINR} INR
- Delivery Timeline: ${getEstimatedTimeline()}
- Secure booking code: ${code}`;
    
    onQuoteSubmit(details);
  };

  return (
    <section id="estimator" className="py-20 sm:py-28 bg-slate-950 border-y border-slate-800 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-transparent to-slate-950 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-24 space-y-4">
          <span className="px-4 py-1.5 bg-cyan-500 text-white font-bold text-xs rounded-full inline-block uppercase tracking-wider">
            Budget & Scope Builder
          </span>
          <h2 className="text-3xl sm:text-5xl font-light font-display tracking-tight text-slate-100 leading-tight pt-2">
            Calculate your project <br />
            <span className="italic font-medium text-cyan-500">cost in real-time</span>
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm leading-relaxed max-w-md mx-auto font-semibold">
            Select the required business category below and slide the variables to construct an instant quote using our database pricing-tiers structure.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {[
            { id: 'ppt', label: 'Presentations', icon: Presentation },
            { id: 'web', label: 'Websites', icon: Layout },
            { id: 'doc', label: 'Documents', icon: FileText },
            { id: 'vid', label: 'Video Edits', icon: Video },
            { id: 'photo', label: 'Photo Retouch', icon: Image },
            { id: 'event', label: 'Event Assets', icon: CalendarDays }
          ].map((tab) => {
            const isActive = activeService === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveService(tab.id as any)}
                className={`relative px-4 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center space-x-2 z-10 ${
                  isActive
                    ? 'text-white'
                    : 'bg-slate-900 text-slate-500 border border-slate-850 hover:text-cyan-500'
                }`}
                id={`estimator-tab-btn-${tab.id}`}
              >
                {isActive && (
                  <motion.span 
                    layoutId="activeEstimatorTab"
                    className="absolute inset-0 bg-cyan-500 rounded-full -z-10 shadow-md"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <tab.icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Bento Grid Estimator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Controls Bento - Left */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-8 shadow-lg min-h-[420px]">
            <h3 className="text-lg sm:text-xl font-bold font-display text-slate-100 flex items-center space-x-2">
              <Sparkles className="h-4 w-4 text-cyan-500" />
              <span className="uppercase">Configure Scope Parameters</span>
            </h3>

            {/* Dynamic Controls based on Active Tab */}
            {activeService === 'ppt' && (
              <div className="space-y-6" id="ppt-estimator-controls">
                {/* Select Tier */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase block">Select Presentation Tier</label>
                  <div className="grid grid-cols-3 gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-150">
                    {[
                      { id: 'best', label: 'Best (₹100)', desc: 'Plain Clean layouts' },
                      { id: 'pro', label: 'Pro (₹150)', desc: 'HTML & Special Effects' },
                      { id: 'premium', label: 'Premium (₹250)', desc: 'High-Level animations' }
                    ].map((tier) => (
                      <button
                        key={tier.id}
                        onClick={() => setPptTier(tier.id as any)}
                        className={`p-2.5 rounded-2xl text-xs font-bold transition-all text-center cursor-pointer ${
                          pptTier === tier.id
                            ? 'bg-cyan-500 text-white font-bold shadow-md'
                            : 'text-slate-500 hover:text-cyan-500 bg-transparent'
                        }`}
                      >
                        <span className="block font-bold uppercase text-[10px]">{tier.label}</span>
                        <span className="text-[8px] opacity-75 font-medium block truncate mt-0.5">{tier.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Slides Range slider */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-500 uppercase">Slide Count</label>
                    <span className="px-3 py-1 bg-slate-50 text-cyan-500 border border-slate-150 text-xs font-mono rounded-full font-bold">
                      {pptSlides} Slides
                    </span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <button 
                      onClick={() => setPptSlides(Math.max(5, pptSlides - 1))}
                      className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-150 text-slate-600 flex items-center justify-center font-bold select-none cursor-pointer"
                    >
                      -
                    </button>
                    <input
                      type="range"
                      min="5"
                      max="100"
                      value={pptSlides}
                      onChange={(e) => setPptSlides(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                    />
                    <button 
                      onClick={() => setPptSlides(Math.min(100, pptSlides + 1))}
                      className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-150 text-slate-600 flex items-center justify-center font-bold select-none cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeService === 'web' && (
              <div className="space-y-6" id="web-estimator-controls">
                {/* Select Tier */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase block">Select Website Project Category</label>
                  <div className="grid grid-cols-3 gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-150">
                    {[
                      { id: 'aiml', label: 'AI & ML (₹200)', icon: Cpu, desc: 'Smart AI integrations' },
                      { id: 'web', label: 'Web Dev (₹350)', icon: Layout, desc: 'Tailwind & JS sites' },
                      { id: 'science', label: 'Science (₹500)', icon: Award, desc: 'Deep data logic' }
                    ].map((tier) => (
                      <button
                        key={tier.id}
                        onClick={() => setWebTier(tier.id as any)}
                        className={`p-2.5 rounded-2xl text-xs font-bold transition-all text-center flex flex-col items-center justify-center cursor-pointer ${
                          webTier === tier.id
                            ? 'bg-cyan-500 text-white font-bold shadow-md'
                            : 'text-slate-500 hover:text-cyan-500 bg-transparent'
                        }`}
                      >
                        <tier.icon className="h-4 w-4 mb-1 shrink-0" />
                        <span className="block font-bold uppercase text-[10px]">{tier.label}</span>
                        <span className="text-[8px] opacity-75 font-medium block truncate mt-0.5">{tier.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Modules complexity slider */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-500 uppercase">Scope Volume / Units</label>
                    <span className="px-3 py-1 bg-slate-50 text-cyan-500 border border-slate-150 text-xs font-mono rounded-full font-bold">
                      {webComplexity} Module(s)
                    </span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <button 
                      onClick={() => setWebComplexity(Math.max(1, webComplexity - 1))}
                      className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-150 text-slate-600 flex items-center justify-center font-bold select-none cursor-pointer"
                    >
                      -
                    </button>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={webComplexity}
                      onChange={(e) => setWebComplexity(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                    />
                    <button 
                      onClick={() => setWebComplexity(Math.min(10, webComplexity + 1))}
                      className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-150 text-slate-600 flex items-center justify-center font-bold select-none cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeService === 'doc' && (
              <div className="space-y-6" id="doc-estimator-controls">
                {/* Select Tier */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase block">Select Document Design Tier</label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-150">
                    {[
                      { id: 'pro', label: 'Pro (₹3 / page)', desc: 'Standard clean doc layouts' },
                      { id: 'premium', label: 'Premium (₹5 / page)', desc: 'Bespoke alignment & typography' }
                    ].map((tier) => (
                      <button
                        key={tier.id}
                        onClick={() => setDocTier(tier.id as any)}
                        className={`p-2.5 rounded-2xl text-xs font-bold transition-all text-center cursor-pointer ${
                          docTier === tier.id
                            ? 'bg-cyan-500 text-white font-bold shadow-md'
                            : 'text-slate-500 hover:text-cyan-500 bg-transparent'
                        }`}
                      >
                        <span className="block font-bold uppercase text-[10px]">{tier.label}</span>
                        <span className="text-[8px] opacity-75 font-medium block truncate mt-0.5">{tier.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pages Range slider */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-500 uppercase">Page Count</label>
                    <span className="px-3 py-1 bg-slate-50 text-cyan-500 border border-slate-150 text-xs font-mono rounded-full font-bold">
                      {docPages} Pages
                    </span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <button 
                      onClick={() => setDocPages(Math.max(5, docPages - 1))}
                      className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-150 text-slate-600 flex items-center justify-center font-bold select-none cursor-pointer"
                    >
                      -
                    </button>
                    <input
                      type="range"
                      min="5"
                      max="120"
                      value={docPages}
                      onChange={(e) => setDocPages(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                    />
                    <button 
                      onClick={() => setDocPages(Math.min(120, docPages + 1))}
                      className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-150 text-slate-600 flex items-center justify-center font-bold select-none cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeService === 'vid' && (
              <div className="space-y-6" id="vid-estimator-controls">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-500 uppercase">Video Edits Count</label>
                    <span className="px-3 py-1 bg-slate-50 text-cyan-500 border border-slate-150 text-xs font-mono rounded-full font-bold">
                      {vidCount} Video(s)
                    </span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <button 
                      onClick={() => setVidCount(Math.max(1, vidCount - 1))}
                      className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-150 text-slate-600 flex items-center justify-center font-bold select-none cursor-pointer"
                    >
                      -
                    </button>
                    <input
                      type="range"
                      min="1"
                      max="15"
                      value={vidCount}
                      onChange={(e) => setVidCount(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                    />
                    <button 
                      onClick={() => setVidCount(Math.min(15, vidCount + 1))}
                      className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-150 text-slate-600 flex items-center justify-center font-bold select-none cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal font-mono">Custom edits rate average is flat ₹250 per asset. Includes cinematic cuts, transitions, noise cancel and keyframed motion texts.</p>
                </div>
              </div>
            )}

            {activeService === 'photo' && (
              <div className="space-y-6" id="photo-estimator-controls">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-500 uppercase">Photos Volume</label>
                    <span className="px-3 py-1 bg-slate-50 text-cyan-500 border border-slate-150 text-xs font-mono rounded-full font-bold">
                      {photoCount} Photo(s)
                    </span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <button 
                      onClick={() => setPhotoCount(Math.max(5, photoCount - 5))}
                      className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-150 text-slate-600 flex items-center justify-center font-bold select-none cursor-pointer"
                    >
                      -
                    </button>
                    <input
                      type="range"
                      min="5"
                      max="50"
                      step="5"
                      value={photoCount}
                      onChange={(e) => setPhotoCount(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                    />
                    <button 
                      onClick={() => setPhotoCount(Math.min(50, photoCount + 5))}
                      className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-150 text-slate-600 flex items-center justify-center font-bold select-none cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal font-mono">Premium batch photo retouching flat rate average is ₹50 per photo. Includes high-end facial skin touchups, PNG removal, and RAW balancing.</p>
                </div>
              </div>
            )}

            {activeService === 'event' && (
              <div className="space-y-6" id="event-estimator-controls">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase block">Select Event Branding Tier</label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-150">
                    {[
                      { id: 'standard', label: 'Standard (₹500)', desc: 'Standard banners, Invitations' },
                      { id: 'premium', label: 'Premium (₹1200)', desc: 'Bespoke Booths & full branding' }
                    ].map((tier) => (
                      <button
                        key={tier.id}
                        onClick={() => setEventTier(tier.id as any)}
                        className={`p-4 rounded-2xl text-xs font-bold transition-all text-center cursor-pointer ${
                          eventTier === tier.id
                            ? 'bg-cyan-500 text-white font-bold shadow-md'
                            : 'bg-transparent text-slate-500 hover:text-cyan-500'
                        }`}
                      >
                        <span className="block font-bold uppercase text-[11px]">{tier.label}</span>
                        <span className="text-[9px] opacity-75 font-medium block mt-1 leading-normal">{tier.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Turnaround urgencies speed */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between" id="estimator-speed-selector">
              <span className="text-xs font-bold text-slate-400 mb-2 block uppercase font-mono tracking-wider">Delivery Priority Surcharge</span>
              <div className="grid grid-cols-2 gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
                <button
                  onClick={() => setSpeed('standard')}
                  className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-150 cursor-pointer ${
                    speed === 'standard'
                      ? 'bg-slate-950 text-slate-100 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Standard (5-7 Days)
                </button>
                <button
                  onClick={() => setSpeed('express')}
                  className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-150 flex items-center justify-center space-x-1 cursor-pointer ${
                    speed === 'express'
                      ? 'bg-cyan-500 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>Express (48h - 35% markup)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Pricing Ledger Bento - Right */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-lg relative overflow-hidden" id="estimator-ledger-card">
            
            <h3 className="text-sm font-bold font-mono tracking-wider text-slate-400 uppercase border-b border-slate-800 pb-3">Project Cost Ledger</h3>
            
            <div className="space-y-4">
              
              {/* Dynamic breakdown description row */}
              <div className="flex justify-between items-start py-3 border-b border-slate-800">
                <div className="text-xs max-w-[70%]">
                  <span className="text-slate-100 block font-bold uppercase tracking-tight">Base Assets Bundle</span>
                  <span className="text-[10px] text-slate-400 leading-normal font-mono block mt-1">{description}</span>
                </div>
                <span className="text-sm font-bold text-slate-100 font-mono">₹{baseCostINR}</span>
              </div>
 
              {/* Priority Surcharge */}
              {speed === 'express' && (
                <div className="flex justify-between items-center py-3 border-b border-slate-800">
                  <div className="text-xs">
                    <span className="text-cyan-500 block font-bold flex items-center space-x-1.5 uppercase text-[10px]">
                      <Clock className="h-3.5 w-3.5" />
                      <span>Express Priority Surcharge</span>
                    </span>
                    <span className="text-[10px] text-slate-450 font-mono mt-0.5 block">+35% processing rate acceleration</span>
                  </div>
                  <span className="text-sm font-bold text-cyan-500 font-mono">
                    +₹{expressSurcharge}
                  </span>
                </div>
              )}
 
              {/* Turnaround speed indicator */}
              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-2 text-xs font-bold">
                  <Clock className="h-4 w-4 text-cyan-500" />
                  <span className="text-slate-450">Target Delivery Timeline:</span>
                </div>
                <span className="text-xs font-bold text-slate-100 font-mono">{getEstimatedTimeline()}</span>
              </div>
            </div>
 
            {/* Total display box */}
            <div className="pt-6 border-t border-slate-800 flex items-end justify-between">
              <div>
                <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-widest font-bold">TOTAL ESTIMATE</span>
                <span className="text-[9px] text-slate-450 font-medium">Flat Indian Rupees (₹) pricing model</span>
              </div>
              <div className="flex items-start text-right">
                <span className="text-lg font-bold text-slate-400 mr-0.5 mt-1">₹</span>
                <span className="text-3xl sm:text-4xl font-bold text-slate-100 font-display leading-none tracking-tight">
                  {totalINR}
                </span>
                <span className="text-xs font-mono text-slate-400 ml-1 self-end mb-1">INR</span>
              </div>
            </div>

            {/* CTA action */}
            <button
              onClick={handleBookQuote}
              className="w-full py-4 rounded-full bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-sm shadow-md transition-all duration-200 flex items-center justify-center space-x-2 cursor-pointer"
              id="estimator-book-btn"
            >
              <span>Lock-In Quote & Book Intake</span>
              <ChevronRight className="h-4 w-4 shrink-0" />
            </button>

            {/* Guarantee badge */}
            <div className="flex items-center justify-center space-x-1.5 text-[10px] text-slate-400 text-center pt-1 font-mono font-bold">
              <CheckCircle2 className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
              <span>Full confidentiality protected automatically</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Project Proposal receipt modal overlay */}
      {showProposal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white border border-slate-800 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            {/* Header branding */}
            <div className="bg-cyan-500 p-5 text-white flex justify-between items-center shrink-0">
              <div>
                <h4 className="text-xl font-bold font-display uppercase tracking-tight">Slidecraft Media</h4>
                <p className="text-xs font-mono font-bold tracking-wider opacity-90">STUDIO ESTIMATE & PROPOSAL</p>
              </div>
              <div className="text-right">
                <span className="bg-white/20 text-white px-3 py-1 text-xs font-mono font-bold rounded-full">
                  {proposalCode}
                </span>
                <span className="block text-[9px] font-mono font-bold mt-1 uppercase">ESTIMATE REGISTERED</span>
              </div>
            </div>

            {/* Scrollable invoice details */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-slate-800 flex-1">
              {/* Introduction */}
              <div className="space-y-2 border-b border-slate-100 pb-4">
                <div className="flex justify-between items-center text-xs font-mono text-slate-400">
                  <span>Prepared For: Portal Guest Client</span>
                  <span>Issued: July 13, 2026</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                  Thank you for using our real-time cost calculator. Based on your inputs, we have structured this official proposal outlining the deliverables, pricing structures, and expected timelines.
                </p>
              </div>

              {/* Scope Breakdown */}
              <div className="space-y-3">
                <h5 className="text-xs font-bold font-mono tracking-wider text-slate-400 uppercase">1. Deliverables Checklist</h5>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 space-y-3">
                  <div className="flex items-start space-x-2.5 text-xs">
                    <CheckCircle2 className="h-4 w-4 text-cyan-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800 block uppercase text-[11px]">{activeService.toUpperCase()} ASSET SETS</span>
                      <p className="text-[11px] text-slate-500 mt-0.5">{description}</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2.5 text-xs">
                    <CheckCircle2 className="h-4 w-4 text-cyan-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800 block uppercase text-[11px]">DELIVERY PRIORITY LEVEL</span>
                      <p className="text-[11px] text-slate-500 mt-0.5">{speed === 'express' ? 'Express priority (48h dispatch) with integrated surcharge' : 'Standard 5-7 business days dispatch timeline'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Financial Ledger Ledger */}
              <div className="space-y-3">
                <h5 className="text-xs font-bold font-mono tracking-wider text-slate-400 uppercase">2. Financial Ledger & Surcharges</h5>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 divide-y divide-slate-150 text-xs font-mono">
                  <div className="flex justify-between py-2 text-slate-500">
                    <span>Base Assets Value:</span>
                    <span className="text-slate-800">₹{baseCostINR} INR</span>
                  </div>
                  {speed === 'express' && (
                    <div className="flex justify-between py-2 text-slate-500">
                      <span>Express Urgency Surcharge (+35%):</span>
                      <span className="text-cyan-500">+₹{expressSurcharge} INR</span>
                    </div>
                  )}
                  <div className="flex justify-between py-3 text-sm font-bold text-slate-950 pt-3 border-t border-slate-150">
                    <span className="uppercase text-cyan-500 font-display">Grand Total Estimate:</span>
                    <span className="text-lg">₹{totalINR} INR</span>
                  </div>
                </div>
              </div>

              {/* Founders stamp signature */}
              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                <div>
                  <span className="text-[9px] font-mono text-slate-400 block uppercase font-bold">Authorized Agency Seal</span>
                  <p className="text-xs font-bold font-display text-slate-900 tracking-wide uppercase mt-1">SLIDECRAFT MEDIA GROUP</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono text-slate-400 block italic">founder signature</span>
                  <span className="font-serif italic text-cyan-500 font-medium text-lg tracking-wide mt-1 block">Venkata Sai</span>
                </div>
              </div>
            </div>

            {/* Modal actions */}
            <div className="bg-slate-50 border-t border-slate-100 p-5 flex flex-col sm:flex-row gap-3 shrink-0">
              <button
                onClick={handleDownloadInvoiceFile}
                className="flex-1 py-3 bg-white text-cyan-500 border border-cyan-500 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-cyan-500 hover:text-white hover:border-transparent transition-all cursor-pointer flex items-center justify-center space-x-2"
              >
                <span>Download Proposal File (.txt)</span>
              </button>
              <button
                onClick={() => setShowProposal(false)}
                className="flex-1 py-3 bg-cyan-500 hover:bg-cyan-400 text-white rounded-full text-xs font-bold uppercase tracking-wider shadow-md transition-all cursor-pointer"
              >
                Accept & Dismiss Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
