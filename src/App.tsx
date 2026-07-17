import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import Portfolio from './components/Portfolio';
import GalleryHighlights from './components/GalleryHighlights';
import HackathonEvent from './components/HackathonEvent';
import Estimator from './components/Estimator';
import ContactForm from './components/ContactForm';
import ClientPortal from './components/ClientPortal';
import AdminPanel from './components/AdminPanel';
import Footer from './components/Footer';
import AnimatedBackground from './components/AnimatedBackground';
import IntroVideo from './components/IntroVideo';
import { Sparkles, Star, Quote, ShieldCheck, ArrowRight } from 'lucide-react';
import { TESTIMONIALS, TEAM, INITIAL_PARTNERS } from './data';
import { Partner } from './types';

export default function App() {
  const [currentTab, setCurrentTab] = useState<'agency' | 'portal' | 'admin'>('agency');
  const [activeSection, setActiveSection] = useState('hero');
  
  // Custom states for passing estimates directly into contact form briefs
  const [prepopulatedQuote, setPrepopulatedQuote] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState('');

  // Intro and Background video states
  const [showIntroVideo, setShowIntroVideo] = useState(false);
  const [introVideoUrl, setIntroVideoUrl] = useState('');
  const [testimonialsVideoUrl, setTestimonialsVideoUrl] = useState('');
  const [partnersVideoUrl, setPartnersVideoUrl] = useState('');
  const [partnersVideoError, setPartnersVideoError] = useState(false);
  const [testimonialsVideoError, setTestimonialsVideoError] = useState(false);

  // Partners state synced with local storage
  const [partners, setPartners] = useState<Partner[]>([]);

  useEffect(() => {
    const checkPartners = () => {
      const savedPartners = localStorage.getItem('slidecraft_partners');
      if (savedPartners) {
        try {
          const parsed = JSON.parse(savedPartners);
          const sorted = [...parsed].sort((a, b) => a.displayOrder - b.displayOrder);
          setPartners(sorted);
        } catch (e) {
          console.error("Failed to parse partners settings:", e);
          setPartners(INITIAL_PARTNERS);
        }
      } else {
        setPartners(INITIAL_PARTNERS);
        localStorage.setItem('slidecraft_partners', JSON.stringify(INITIAL_PARTNERS));
      }
    };

    checkPartners();
    window.addEventListener('slidecraft_partners_updated', checkPartners);
    return () => {
      window.removeEventListener('slidecraft_partners_updated', checkPartners);
    };
  }, []);

  useEffect(() => {
    setPartnersVideoError(false);
  }, [partnersVideoUrl]);

  useEffect(() => {
    setTestimonialsVideoError(false);
  }, [testimonialsVideoUrl]);

  useEffect(() => {
    const checkGlobalSettings = () => {
      const savedSettings = localStorage.getItem('slidecraft_global_settings');
      if (savedSettings) {
        try {
          const parsed = JSON.parse(savedSettings);
          const enabled = parsed.introVideoEnabled ?? true;
          const url = parsed.introVideoUrl ?? "https://assets.mixkit.co/videos/preview/mixkit-creative-agency-workers-collaborating-in-the-office-42031-large.mp4";
          const tUrl = parsed.testimonialsVideoUrl ?? "https://assets.mixkit.co/videos/preview/mixkit-abstract-laser-lights-background-loop-41851-large.mp4";
          const pUrl = parsed.partnersVideoUrl ?? "https://assets.mixkit.co/videos/preview/mixkit-futuristic-abstract-digital-light-connections-background-41857-large.mp4";
          
          setIntroVideoUrl(url);
          setTestimonialsVideoUrl(tUrl);
          setPartnersVideoUrl(pUrl);
          
          const shown = sessionStorage.getItem('slidecraft_intro_shown') === 'true';
          if (enabled && !shown && url) {
            setShowIntroVideo(true);
          }
        } catch (e) {
          console.error("Failed to parse settings for global settings:", e);
        }
      } else {
        const url = "https://assets.mixkit.co/videos/preview/mixkit-creative-agency-workers-collaborating-in-the-office-42031-large.mp4";
        const tUrl = "https://assets.mixkit.co/videos/preview/mixkit-abstract-laser-lights-background-loop-41851-large.mp4";
        const pUrl = "https://assets.mixkit.co/videos/preview/mixkit-futuristic-abstract-digital-light-connections-background-41857-large.mp4";
        setIntroVideoUrl(url);
        setTestimonialsVideoUrl(tUrl);
        setPartnersVideoUrl(pUrl);
        const shown = sessionStorage.getItem('slidecraft_intro_shown') === 'true';
        if (!shown) {
          setShowIntroVideo(true);
        }
      }
    };

    checkGlobalSettings();

    window.addEventListener('slidecraft_settings_updated', checkGlobalSettings);
    return () => {
      window.removeEventListener('slidecraft_settings_updated', checkGlobalSettings);
    };
  }, []);

  useEffect(() => {
    const handleOpenAdmin = () => {
      setCurrentTab('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('slidecraft_open_admin', handleOpenAdmin);
    return () => {
      window.removeEventListener('slidecraft_open_admin', handleOpenAdmin);
    };
  }, []);

  const handleCloseIntro = () => {
    setShowIntroVideo(false);
    sessionStorage.setItem('slidecraft_intro_shown', 'true');
  };

  // Auto-scroll logic & Section detection for active Nav highlighting
  useEffect(() => {
    if (currentTab !== 'agency') return;

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const sections = ['hero', 'services', 'portfolio', 'estimator', 'contact'];
          const scrollPosition = window.scrollY + 150; // offset

          for (const section of sections) {
            const element = document.getElementById(section);
            if (element) {
              const offsetTop = element.offsetTop;
              const offsetHeight = element.offsetHeight;

              if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
                setActiveSection(section);
                break;
              }
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentTab]);

  // Handler: clicking Build Quote on a Service Card
  const handleSelectService = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    // Smooth scroll to the cost builder
    const element = document.getElementById('estimator');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Handler: Submitting quote estimator output into contact brief
  const handleQuoteSubmit = (quoteDetails: string) => {
    setPrepopulatedQuote(quoteDetails);
    // Smooth scroll directly to contact brief form
    const element = document.getElementById('contact');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-slate-950 text-slate-300 min-h-screen flex flex-col font-sans antialiased overflow-x-hidden">
      {/* Cinematic Intro Video Showcase overlay */}
      {showIntroVideo && introVideoUrl && (
        <IntroVideo videoUrl={introVideoUrl} onClose={handleCloseIntro} />
      )}

      {/* Premium ambient animated background effect */}
      <AnimatedBackground />
      
      {/* Universal navigation bar */}
      <Navbar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        activeSection={activeSection} 
      />

      {/* Main View Render Switch */}
      {currentTab === 'portal' ? (
        <main className="flex-1">
          <ClientPortal />
        </main>
      ) : currentTab === 'admin' ? (
        <main className="flex-1 pt-16">
          <AdminPanel onBackToAgency={() => setCurrentTab('agency')} />
        </main>
      ) : (
        <main className="flex-1">
          {/* Public Agency Marketing Landing Page */}
          
          {/* 1. Hero segment with comparison slider */}
          <Hero 
            onEstimateClick={() => {
              const element = document.getElementById('estimator');
              if (element) element.scrollIntoView({ behavior: 'smooth' });
            }}
            onPortalClick={() => setCurrentTab('portal')}
          />

          {/* 2. Collaborative Pitch / Trust Banner - Auto-Scrolling Partners Marquee */}
          <section className="py-24 bg-slate-950 border-t border-slate-900 overflow-hidden relative">
            {/* Ambient background video configured from the Admin Panel */}
            {partnersVideoUrl && !partnersVideoError && (
              <div className="absolute inset-0 z-0 overflow-hidden opacity-25 pointer-events-none">
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover mix-blend-screen scale-105 filter blur-[3px]"
                  src={partnersVideoUrl}
                  key={partnersVideoUrl}
                  onError={() => setPartnersVideoError(true)}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-950/60 to-slate-950/90" />
              </div>
            )}

            {/* Ambient colorful grid backgrounds/flows with rich color coordinates */}
            <div className="absolute top-0 left-1/3 w-[500px] h-60 bg-gradient-to-br from-cyan-500/10 to-teal-500/5 blur-[130px] pointer-events-none rounded-full z-0" />
            <div className="absolute bottom-0 right-1/3 w-[500px] h-60 bg-gradient-to-tr from-purple-500/10 to-blue-500/5 blur-[130px] pointer-events-none rounded-full z-0" />
            
            {/* Abstract decorative layout lines */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#0c1017_1px,transparent_1px),linear-gradient(to_bottom,#0c1017_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20 pointer-events-none z-0" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 text-center relative z-10">
              <div className="inline-flex items-center gap-4 group">
                <span className="h-[2px] w-12 sm:w-20 bg-gradient-to-r from-transparent via-cyan-500 to-cyan-300 rounded-full transition-all duration-700 group-hover:w-28" />
                <span className="uppercase tracking-[0.3em] text-[10px] sm:text-[13px] text-cyan-400 font-extrabold font-mono bg-cyan-950/40 px-6 py-2.5 rounded-full border border-cyan-800/40 shadow-[0_0_40px_rgba(6,182,212,0.2)] hover:border-cyan-500/60 transition-all duration-300">
                  PROUDLY TRUSTED BY GLOBAL DISRUPTORS
                </span>
                <span className="h-[2px] w-12 sm:w-20 bg-gradient-to-l from-transparent via-cyan-500 to-cyan-300 rounded-full transition-all duration-700 group-hover:w-28" />
              </div>
            </div>
            
            {partners.length > 0 ? (
              <div className="relative z-10 w-full overflow-hidden flex items-center py-14 bg-gradient-to-r from-slate-900/10 via-slate-900/40 to-slate-900/10 border-y border-slate-900/80 backdrop-blur-[4px]">
                {/* Custom heavy fade masks for seamless display margins */}
                <div className="absolute left-0 top-0 bottom-0 w-32 sm:w-72 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent z-10 pointer-events-none" />
                <div className="absolute right-0 top-0 bottom-0 w-32 sm:w-72 bg-gradient-to-l from-slate-950 via-slate-950/80 to-transparent z-10 pointer-events-none" />
                
                <div className="flex w-max animate-marquee-ltr gap-12 sm:gap-20 items-center py-4">
                  {/* Render sets to achieve an ultra-smooth loop */}
                  {[...partners, ...partners, ...partners, ...partners, ...partners, ...partners].map((partner, idx) => (
                    <a 
                      key={`${partner.id}-${idx}`}
                      href={partner.websiteUrl || '#'}
                      target={partner.websiteUrl ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className={`flex items-center space-x-6 sm:space-x-8 shrink-0 bg-gradient-to-b from-slate-900/80 to-slate-950/90 hover:from-slate-900 hover:to-black border-2 border-slate-900/80 hover:border-cyan-500/60 px-8 py-6 sm:px-12 sm:py-8.5 rounded-3xl group transition-all duration-500 hover:shadow-[0_0_50px_rgba(6,182,212,0.22)] select-none transform hover:-translate-y-2 ${partner.websiteUrl ? 'cursor-pointer' : 'cursor-default'}`}
                    >
                      {partner.logoUrl ? (
                        <div className="relative h-20 w-20 sm:h-26 sm:w-26 rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-slate-800/90 group-hover:border-cyan-400 transition-all duration-500 shrink-0 shadow-2xl">
                          <img 
                            src={partner.logoUrl} 
                            alt={partner.name} 
                            className="h-full w-full object-cover transition-transform duration-750 group-hover:scale-118"
                            referrerPolicy="no-referrer"
                          />
                          {/* Rich ambient radial flash effect over logo on hover */}
                          <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/0 via-cyan-400/10 to-teal-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </div>
                      ) : (
                        <span className="h-20 w-20 sm:h-26 sm:w-26 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-cyan-400 via-teal-500 to-blue-600 flex items-center justify-center text-black font-black text-3xl sm:text-4xl shrink-0 shadow-[0_0_35px_rgba(6,182,212,0.35)] transition-all duration-500 group-hover:scale-110 group-hover:rotate-6">
                          {partner.name[0]}
                        </span>
                      )}
                      
                      <div className="flex flex-col justify-center">
                        <div className="flex items-center">
                          <span className="text-base sm:text-2xl font-black tracking-[0.18em] group-hover:tracking-[0.28em] text-slate-100 group-hover:text-cyan-400 group-hover:text-glow-cyan transition-all duration-500 ease-out uppercase font-display relative">
                            {partner.name}
                            <span className="absolute -bottom-1.5 left-0 w-0 h-[2.5px] bg-gradient-to-r from-cyan-400 via-cyan-500 to-teal-400 transition-all duration-500 group-hover:w-full rounded-full" />
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-2 sm:mt-3">
                          <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 animate-pulse shrink-0" />
                          <span className="text-[10px] sm:text-[11px] font-mono text-slate-450 group-hover:text-cyan-300 uppercase tracking-[0.2em] font-extrabold transition-colors duration-300">
                            {partner.websiteUrl ? 'ENTER PORTAL' : 'VERIFIED NETWORK'}
                          </span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center text-xs text-slate-500 font-mono py-4">
                No active partners loaded. Configure them in the Admin Panel!
              </div>
            )}
          </section>

          {/* 3. Filterable Portfolio Display */}
          <Portfolio />

          {/* 3.5 Dedicated Gallery & Media Highlights */}
          <GalleryHighlights />

          {/* 3.8 Hackathon Event & Live Registration Hub */}
          <HackathonEvent />

          {/* 4. Tabbed Specifications Services Showcase */}
          <Services onSelectService={handleSelectService} />

          {/* 5. Cost Pricing Estimator Builder */}
          <Estimator 
            onQuoteSubmit={handleQuoteSubmit} 
            selectedServiceId={selectedServiceId} 
          />

          {/* 6. Testimonials Reviews Board */}
          <section className="py-20 sm:py-28 bg-slate-950 relative border-b border-slate-800 overflow-hidden">
            {/* Ambient Looping Video Background */}
            {testimonialsVideoUrl && !testimonialsVideoError && (
              <>
                <video
                  src={testimonialsVideoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none opacity-[0.22] mix-blend-screen select-none"
                  onError={() => setTestimonialsVideoError(true)}
                />
                <div className="absolute inset-0 bg-slate-950/80 z-0 pointer-events-none" />
                {/* Modern laser particle linear gradient highlights */}
                <div className="absolute inset-0 bg-radial-gradient from-transparent via-slate-950/40 to-slate-950 z-0 pointer-events-none" />
              </>
            )}
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-24 space-y-4">
                <span className="px-4 py-1.5 bg-cyan-500 text-white font-bold text-xs rounded-full inline-block uppercase tracking-wider">Client Endorsements</span>
                <h2 className="text-3xl sm:text-5xl font-light font-display tracking-tight text-slate-100 leading-tight pt-2">
                  What founders <br />
                  <span className="italic font-medium text-cyan-500">say about Slidecraft</span>
                </h2>
              </div>

              {/* Grid of testimonials */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                {TESTIMONIALS.map((t) => (
                  <div 
                    key={t.id} 
                    className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-lg relative group hover:border-cyan-500 hover:shadow-2xl transition-all duration-350"
                  >
                    <Quote className="absolute top-6 right-6 h-10 w-10 text-cyan-500/5 group-hover:text-cyan-500/10 transition-colors pointer-events-none" />
                    
                    <div className="space-y-4">
                      {/* Ratings */}
                      <div className="flex items-center space-x-0.5 text-cyan-500">
                        {Array.from({ length: t.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-current" />
                        ))}
                      </div>

                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-semibold">
                        "{t.text}"
                      </p>
                    </div>

                    <div className="flex items-center space-x-3 pt-4 border-t border-slate-800">
                      <img 
                        src={t.avatar} 
                        alt={t.name} 
                        className="w-10 h-10 rounded-full border border-slate-800 shrink-0 object-cover"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-slate-100 uppercase tracking-tight">{t.name}</h4>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase font-bold">{t.role} • {t.company}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Creative Studio Team Section */}
          <section className="py-20 sm:py-28 bg-slate-50 relative border-b border-slate-200" id="team">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-24 space-y-4">
                <span className="px-4 py-1.5 bg-amber-500 text-slate-950 font-black text-xs rounded-full inline-block uppercase tracking-wider">The Collective</span>
                <h2 className="text-3xl sm:text-5xl font-light font-display tracking-tight text-slate-900 leading-tight pt-2">
                  Meet our <br />
                  <span className="italic font-medium text-amber-500">creative hub team</span>
                </h2>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed max-w-md mx-auto font-semibold font-sans">
                  An elite group of presentation architects, full-stack application designers, and visual strategists.
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
                {TEAM.map((member) => (
                  <div 
                    key={member.id} 
                    className="bg-white border border-slate-200/80 rounded-3xl p-6 flex flex-col items-center text-center space-y-4 shadow-sm relative group hover:border-amber-500 hover:shadow-xl transition-all duration-300"
                  >
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border border-slate-150 shrink-0 group-hover:border-amber-500 transition-all duration-300">
                      <img 
                        src={member.image} 
                        alt={member.name} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-tight line-clamp-1 group-hover:text-amber-600 transition-colors">{member.name}</h4>
                      <p className="text-[10px] text-amber-500 font-mono font-bold uppercase">{member.role}</p>
                      {member.email && (
                        <a 
                          href={`mailto:${member.email}`} 
                          className="text-[9px] text-slate-500 hover:text-amber-600 font-mono mt-1.5 block truncate max-w-[150px]"
                          title={member.email}
                        >
                          {member.email}
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 7. Let's Connect Secure Brief Form */}
          <ContactForm prepopulatedQuote={prepopulatedQuote} />
          
        </main>
      )}

      {/* Shared Informative Footer */}
      <Footer />
    </div>
  );
}
