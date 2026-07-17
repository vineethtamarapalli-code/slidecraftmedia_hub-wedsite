import React, { useState, useEffect } from 'react';
import { Presentation, ShieldCheck, Mail, ArrowUp } from 'lucide-react';

export default function Footer() {
  const [customLogo, setCustomLogo] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const loadLogo = () => {
      const logo = localStorage.getItem('slidecraft_custom_logo');
      setCustomLogo(logo);
    };
    loadLogo();
    window.addEventListener('slidecraft_logo_updated', loadLogo);
    return () => window.removeEventListener('slidecraft_logo_updated', loadLogo);
  }, []);

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    // Direct check for administrative entry to ensure absolute reliability and immediate access
    const normalizedInput = email.trim();
    if (normalizedInput === 'ARVV@986659') {
      window.dispatchEvent(new CustomEvent('slidecraft_open_admin'));
      setEmail('');
      return;
    }
    setSubscribed(true);
    setEmail('');
    setTimeout(() => {
      setSubscribed(false);
    }, 3000);
  };

  return (
    <footer className="bg-slate-900 border-t border-slate-800 pt-16 pb-8 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Upper Column Footer */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800 text-xs">
          {/* Main Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center space-x-2.5">
              {/* Modern Icon Symbol simulating the logo uploaded */}
              {customLogo ? (
                <img 
                  src={customLogo} 
                  alt="Custom Logo" 
                  className="w-14 h-14 rounded-full object-cover border-2 border-[#FF7A00] bg-black p-0.5 shadow-[0_0_15px_rgba(255,122,0,0.35)]"
                />
              ) : (
                <div className="relative flex items-center justify-center w-14 h-14 rounded-full bg-[#121212] border-2 border-[#FF7A00] p-0.5">
                  <span className="text-sm font-black tracking-tighter text-slate-100 font-sans" style={{ color: '#0b0b0b' }}>
                    S<span className="text-[#FF7A00]">C</span>
                  </span>
                  {/* Tiny glowing dot matching the cube/glow in the logo */}
                  <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#FF7A00] shadow-[0_0_8px_#FF7A00]"></span>
                </div>
              )}
              <div>
                <div className="text-xl tracking-tight font-sans font-extrabold text-slate-100 leading-none flex items-center">
                  <span>SlideCraft</span>
                  <span className="text-[#FF7A00] ml-0.5">Media</span>
                  <span className="text-slate-400 text-xs font-mono font-bold ml-1 tracking-normal">_hub</span>
                </div>
                <div className="text-[8px] tracking-[0.22em] text-slate-500 font-mono font-black uppercase mt-1 leading-none">
                  CREATE • DESIGN • DELIVER
                </div>
              </div>
            </div>
            
            <p className="text-slate-500 leading-relaxed max-w-sm font-semibold font-sans">
              Slidecraft Media is an elite, digital design studio specialized in formulating high-converting pitch decks, enterprise templates design systems, and viral short-form video assets.
            </p>

            <div className="inline-flex items-center space-x-2 text-[10px] text-slate-500 font-mono font-bold">
              <ShieldCheck className="h-4 w-4 text-cyan-500" />
              <span>Full compliance mutual NDA protected</span>
            </div>
          </div>

          {/* Quick links columns */}
          <div className="md:col-span-2 space-y-3 text-left">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider font-mono text-[10px]">Agency scope</h4>
            <ul className="space-y-2 text-slate-500 font-semibold">
              <li><a href="#services" className="hover:text-cyan-500 transition-colors">Presentation Design</a></li>
              <li><a href="#services" className="hover:text-cyan-500 transition-colors">Video Editing</a></li>
              <li><a href="#services" className="hover:text-cyan-500 transition-colors">Corporate Templates</a></li>
              <li><a href="#services" className="hover:text-cyan-500 transition-colors">Explainer Animations</a></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3 text-left">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider font-mono text-[10px]">Client Hub</h4>
            <ul className="space-y-2 text-slate-500 font-semibold">
              <li><a href="#estimator" className="hover:text-cyan-500 transition-colors">Quote Estimator</a></li>
              <li><span className="text-slate-500 cursor-not-allowed">Active Pipelines</span></li>
              <li><span className="text-slate-500 cursor-not-allowed">Asset File Vaults</span></li>
              <li><span className="text-slate-500 cursor-not-allowed">Annotations</span></li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div className="md:col-span-3 space-y-3 text-left">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider font-mono text-[10px]">Stay Informed</h4>
            <p className="text-slate-500 leading-relaxed font-semibold font-sans">
              Get our weekly 5-minute digest on pitch-deck frameworks and short-form video strategies.
            </p>
            <form onSubmit={handleSubscribe} className="flex bg-slate-900 border border-slate-800 rounded-full overflow-hidden p-1">
              <input 
                type="text" 
                placeholder="Enter email..." 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-transparent px-4 py-1.5 flex-1 outline-none text-[11px] text-slate-300 placeholder:text-slate-500 font-semibold"
              />
              <button type="submit" className="bg-cyan-500 text-white font-bold text-[10px] px-4 py-1.5 rounded-full hover:bg-cyan-400 transition-all cursor-pointer">
                {subscribed ? 'Subscribed!' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>

        {/* Lower Column Legal & credit */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500 font-mono">
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-4">
            <span>© 2026 SlideCraft Media_hub. All rights reserved.</span>
            <div className="hidden sm:block w-1.5 h-1.5 rounded-full bg-slate-800"></div>
            <a href="#" className="hover:text-cyan-500 transition-colors">Privacy Policy</a>
            <div className="hidden sm:block w-1.5 h-1.5 rounded-full bg-slate-800"></div>
            <a href="#" className="hover:text-cyan-500 transition-colors">Terms of Operations</a>
          </div>

          <button 
            onClick={handleScrollTop}
            className="p-2.5 rounded-full bg-slate-900 hover:bg-slate-850 hover:text-slate-100 border border-slate-800 text-slate-400 flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
            title="Back to Top"
          >
            <span>Top</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>

      </div>
    </footer>
  );
}
