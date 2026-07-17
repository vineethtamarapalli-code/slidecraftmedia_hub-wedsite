import React, { useState, useEffect, useRef } from 'react';
import { Trophy, ArrowRight, Video, Calendar, ShieldCheck, MapPin, Award, Smartphone, Laptop, ExternalLink, Globe, Image as ImageIcon, X, ZoomIn, Play, Pause, Search, Sliders, BarChart3, Star, Zap, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SystemSettings, HackathonWinner } from '../types';
import { resolveLargeAssets } from '../lib/indexedDb';

export default function HackathonEvent() {
  const [previewTab, setPreviewTab] = useState<'live' | 'video' | 'mockup'>('live');
  const [selectedWinner, setSelectedWinner] = useState<HackathonWinner | null>(null);
  const [winnerTab, setWinnerTab] = useState<'info' | 'score'>('info');
  const [searchQuery, setSearchQuery] = useState('');
  const [isPlaying, setIsPlaying] = useState(true);
  const [scrollSpeed, setScrollSpeed] = useState(38);
  const [settings, setSettings] = useState<SystemSettings>({
    hackathonRegLink: "https://slidecraft-hackathon-registration-617825977349.asia-southeast1.run.app/",
    hackathonRegStatus: "open",
    hackathonCollegeName: "Lords Institute of Engineering and Technology",
    hackathonCollegeLogo: "",
    hackathonVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-gaming-competition-stage-with-neon-lights-and-spectators-44222-large.mp4",
    hackathonWinners: []
  });

  const [videoError, setVideoError] = useState(false);
  const winnersContainerRef = useRef<HTMLDivElement>(null);

  const loadSettings = () => {
    const saved = localStorage.getItem('slidecraft_global_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const merged = {
          hackathonRegLink: "https://slidecraft-hackathon-registration-617825977349.asia-southeast1.run.app/",
          hackathonRegStatus: "open",
          hackathonCollegeName: "Lords Institute of Engineering and Technology",
          hackathonCollegeLogo: "",
          hackathonVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-gaming-competition-stage-with-neon-lights-and-spectators-44222-large.mp4",
          hackathonWinners: [],
          ...parsed
        };
        setSettings(merged);
        resolveLargeAssets(merged).then(resolved => {
          setSettings(resolved);
        });
      } catch (e) {
        console.error("Failed to load global settings in Hackathon component:", e);
      }
    }
  };

  useEffect(() => {
    loadSettings();
    window.addEventListener('slidecraft_settings_updated', loadSettings);
    return () => {
      window.removeEventListener('slidecraft_settings_updated', loadSettings);
    };
  }, []);

  // Reset video error state if the URL changes
  useEffect(() => {
    setVideoError(false);
  }, [settings.hackathonVideoUrl]);

  // Determine if registration is complete or active based on current time
  const [isExpired, setIsExpired] = useState(false);
  
  useEffect(() => {
    if (settings.hackathonEndDate) {
      const endDateTimeStr = `${settings.hackathonEndDate}T${settings.hackathonEndTime || '23:59:59'}`;
      const endDate = new Date(endDateTimeStr);
      
      const checkExpiry = () => {
        setIsExpired(new Date() > endDate);
      };
      
      checkExpiry();
      const interval = setInterval(checkExpiry, 15000); // Check every 15 seconds
      return () => clearInterval(interval);
    } else {
      setIsExpired(false);
    }
  }, [settings.hackathonEndDate, settings.hackathonEndTime]);

  const winnersList = settings.hackathonWinners || [];
  const shouldAutoScroll = winnersList.length >= 5;

  const filteredWinners = winnersList.filter(winner => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      winner.name.toLowerCase().includes(q) ||
      (winner.collegeName && winner.collegeName.toLowerCase().includes(q)) ||
      (winner.caption && winner.caption.toLowerCase().includes(q))
    );
  });

  return (
    <section 
      id="hackathon-event" 
      className="py-24 bg-slate-900 border-t border-b border-slate-850 relative overflow-hidden"
    >
      {/* Background Decorative Accents */}
      <div className="absolute top-0 right-1/4 w-[400px] h-40 bg-gradient-to-br from-amber-500/10 to-orange-500/5 blur-[120px] pointer-events-none rounded-full z-0" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-40 bg-gradient-to-tr from-cyan-500/5 to-blue-500/5 blur-[120px] pointer-events-none rounded-full z-0" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#11151f_1px,transparent_1px),linear-gradient(to_bottom,#11151f_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_80%,transparent_100%)] opacity-30 pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header Block */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-500/10 border border-amber-500/25 rounded-full text-amber-500 text-[10px] font-mono font-bold uppercase tracking-wider">
            <Trophy className="h-3 w-3" />
            <span>National Tech Challenge Hub</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black font-display text-slate-100 uppercase tracking-tight">
            SLIDECRAFT <span className="text-glow-amber text-[#f0950b]">HACKATHON EVENT</span>
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed font-semibold">
            Experience our proudest milestones, celebration reels, and community archives. Join live or check out outstanding winners.
          </p>
        </div>

        {/* Dynamic Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-20">
          
          {/* Loop Promoter Video Box (Lg: 7 cols) */}
          <div className="lg:col-span-7 bg-slate-950 border-2 border-slate-800 rounded-3xl p-3 sm:p-4 shadow-2xl flex flex-col justify-between overflow-hidden group hover:border-slate-700 transition-all duration-300 relative min-h-[320px] sm:min-h-[400px]">
            <div className="absolute top-4 left-4 z-20 flex items-center space-x-1.5 bg-black/60 backdrop-blur-md border border-slate-800 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
              <span className="text-[9px] font-mono font-bold text-[#f78d00] uppercase tracking-wider">PROMOTIONAL BROADCAST</span>
            </div>

            <div className="flex-1 w-full relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-850">
              {settings.hackathonVideoUrl && !videoError ? (
                <video
                  key={settings.hackathonVideoUrl}
                  src={settings.hackathonVideoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  onError={() => {
                    console.warn("Video playback event warning");
                    if (!settings.hackathonVideoUrl?.startsWith('data:')) {
                      setVideoError(true);
                    }
                  }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-3 bg-slate-900">
                  <Video className="h-10 w-10 text-slate-600" />
                  <p className="text-xs text-slate-400 font-mono">No active promoter stream or video offline</p>
                </div>
              )}
              {/* Subtle visual scanline layout overlay */}
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-slate-950/40 via-transparent to-slate-950/20 mix-blend-multiply" />
            </div>
          </div>

          {/* Hosting Details & Registration status (Lg: 5 cols) */}
          <div className="lg:col-span-5 bg-gradient-to-b from-slate-950 to-slate-950/90 border-2 border-slate-850 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl rounded-full pointer-events-none" />

            {/* Institution Badge header */}
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="h-16 w-16 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center p-2 overflow-hidden shrink-0">
                  {settings.hackathonCollegeLogo ? (
                    <img 
                      src={settings.hackathonCollegeLogo} 
                      alt="College logo" 
                      className="h-full w-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <Trophy className="h-8 w-8 text-[#f0950b]" />
                  )}
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-[#f0950b] uppercase font-black tracking-widest block">HOSTED BY INSTITUTION</span>
                  <h3 className="text-base sm:text-lg font-black text-slate-100 uppercase leading-tight tracking-tight">
                    {settings.hackathonCollegeName}
                  </h3>
                  <div className="flex items-center space-x-1 text-slate-500 text-[10px] font-semibold uppercase">
                    <MapPin className="h-3 w-3 shrink-0 text-slate-600" />
                    <span>Campus Host Authority</span>
                  </div>
                </div>
              </div>

              {/* Status Section Card */}
              <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-450 uppercase font-black tracking-wider">Registration Status</span>
                  {isExpired ? (
                    <span className="px-2.5 py-1 bg-red-500/10 text-red-400 border border-red-500/20 text-[9px] font-mono font-black uppercase tracking-wider rounded-md">
                      ● Complete
                    </span>
                  ) : settings.hackathonRegStatus === 'open' ? (
                    <span className="px-2.5 py-1 bg-green-500/10 text-green-400 border border-green-500/20 text-[9px] font-mono font-black uppercase tracking-wider rounded-md animate-pulse">
                      ● Active & Open
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 bg-red-500/10 text-red-400 border border-red-500/20 text-[9px] font-mono font-black uppercase tracking-wider rounded-md">
                      ● Closed / Locked
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-slate-300 font-bold">
                    {isExpired
                      ? "Registrations for this hackathon cohort are officially complete."
                      : settings.hackathonRegStatus === 'open' 
                        ? "Lock in your seats to represent your department or tech hub!" 
                        : "Registrations are suspended for the current hackathon cohort."}
                  </p>
                  <p className="text-[10px] text-slate-500 font-medium">
                    {isExpired
                      ? "The timeline threshold has passed. Thank you to everyone who registered!"
                      : settings.hackathonRegStatus === 'open' 
                        ? "Team captains must log brief bios, project categories, and tech stack details." 
                        : "We look forward to hosting selected teams on the presentation floor."}
                  </p>
                </div>

                {/* Schedule & Timing Details */}
                {(settings.hackathonStartDate || settings.hackathonEndDate) && (
                  <div className="pt-3 border-t border-slate-850/60 space-y-2 font-mono text-[10px]">
                    <div className="text-slate-450 uppercase font-black tracking-wider mb-1">Hackathon Timeline</div>
                    
                    {settings.hackathonStartDate && (
                      <div className="flex items-center justify-between text-slate-300">
                        <span className="text-slate-500">START DATE:</span>
                        <span className="font-bold">
                          {new Date(settings.hackathonStartDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          {settings.hackathonStartTime && ` @ ${settings.hackathonStartTime}`}
                        </span>
                      </div>
                    )}
                    
                    {settings.hackathonEndDate && (
                      <div className="flex items-center justify-between text-slate-300">
                        <span className="text-slate-500">END DATE:</span>
                        <span className={`font-bold ${isExpired ? 'text-red-400 line-through' : ''}`}>
                          {new Date(settings.hackathonEndDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          {settings.hackathonEndTime && ` @ ${settings.hackathonEndTime}`}
                        </span>
                      </div>
                    )}
                    
                    {isExpired && (
                      <div className="text-center text-[9px] bg-red-950/30 text-red-400 border border-red-900/30 rounded py-1 px-2 font-sans font-bold uppercase tracking-wider mt-1.5">
                        🚨 Timeline Threshold Concluded
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Action button */}
            <div className="pt-6 sm:pt-8 border-t border-slate-900/60">
              {isExpired ? (
                <button
                  disabled
                  className="w-full py-4 bg-slate-950 text-slate-600 border-2 border-slate-900 rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider text-center cursor-not-allowed opacity-60"
                >
                  Registration Closed & Completed
                </button>
              ) : settings.hackathonRegStatus === 'open' && settings.hackathonRegLink ? (
                <a
                  href={settings.hackathonRegLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black border-2 border-black rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider text-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <span>Launch Official Registration Portal</span>
                  <ArrowRight className="h-4.5 w-4.5" />
                </a>
              ) : (
                <button
                  disabled
                  className="w-full py-4 bg-slate-900 text-slate-500 border-2 border-slate-800 rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider text-center cursor-not-allowed opacity-80"
                >
                  Registrations Offline / Closed
                </button>
              )}
              <div className="flex items-center justify-center space-x-1.5 mt-3 text-[10px] font-mono text-slate-500 uppercase">
                <ShieldCheck className="h-3.5 w-3.5 text-slate-600" />
                <span>Verified Secured Link Node</span>
              </div>
            </div>

          </div>
        </div>

        {/* Posters & Event Highlights Section with Interactive Portal Preview Frame */}
        <div className="mb-20 space-y-8 relative z-10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 pb-4 border-b border-slate-850">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-cyan-500 uppercase font-black tracking-widest block">CAMPAIGN MATERIAL & PORTAL PREVIEW</span>
              <h3 className="text-xl sm:text-2xl font-black font-display text-slate-100 uppercase tracking-tight">
                Announcement Posters & App Console
              </h3>
            </div>
            <p className="text-[10px] font-mono text-slate-500">
              Official announcement flyers & interactive preview frame
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left Column: Announcement Posters / Highlights (sm:col-span-5 xl:col-span-4) */}
            <div className="sm:col-span-5 xl:col-span-4 space-y-6">
              {settings.hackathonPosters && settings.hackathonPosters.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  {settings.hackathonPosters.map((poster, index) => (
                    <div 
                      key={index}
                      className="group relative rounded-2xl overflow-hidden bg-slate-950/40 border border-white/10 hover:border-cyan-500/50 shadow-lg aspect-[3/4] transition-all duration-300 transform hover:-translate-y-1"
                    >
                      <img 
                        src={poster} 
                        alt={`Announcement Poster ${index + 1}`}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent opacity-80" />
                      <div className="absolute bottom-4 left-4 right-4 text-left">
                        <span className="text-[9px] font-mono font-bold text-cyan-400 uppercase tracking-widest block mb-1">
                          HIGHLIGHT POSTER {index + 1}
                        </span>
                        <h4 className="text-sm font-black uppercase text-white leading-tight">
                          Official Campaign Announcement
                        </h4>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Fallback Beautiful CSS Digital Posters when none uploaded yet */
                <div className="grid grid-cols-1 gap-4">
                  {/* Poster 1 */}
                  <div className="group relative rounded-2xl overflow-hidden bg-gradient-to-br from-slate-950 to-slate-900 border border-slate-850 hover:border-amber-500/40 shadow-lg aspect-[3/4] p-6 flex flex-col justify-between transition-all duration-300 transform hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent pointer-events-none" />
                    <div className="flex justify-between items-start">
                      <span className="px-2.5 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/25 rounded-full text-[9px] font-mono font-black uppercase tracking-wider">
                        Main Event Flyer
                      </span>
                      <Calendar className="h-4 w-4 text-slate-500" />
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono text-amber-500 font-bold uppercase tracking-widest">SLIDECRAFT 2026</span>
                        <h4 className="text-xl font-black text-slate-100 uppercase tracking-tight leading-tight">
                          Grand Presentation Championship
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-400 font-semibold leading-relaxed">
                        Compete against the brightest minds to craft beautiful slides, high-impact videos, and visual products.
                      </p>
                      <div className="pt-3 border-t border-slate-850 font-mono text-[9px] text-slate-500 uppercase flex justify-between">
                        <span>Prizes: ₹1,50,000+</span>
                        <span>All Departments Open</span>
                      </div>
                    </div>
                  </div>

                  {/* Poster 2 */}
                  <div className="group relative rounded-2xl overflow-hidden bg-gradient-to-br from-slate-950 to-slate-900 border border-slate-850 hover:border-cyan-500/40 shadow-lg aspect-[3/4] p-6 flex flex-col justify-between transition-all duration-300 transform hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent pointer-events-none" />
                    <div className="flex justify-between items-start">
                      <span className="px-2.5 py-0.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 rounded-full text-[9px] font-mono font-black uppercase tracking-wider">
                        Masterclass Schedule
                      </span>
                      <Award className="h-4 w-4 text-slate-500" />
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest">LIVE WEBINAR</span>
                        <h4 className="text-xl font-black text-slate-100 uppercase tracking-tight leading-tight">
                          Interactive Pitch Crafting Workshops
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-400 font-semibold leading-relaxed">
                        Learn how to structure content, pair typography, configure rich gradients, and leverage AI in your development work.
                      </p>
                      <div className="pt-3 border-t border-slate-850 font-mono text-[9px] text-slate-500 uppercase flex justify-between">
                        <span>Speaker: Industry Leads</span>
                        <span>100% Free Entry</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Portal App Console (sm:col-span-7 xl:col-span-8) */}
            <div className="sm:col-span-7 xl:col-span-8 flex flex-col">
              <div className="bg-slate-950/40 backdrop-blur-xl border border-white/10 rounded-3xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden group flex flex-col justify-between hover:border-cyan-500/30 transition-all duration-300 h-full">
                {/* Glowing subtle ambient lighting behind */}
                <div className="absolute -inset-1 bg-gradient-to-br from-cyan-500/20 via-amber-500/10 to-purple-500/20 rounded-3xl blur opacity-40 group-hover:opacity-60 transition-opacity pointer-events-none" />

                {/* Device Header Info bar */}
                <div className="flex justify-between items-center px-4 py-2 border-b border-white/10 bg-slate-950/50 rounded-t-2xl relative z-10">
                  <div className="flex items-center space-x-2">
                    <Laptop className="h-4 w-4 text-cyan-400" />
                    <span className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-wider">PORTAL APP CONSOLE</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                    <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-widest">LIVE APPS</span>
                  </div>
                </div>

                {/* Simulated Screen with Notch and Bezel */}
                <div className="border border-white/10 rounded-2xl bg-slate-950/50 backdrop-blur-md overflow-hidden relative shadow-inner flex flex-col mt-2 flex-1 min-h-[340px]">
                  {/* Browser Chrome Top Controls */}
                  <div className="bg-slate-950/80 px-4 py-2 flex items-center justify-between z-20 shrink-0 select-none border-b border-white/5">
                    <div className="flex items-center space-x-1.5">
                      <div className="w-2 h-2 rounded-full bg-red-500/80" />
                      <div className="w-2 h-2 rounded-full bg-amber-500/80" />
                      <div className="w-2 h-2 rounded-full bg-emerald-500/80" />
                    </div>
                    <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                      SLIDECRAFT REGISTRATION
                    </span>
                    <div className="w-6" /> {/* Balance spacer */}
                  </div>

                  {/* Browser simulated Address Bar */}
                  <div className="bg-slate-900/40 border-b border-white/5 px-3 py-2 flex items-center justify-between space-x-2 shrink-0">
                    <div className="flex-1 bg-slate-950/60 border border-white/5 rounded-md px-3 py-1 flex items-center space-x-2 min-w-0">
                      <Globe className="h-3 w-3 text-cyan-400 shrink-0" />
                      <span className="text-[9px] font-mono text-slate-400 truncate select-all">
                        {settings.hackathonRegLink || "slidecraft-hackathon-reg..."}
                      </span>
                    </div>
                    <a 
                      href={settings.hackathonRegLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-all shrink-0"
                      title="Open registration page in new tab"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  {/* Device Content Area */}
                  <div className="flex-1 relative bg-slate-950/40 overflow-hidden flex flex-col min-h-0">
                    {previewTab === 'live' && settings.hackathonRegLink ? (
                      <div className="w-full h-full relative">
                        {/* Live interactive iframe */}
                        <iframe 
                          src={settings.hackathonRegLink}
                          title="Hackathon Registration Live Preview"
                          className="w-full h-full border-0"
                          sandbox="allow-scripts allow-forms allow-same-origin"
                          referrerPolicy="no-referrer"
                        />
                        {/* Overlay reminder that it is interactive */}
                        <div className="absolute bottom-2 left-2 right-2 bg-slate-950/90 border border-white/10 px-3 py-1.5 rounded-lg flex items-center justify-between text-[9px] font-mono text-slate-400 backdrop-blur-md">
                          <span>☝️ Scroll &amp; Register inside frame!</span>
                          <span className="text-cyan-400 font-bold animate-pulse">INTERACTIVE</span>
                        </div>
                      </div>
                    ) : previewTab === 'video' ? (
                      <div className="w-full h-full relative bg-slate-950/60 flex flex-col justify-between p-4 text-center min-h-0">
                        {settings.hackathonVideoUrl && !videoError ? (
                          <div className="flex-1 w-full relative rounded-xl overflow-hidden border border-white/5 bg-slate-950/40 min-h-0">
                            <video
                              key={settings.hackathonVideoUrl}
                              src={settings.hackathonVideoUrl}
                              autoPlay
                              loop
                              muted
                              playsInline
                              preload="auto"
                              className="w-full h-full object-cover"
                            />
                            {/* Ambient overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/20 pointer-events-none" />
                          </div>
                        ) : (
                          <div className="flex-1 flex flex-col items-center justify-center p-4 text-center space-y-2 min-h-0">
                            <Video className="h-8 w-8 text-slate-600 animate-pulse" />
                            <p className="text-[10px] text-slate-400 font-mono">No active video broadcast stream</p>
                          </div>
                        )}
                        <div className="mt-2 text-center shrink-0">
                          <h5 className="text-[11px] font-black uppercase text-slate-200">Interactive Promo Broadcast</h5>
                          <p className="text-[9px] text-slate-500 font-mono mt-0.5">Teaser for the Lords Presentation Arena</p>
                        </div>
                      </div>
                    ) : (
                      /* Mockup view showing beautiful active registration form visual */
                      <div className="w-full h-full p-4 flex flex-col justify-between bg-gradient-to-b from-slate-900/90 to-slate-950/95 font-sans text-left overflow-y-auto min-h-0">
                        <div className="space-y-4">
                          {/* App Brand Header */}
                          <div className="flex items-center space-x-2 pb-3 border-b border-white/5">
                            {settings.hackathonCollegeLogo ? (
                              <img src={settings.hackathonCollegeLogo} className="h-5 w-5 object-contain rounded" alt="College Logo" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="h-5 w-5 rounded bg-amber-500/10 flex items-center justify-center border border-amber-500/30">
                                <Trophy className="h-2.5 w-2.5 text-amber-500" />
                              </div>
                            )}
                            <div>
                              <span className="text-[8px] font-black font-mono text-cyan-400 uppercase tracking-widest block leading-none">REGISTRATION PORTAL</span>
                              <span className="text-[10px] font-black text-slate-200 uppercase leading-none truncate block mt-0.5">
                                {settings.hackathonCollegeName || "SlideCraft 2026"}
                              </span>
                            </div>
                          </div>

                          {/* App Body Content mock fields */}
                          <div className="space-y-3">
                            <div className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-1">
                              <span className="text-[8px] font-mono text-amber-500 font-bold block uppercase leading-none">Active Phase</span>
                              <h6 className="text-[11px] font-black text-slate-100 uppercase leading-none">Grand Presentation Championship</h6>
                              <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">Registrations are currently active and processed in real-time.</p>
                            </div>

                            <div className="space-y-2">
                              <label className="text-[9px] font-mono text-slate-400 uppercase font-black block leading-none">Leader Name / Representative</label>
                              <div className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 font-mono">
                                e.g. Bhavani Sai R.
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-2">
                                <label className="text-[9px] font-mono text-slate-400 uppercase font-black block leading-none">Academic Year</label>
                                <div className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 font-mono">
                                  3rd Year (B.Tech)
                                </div>
                              </div>
                              <div className="space-y-2">
                                <label className="text-[9px] font-mono text-slate-400 uppercase font-black block leading-none">Team Size</label>
                                <div className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 font-mono">
                                  3 Members
                                </div>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <label className="text-[9px] font-mono text-slate-400 uppercase font-black block leading-none">Project Focus Area</label>
                              <div className="flex gap-2">
                                <span className="px-2.5 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded text-xs font-mono">Web App</span>
                                <span className="px-2.5 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded text-xs font-mono">Slide Deck</span>
                                <span className="px-2.5 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded text-xs font-mono">Pitch Video</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-white/5 mt-2 space-y-2">
                          <a 
                            href={settings.hackathonRegLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-black border border-black rounded-lg text-[10px] font-black uppercase tracking-wider text-center flex items-center justify-center space-x-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                          >
                            <span>Submit Registration</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </a>
                          <span className="text-[8px] font-mono text-slate-500 block text-center uppercase tracking-wider">🔒 Secured with TLS 1.3 Encryption</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Browser Status Footer */}
                  <div className="bg-slate-950 py-1.5 px-4 flex justify-between items-center text-[9px] font-mono text-slate-500 border-t border-white/5 shrink-0">
                    <span>STATUS: READY</span>
                    <span>HTTPS SECURED</span>
                  </div>
                </div>

                {/* Interactive Console Controls beneath */}
                <div className="mt-2.5 grid grid-cols-3 gap-1 bg-white/5 backdrop-blur-md border border-white/10 p-1 rounded-xl shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewTab('live')}
                    className={`py-2 px-2 rounded-lg text-[10px] font-bold uppercase transition-all flex flex-col items-center gap-1 cursor-pointer ${
                      previewTab === 'live' 
                        ? 'bg-cyan-500 text-black shadow-md' 
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Laptop className="h-4 w-4" />
                    <span>Live Portal</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPreviewTab('video')}
                    className={`py-2 px-2 rounded-lg text-[10px] font-bold uppercase transition-all flex flex-col items-center gap-1 cursor-pointer ${
                      previewTab === 'video' 
                        ? 'bg-amber-500 text-black shadow-md' 
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Video className="h-4 w-4" />
                    <span>Promo Video</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPreviewTab('mockup')}
                    className={`py-2 px-2 rounded-lg text-[10px] font-bold uppercase transition-all flex flex-col items-center gap-1 cursor-pointer ${
                      previewTab === 'mockup' 
                        ? 'bg-purple-500 text-black shadow-md' 
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <ImageIcon className="h-4 w-4" />
                    <span>Mock Screen</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Championship Gallery Banner / Leaderboard (Scrol Right-to-Left) */}
        <div className="space-y-8 relative z-10">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 pb-4 border-b border-slate-850">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-amber-500 uppercase font-black tracking-widest block">HACKATHON REEL GALLERY</span>
              <h3 className="text-xl sm:text-2xl font-black font-display text-slate-100 uppercase tracking-tight">
                Champions & Innovation Highlights
              </h3>
            </div>
            <div className="text-[10px] font-mono text-slate-400 bg-slate-950 px-3.5 py-1.5 rounded-lg border border-slate-850">
              🏆 {filteredWinners.length} Teams Filtered
            </div>
          </div>

          {/* New Feature: Glassmorphic Innovation Analytics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-slate-950/40 backdrop-blur-md border border-white/5 rounded-3xl p-5 relative overflow-hidden group hover:border-amber-500/20 transition-all duration-350">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 blur-[40px] rounded-full pointer-events-none" />
              <div className="flex items-center gap-4">
                <div className="bg-amber-500/10 p-3 rounded-2xl text-amber-400 border border-amber-500/20 group-hover:scale-110 transition-transform duration-300">
                  <Zap className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-400 uppercase font-bold tracking-widest block">DEVELOPMENT SPEED</span>
                  <p className="text-lg font-black text-slate-100 font-display">120+ Hours R&D</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-950/40 backdrop-blur-md border border-white/5 rounded-3xl p-5 relative overflow-hidden group hover:border-cyan-500/20 transition-all duration-350">
              <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 blur-[40px] rounded-full pointer-events-none" />
              <div className="flex items-center gap-4">
                <div className="bg-cyan-500/10 p-3 rounded-2xl text-cyan-400 border border-cyan-500/20 group-hover:scale-110 transition-transform duration-300">
                  <Cpu className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-400 uppercase font-bold tracking-widest block">INNOVATION SCORE</span>
                  <p className="text-lg font-black text-slate-100 font-display">9.87 / 10.00 Rating</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-950/40 backdrop-blur-md border border-white/5 rounded-3xl p-5 relative overflow-hidden group hover:border-purple-500/20 transition-all duration-350">
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 blur-[40px] rounded-full pointer-events-none" />
              <div className="flex items-center gap-4">
                <div className="bg-purple-500/10 p-3 rounded-2xl text-purple-400 border border-purple-500/20 group-hover:scale-110 transition-transform duration-300">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-400 uppercase font-bold tracking-widest block">ESTIMATED IMPACT</span>
                  <p className="text-lg font-black text-slate-100 font-display">Elite MVP Tier</p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Control Dashboard Panel (Glassmorphism) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/60 backdrop-blur-xl border border-white/10 rounded-3xl p-4 sm:p-5">
            {/* Search Input Filter */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search champions or colleges..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-white/10 rounded-2xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500/50 transition-all font-mono"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Play / Pause Toggle Button */}
            <div className="flex items-center justify-between md:justify-center gap-4">
              <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider">Auto Scroll:</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase border transition-all cursor-pointer ${
                    isPlaying && !searchQuery
                      ? 'bg-amber-500/20 border-amber-500/30 text-amber-400 hover:bg-amber-500/30' 
                      : 'bg-slate-950/60 border-white/10 text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                  disabled={!!searchQuery}
                  title={searchQuery ? "Disable filters first to play scroll" : "Pause or play the scrolling highlights"}
                >
                  {isPlaying && !searchQuery ? (
                    <>
                      <Pause className="h-3.5 w-3.5 animate-pulse" />
                      <span>Live Scrolling</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>Static View</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Marquee Speed Slider */}
            <div className="flex items-center gap-3">
              <Sliders className="h-4 w-4 text-amber-500 shrink-0" />
              <div className="flex-1 flex items-center gap-2">
                <span className="text-[9px] font-mono text-slate-400 font-bold uppercase shrink-0">Fast</span>
                <input
                  type="range"
                  min="15"
                  max="65"
                  value={scrollSpeed}
                  onChange={(e) => setScrollSpeed(Number(e.target.value))}
                  disabled={!!searchQuery || !isPlaying}
                  className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-950 rounded-lg appearance-none disabled:opacity-30"
                />
                <span className="text-[9px] font-mono text-slate-400 font-bold uppercase shrink-0">Slow</span>
              </div>
            </div>
          </div>

          {filteredWinners.length > 0 ? (
            <div className="relative overflow-hidden w-full py-2">
              
              {/* Fade masks only active on auto-scrolling marquee */}
              {shouldAutoScroll && !searchQuery && isPlaying && (
                <>
                  <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-r from-slate-900 to-transparent z-10 pointer-events-none" />
                  <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-l from-slate-900 to-transparent z-10 pointer-events-none" />
                </>
              )}

              <div 
                ref={winnersContainerRef}
                style={{
                  animationPlayState: (isPlaying && !searchQuery) ? 'running' : 'paused',
                  animationDuration: `${scrollSpeed}s`
                }}
                className={`flex gap-6 w-max ${
                  shouldAutoScroll && !searchQuery && isPlaying
                    ? 'animate-marquee-ltr py-2' 
                    : 'justify-center mx-auto flex-wrap'
                }`}
              >
                {/* Loop render double/triple content for seamless auto scroll marquee if shouldAutoScroll */}
                {(shouldAutoScroll && !searchQuery && isPlaying
                  ? [...filteredWinners, ...filteredWinners, ...filteredWinners, ...filteredWinners] 
                  : filteredWinners
                ).map((winner, idx) => (
                  <div
                    key={`${winner.id}-${idx}`}
                    onClick={() => {
                      setSelectedWinner(winner);
                      setWinnerTab('info');
                    }}
                    className="w-[300px] sm:w-[350px] bg-slate-900/40 backdrop-blur-xl border border-white/10 hover:border-amber-500/50 rounded-[32px] p-5 flex flex-col justify-between shrink-0 group transition-all duration-500 transform hover:-translate-y-2 shadow-2xl hover:shadow-[0_20px_50px_rgba(240,149,11,0.18)] relative overflow-hidden cursor-pointer"
                  >
                    {/* Glowing Accent Aura behind each card */}
                    <div className="absolute top-0 right-0 w-36 h-36 bg-amber-500/10 blur-[80px] rounded-full pointer-events-none group-hover:bg-amber-500/20 transition-all duration-500" />
                    <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-cyan-500/5 blur-[60px] rounded-full pointer-events-none" />

                    {/* Winner image box */}
                    <div className="relative h-[360px] sm:h-[400px] w-full rounded-3xl overflow-hidden bg-slate-950 border border-white/10 shadow-2xl">
                      <img
                        src={winner.photoUrl}
                        alt={winner.name}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 filter brightness-[1.05] contrast-[1.02]"
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Interactive Zoom Indicator Overlay on Hover */}
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-all duration-300 z-10 pointer-events-none">
                        <div className="bg-slate-900/95 border border-white/20 px-4 py-2 rounded-full text-amber-400 shadow-2xl flex items-center gap-2 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                          <ZoomIn className="h-4 w-4 animate-pulse" />
                          <span className="text-[10px] font-mono tracking-widest font-black uppercase">Expand Photo</span>
                        </div>
                      </div>

                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/30 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-85" />
                      
                      {/* Top ribbon: Team College logo emblem */}
                      {winner.collegeLogoUrl && (
                        <div className="absolute top-3.5 left-3.5 bg-slate-900/90 backdrop-blur-lg border border-white/15 rounded-2xl p-1.5 flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-105 z-10">
                          <img 
                            src={winner.collegeLogoUrl} 
                            alt="College logo" 
                            className="h-7 w-7 object-contain bg-slate-950 p-1 rounded-xl border border-white/5"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}

                      {/* Top Right Ribbon: Rank / Champion Badge */}
                      <div className="absolute top-3.5 right-3.5 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-slate-950 font-mono font-black text-[9px] uppercase px-3 py-1.5 rounded-full shadow-[0_4px_12px_rgba(245,158,11,0.35)] border border-amber-300 flex items-center space-x-1.5 tracking-wider transition-all duration-300 group-hover:shadow-[0_4px_20px_rgba(245,158,11,0.5)] z-10">
                        <Award className="h-3 w-3 animate-bounce" />
                        <span>CHAMPION</span>
                      </div>

                      {/* Competition Title Overlay Tag */}
                      <div className="absolute top-16 left-3.5 bg-cyan-500/20 backdrop-blur-md border border-cyan-500/30 text-cyan-300 font-mono text-[8px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md z-10">
                        🏆 National Challenge
                      </div>

                      {/* Glassmorphism Bottom Card: Name, College, and Quote Caption */}
                      <div className="absolute bottom-3.5 left-3.5 right-3.5 bg-slate-950/70 backdrop-blur-md border border-white/10 rounded-2xl p-4 text-left space-y-2.5 shadow-2xl transition-all duration-300 hover:bg-slate-950/80">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <Trophy className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                            <span className="text-[9px] font-mono text-amber-400 font-extrabold uppercase tracking-widest">Grand Winner</span>
                          </div>
                          
                          <h4 className="text-sm sm:text-base font-black uppercase text-white tracking-tight line-clamp-1 group-hover:text-amber-400 transition-colors">
                            {winner.name}
                          </h4>
                          
                          <p className="text-[10px] font-mono text-slate-300 uppercase tracking-wide opacity-90">
                            {winner.collegeName}
                          </p>
                        </div>

                        {/* Quote/Caption inside glass block */}
                        <div className="pt-2.5 border-t border-white/10 relative">
                          <span className="absolute -top-1.5 left-0 text-2xl font-serif text-amber-500/30 pointer-events-none">“</span>
                          <p className="text-[11px] text-slate-200 leading-relaxed font-semibold italic pl-3">
                            {winner.caption}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          ) : (
            <div className="text-center py-16 bg-slate-950 border border-white/10 rounded-3xl max-w-lg mx-auto">
              <Trophy className="h-10 w-10 text-slate-700 mx-auto mb-3" />
              <p className="text-xs font-black uppercase text-slate-400 tracking-wider">No active champions roster published</p>
              <p className="text-[10px] text-slate-500 mt-1 font-semibold leading-relaxed max-w-xs mx-auto">
                Once the administrative coordinators load team photos and stats in the Admin Panel, they will populate here instantly!
              </p>
            </div>
          )}

        </div>

      </div>

      {/* Lightbox Image Preview Modal */}
      <AnimatePresence>
        {selectedWinner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-2xl"
            onClick={() => setSelectedWinner(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="relative max-w-4xl w-full bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-[40px] p-6 sm:p-8 md:p-10 shadow-[0_30px_70px_rgba(0,0,0,0.8)] flex flex-col md:flex-row gap-6 md:gap-8 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Glowing decorative background bubbles */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 blur-[120px] rounded-full pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />

              {/* Close Button */}
              <button
                onClick={() => setSelectedWinner(null)}
                className="absolute top-5 right-5 z-20 bg-slate-950/80 hover:bg-slate-900 border border-white/10 text-slate-400 hover:text-white p-3 rounded-full transition-all duration-200 cursor-pointer hover:rotate-90"
                aria-label="Close Preview"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Left Side: Rich Large Image view */}
              <div className="w-full md:w-1/2 relative rounded-[28px] overflow-hidden bg-slate-950 border border-white/10 shadow-2xl flex items-center justify-center min-h-[300px] sm:min-h-[400px] max-h-[50vh] md:max-h-[65vh]">
                <img
                  src={selectedWinner.photoUrl}
                  alt={selectedWinner.name}
                  className="w-full h-full object-contain max-h-[50vh] md:max-h-[65vh] select-none"
                  referrerPolicy="no-referrer"
                />
                
                {selectedWinner.collegeLogoUrl && (
                  <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-md border border-white/10 rounded-2xl p-2.5 flex items-center justify-center shadow-lg">
                    <img 
                      src={selectedWinner.collegeLogoUrl} 
                      alt="College logo" 
                      className="h-9 w-9 object-contain bg-slate-950 p-1 rounded-xl"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
              </div>

              {/* Right Side: Showcase Metadata */}
              <div className="w-full md:w-1/2 flex flex-col justify-between space-y-6 relative z-10 text-left">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-mono font-black text-[10px] uppercase px-3.5 py-1.5 rounded-full shadow-md border border-amber-300 tracking-wider flex items-center gap-1">
                      <Award className="h-3 w-3" />
                      Grand Presentation Champion
                    </span>
                    <span className="bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-mono text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                      NATIONAL CHALLENGE
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-2xl sm:text-3xl font-black font-display text-[#ff9700] uppercase tracking-tight leading-none">
                      {selectedWinner.name}
                    </h3>
                    <p className="text-xs font-mono text-cyan-400 uppercase tracking-widest font-semibold flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {selectedWinner.collegeName || "Elite Academic Institution"}
                    </p>
                  </div>

                  <div className="h-px bg-white/10" />

                  {/* Switcher Tab */}
                  <div className="flex bg-slate-950/80 p-1 rounded-2xl border border-white/10">
                    <button
                      onClick={() => setWinnerTab('info')}
                      className={`flex-1 py-2 text-[10px] font-mono font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                        winnerTab === 'info'
                          ? 'bg-amber-500 text-slate-950 shadow-md'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      🏆 Champion Speech
                    </button>
                    <button
                      onClick={() => setWinnerTab('score')}
                      className={`flex-1 py-2 text-[10px] font-mono font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                        winnerTab === 'score'
                          ? 'bg-amber-500 text-slate-950 shadow-md'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      📊 Judges Scorecard
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    {winnerTab === 'info' ? (
                      <motion.div
                        key="info-tab"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-2"
                      >
                        <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest block">CHAMPIONS SPEECH & CAPTION</span>
                        <div className="bg-white/5 backdrop-blur-md border border-white/5 rounded-2xl p-5 relative">
                          <span className="absolute top-2 left-3 text-4xl font-serif text-amber-500/20 pointer-events-none">“</span>
                          <p className="text-sm text-slate-200 leading-relaxed font-semibold italic pl-5">
                            {selectedWinner.caption}
                          </p>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="score-tab"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-3.5"
                      >
                        <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest block">CRITERIA SCORING REPORT</span>
                        
                        <div className="space-y-2.5 bg-slate-950/50 backdrop-blur-md border border-white/5 rounded-2xl p-4">
                          {/* Rating Row 1 */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px] font-mono font-bold">
                              <span className="text-slate-300">💡 IDEA & INNOVATION</span>
                              <span className="text-amber-400">9.9 / 10.0</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                              <div className="h-full bg-amber-500 rounded-full shadow-[0_0_10px_#f59e0b]" style={{ width: '99%' }} />
                            </div>
                          </div>

                          {/* Rating Row 2 */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px] font-mono font-bold">
                              <span className="text-slate-300">⚙️ TECHNICAL EXECUTION</span>
                              <span className="text-cyan-400">9.8 / 10.0</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                              <div className="h-full bg-cyan-500 rounded-full shadow-[0_0_10px_#06b6d4]" style={{ width: '98%' }} />
                            </div>
                          </div>

                          {/* Rating Row 3 */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px] font-mono font-bold">
                              <span className="text-slate-300">🎨 PRESENTATION & DECK DESIGN</span>
                              <span className="text-purple-400">9.7 / 10.0</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                              <div className="h-full bg-purple-500 rounded-full shadow-[0_0_10px_#a855f7]" style={{ width: '97%' }} />
                            </div>
                          </div>

                          {/* Rating Row 4 */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px] font-mono font-bold">
                              <span className="text-slate-300">🚀 VIABILITY & COMMUNITY IMPACT</span>
                              <span className="text-emerald-400">9.6 / 10.0</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                              <div className="h-full bg-emerald-500 rounded-full shadow-[0_0_10px_#10b981]" style={{ width: '96%' }} />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Footer specs inside preview block */}
                <div className="pt-4 border-t border-white/5 flex items-center justify-between text-slate-500 text-[10px] font-mono">
                  <span>SLIDECRAFT HACKATHON v1.2.0</span>
                  <span>VERIFIED RECORD</span>
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
