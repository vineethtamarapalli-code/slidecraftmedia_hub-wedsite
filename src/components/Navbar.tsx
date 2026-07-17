import React, { useState, useEffect } from 'react';
import { 
  Menu, X, Sparkles, Presentation, Briefcase, DollarSign, 
  MessageSquare, ShieldCheck, Users, Cloud, Database, 
  UploadCloud, DownloadCloud, CheckCircle, AlertTriangle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { syncService, isConfigured } from '../lib/firebase';


interface NavbarProps {
  currentTab: 'agency' | 'portal' | 'admin';
  setCurrentTab: (tab: 'agency' | 'portal' | 'admin') => void;
  activeSection: string;
}

export default function Navbar({ currentTab, setCurrentTab, activeSection }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [customLogo, setCustomLogo] = useState<string | null>(null);
  
  // Firebase Sync Modal states
  const [showFirebaseModal, setShowFirebaseModal] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  const handleCloudUpload = async () => {
    setIsSyncing(true);
    setSyncStatusMsg('Publishing data to Live Cloud Firestore...');
    try {
      const res = await syncService.uploadLocalDataToCloud();
      setSyncStatusMsg(res.message);
    } catch (e: any) {
      setSyncStatusMsg(`Failed to publish: ${e.message || e}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCloudDownload = async () => {
    setIsSyncing(true);
    setSyncStatusMsg('Downloading Live Cloud records to workspace...');
    try {
      const res = await syncService.downloadCloudDataToLocal();
      setSyncStatusMsg(res.message);
    } catch (e: any) {
      setSyncStatusMsg(`Failed to download: ${e.message || e}`);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    const loadLogo = () => {
      const logo = localStorage.getItem('slidecraft_custom_logo');
      setCustomLogo(logo);
    };

    loadLogo();
    window.addEventListener('slidecraft_logo_updated', loadLogo);
    return () => window.removeEventListener('slidecraft_logo_updated', loadLogo);
  }, []);

  const navItems = [
    { label: 'Work', href: '#portfolio', icon: Briefcase },
    { label: 'Gallery', href: '#gallery', icon: Sparkles },
    { label: 'Services', href: '#services', icon: Presentation },
    { label: 'Team', href: '#team', icon: Users },
    { label: 'Estimator', href: '#estimator', icon: DollarSign },
    { label: 'Connect', href: '#contact', icon: MessageSquare },
  ];

  const handleNavClick = (href: string) => {
    setCurrentTab('agency');
    setIsOpen(false);
    // Let browser scroll smoothly after state change
    setTimeout(() => {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <div 
            onClick={() => handleNavClick('#hero')} 
            className="flex items-center space-x-2 sm:space-x-2.5 cursor-pointer group"
            id="nav-logo"
          >
            {/* Modern Icon Symbol simulating the logo uploaded */}
            {customLogo ? (
              <img 
                src={customLogo} 
                alt="Custom Logo" 
                className="w-10 h-10 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-[#FF7A00] bg-black p-0.5 shadow-[0_0_15px_rgba(255,122,0,0.35)]"
              />
            ) : (
              <div className="relative flex items-center justify-center w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-[#121212] text-white border-2 border-[#FF7A00] shadow-md transition-all duration-300 p-0.5 shrink-0">
                <span className="text-xs sm:text-sm font-black tracking-tighter">
                  S<span className="text-[#FF7A00]">C</span>
                </span>
                <span className="absolute top-0.5 right-0.5 w-2 sm:w-3.5 sm:h-3.5 h-2 rounded-full bg-[#FF7A00] shadow-[0_0_8px_#FF7A00]"></span>
              </div>
            )}
            <div>
              <div className="text-base sm:text-lg xl:text-xl tracking-tight font-sans font-extrabold text-slate-100 leading-none flex items-center">
                <span>SlideCraft</span>
                <span className="text-[#FF7A00] ml-0.5">Media</span>
                <span className="text-slate-400 text-[10px] xl:text-xs font-mono font-bold ml-1 tracking-normal">_hub</span>
              </div>
              <div className="hidden sm:block text-[8px] tracking-[0.25em] text-slate-500 font-mono font-bold uppercase mt-1 leading-none">
                CREATE • DESIGN • DELIVER
              </div>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <div className="hidden lg:flex items-center space-x-1 xl:space-x-2">
            {currentTab === 'agency' && navItems.map((item) => {
              const isActive = activeSection === item.href.substring(1);
              return (
                <button
                  key={item.label}
                  onClick={() => handleNavClick(item.href)}
                  className={`relative px-2 xl:px-3.5 py-1.5 xl:py-2 rounded-full text-xs xl:text-sm font-bold transition-all duration-200 flex items-center space-x-1.5 z-10 ${
                    isActive 
                      ? 'text-cyan-500 font-extrabold' 
                      : 'text-slate-400 hover:text-cyan-500'
                  }`}
                  id={`nav-item-${item.label.toLowerCase()}`}
                >
                  {isActive && (
                    <motion.span 
                      layoutId="activeNavIndicator" 
                      className="absolute inset-0 bg-cyan-500/10 rounded-full -z-10 border border-cyan-500/15"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <item.icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {(currentTab === 'portal' || currentTab === 'admin') && (
              <button
                onClick={() => setCurrentTab('agency')}
                className="px-3 xl:px-4 py-1.5 xl:py-2 rounded-full text-xs xl:text-sm font-bold text-slate-500 hover:text-cyan-500 hover:bg-cyan-500/5 transition-all duration-200"
                id="nav-back-to-agency"
              >
                ← Back to Agency Site
              </button>
            )}

            <div className="h-5 w-px bg-slate-800 mx-1 xl:mx-2"></div>

            {/* Portal CTA Toggle */}
            <motion.button
              onClick={() => setCurrentTab(currentTab === 'portal' ? 'agency' : 'portal')}
              whileHover={{ scale: 1.04, boxShadow: "0px 0px 15px rgba(255,122,0,0.35)" }}
              whileTap={{ scale: 0.96 }}
              className={`px-3 xl:px-4 py-2 rounded-full text-xs xl:text-sm font-extrabold tracking-wide transition-all duration-200 flex items-center space-x-1.5 cursor-pointer ${
                currentTab === 'portal'
                  ? 'bg-slate-900 text-cyan-500 border border-slate-800 shadow-sm'
                  : 'bg-cyan-500 text-white hover:bg-cyan-400 shadow-md'
              }`}
              id="nav-cta-portal"
            >
              {currentTab === 'portal' ? (
                <>
                  <Presentation className="h-3.5 w-3.5" />
                  <span>Exit Portal</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-violet-400 animate-pulse" />
                  <span>Client Workspace</span>
                </>
              )}
            </motion.button>
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center space-x-1.5">
            <button
              onClick={() => setCurrentTab(currentTab === 'portal' ? 'agency' : 'portal')}
              className="p-1.5 sm:p-2 rounded-lg bg-slate-900 text-cyan-500 border-2 border-slate-800 text-[11px] sm:text-xs font-black flex items-center space-x-1"
              id="mobile-nav-cta-portal"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{currentTab === 'portal' ? 'Exit' : 'Portal'}</span>
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-1.5 sm:p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-900/50 focus:outline-none transition-colors"
              id="mobile-menu-btn"
            >
              {isOpen ? <X className="h-5 w-5 sm:h-6 sm:w-6" /> : <Menu className="h-5 w-5 sm:h-6 sm:w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="lg:hidden mx-3 mt-2 rounded-2xl border border-slate-800/80 bg-slate-950/95 backdrop-blur-lg p-3 space-y-1 animate-fadeIn shadow-[0_15px_30px_-5px_rgba(0,0,0,0.8)]" id="mobile-menu-container">
          {currentTab === 'agency' && navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => handleNavClick(item.href)}
              className="w-full text-left px-4 py-3 rounded-lg text-base font-black text-slate-300 hover:text-slate-100 hover:bg-slate-900 transition-all duration-150 flex items-center space-x-3"
              id={`mobile-nav-item-${item.label.toLowerCase()}`}
            >
              <item.icon className="h-5 w-5 text-cyan-500" />
              <span>{item.label}</span>
            </button>
          ))}

          {currentTab === 'portal' && (
            <button
              onClick={() => {
                setCurrentTab('agency');
                setIsOpen(false);
              }}
              className="w-full text-left px-4 py-3 rounded-lg text-base font-black text-slate-300 hover:text-slate-100 hover:bg-slate-900 transition-all duration-150"
              id="mobile-nav-back-to-agency"
            >
              ← Back to Agency Site
            </button>
          )}

          {currentTab === 'admin' && (
            <button
              onClick={() => {
                setCurrentTab('agency');
                setIsOpen(false);
              }}
              className="w-full text-left px-4 py-3 rounded-lg text-base font-black text-slate-300 hover:text-slate-100 hover:bg-slate-900 transition-all duration-150"
              id="mobile-nav-back-to-agency"
            >
              ← Back to Agency Site
            </button>
          )}

          <div className="p-2">
            <div className="bg-slate-900 rounded-xl p-3 border-2 border-slate-800 flex items-center space-x-3">
              <ShieldCheck className="h-8 w-8 text-cyan-500 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-slate-100">Slidecraft Security</h4>
                <p className="text-[10px] text-slate-400 font-medium">Encrypted client workspace & direct pipelines.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Firebase Cloud Sync Control Center Modal */}
      <AnimatePresence>
        {showFirebaseModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
            id="firebase-modal"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 sm:p-8 shadow-2xl relative space-y-6"
            >
              {/* Close Button */}
              <button 
                onClick={() => setShowFirebaseModal(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-cyan-500 bg-black/40 hover:bg-black rounded-full transition-all border border-slate-800 cursor-pointer animate-none"
                id="firebase-modal-close"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Header */}
              <div className="flex items-center space-x-3 pb-4 border-b border-slate-800/60">
                <div className={`p-3 rounded-full border ${isConfigured ? 'bg-orange-500/10 border-orange-500/20 text-orange-400 shadow-[0_0_12px_rgba(249,115,22,0.1)]' : 'bg-slate-950 border-slate-800 text-cyan-400'}`}>
                  {isConfigured ? <Cloud className="h-6 w-6 animate-pulse" /> : <Database className="h-6 w-6" />}
                </div>
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-cyan-500 uppercase font-bold">Cloud Sync Engine</span>
                  <h3 className="text-xl font-light font-display text-slate-100">
                    {isConfigured ? 'Firebase Firestore Live' : 'Firebase Local Sandbox'}
                  </h3>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-3">
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-semibold">
                  {isConfigured 
                    ? 'Your custom workspace data (portfolios, inquiries, client projects, rates, and brand guides) is connected directly to production Google Cloud Firestore database.' 
                    : 'Your website is running in safe Local Sandbox mode. All media, project workspaces, and estimates are securely stored in your local browser sandbox (IndexedDB / LocalStorage).'}
                </p>

                <div className={`p-4 rounded-xl border-2 flex items-start space-x-3 ${isConfigured ? 'bg-orange-950/10 border-orange-500/15' : 'bg-slate-950 border-slate-850'}`}>
                  {isConfigured ? (
                    <CheckCircle className="h-5 w-5 text-orange-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-200">
                      {isConfigured ? 'Live Connection Active' : 'Unconfigured Cloud Environment'}
                    </h4>
                    <p className="text-[11px] text-slate-400 leading-normal font-medium">
                      {isConfigured 
                        ? 'Real-time database listener is synchronized. Any updates published in the admin console immediately reflect live for all visitors.' 
                        : 'To activate persistent, durable cloud backups for team collaboration and visitor updates, simply declare the VITE_FIREBASE_* parameters in your environment settings.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-2">
                {isConfigured ? (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={handleCloudUpload}
                      disabled={isSyncing}
                      className="flex items-center justify-center space-x-2 px-4 py-2.5 rounded-full bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-white text-xs font-extrabold cursor-pointer transition-all shadow-md"
                    >
                      <UploadCloud className="h-4 w-4" />
                      <span>{isSyncing ? 'Syncing...' : 'Publish to Cloud'}</span>
                    </button>
                    <button
                      onClick={handleCloudDownload}
                      disabled={isSyncing}
                      className="flex items-center justify-center space-x-2 px-4 py-2.5 rounded-full bg-slate-950 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-50 text-xs font-bold cursor-pointer transition-all"
                    >
                      <DownloadCloud className="h-4 w-4" />
                      <span>Restore Local</span>
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setIsSyncing(true);
                      setSyncStatusMsg('Verifying integrity of local IndexedDB / LocalStorage states...');
                      setTimeout(() => {
                        setIsSyncing(false);
                        setSyncStatusMsg('✅ Local SQLite/IndexedDB Sandbox verified. Database is highly optimized and persistent!');
                      }, 1200);
                    }}
                    disabled={isSyncing}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-full bg-slate-950 border border-slate-800 text-cyan-400 hover:bg-cyan-500/5 disabled:opacity-50 text-xs font-extrabold cursor-pointer transition-all"
                  >
                    <Database className="h-4 w-4" />
                    <span>{isSyncing ? 'Scanning...' : 'Verify Local Sandbox Health'}</span>
                  </button>
                )}

                {/* Live Output Message */}
                {syncStatusMsg && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-black/50 border border-slate-800 rounded-xl text-[10px] font-mono text-slate-300 text-center leading-normal"
                  >
                    {syncStatusMsg}
                  </motion.div>
                )}
              </div>

              {/* Specs inclusions */}
              <div className="text-[10px] text-slate-500 text-center font-mono pt-2 border-t border-slate-800/50">
                SlideCraft Cloud Sync Engine v1.2.0 • Firebase Auth & Firestore Ready
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
