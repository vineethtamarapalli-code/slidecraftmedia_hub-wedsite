import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, SkipForward, Film, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface IntroVideoProps {
  videoUrl: string;
  onClose: () => void;
}

export default function IntroVideo({ videoUrl, onClose }: IntroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true); // Play muted by default to guarantee instant autoplay
  const [isAutoplayBlocked, setIsAutoplayBlocked] = useState(false);
  const [videoDuration, setVideoDuration] = useState(0);
  const [videoProgress, setVideoProgress] = useState(0);

  useEffect(() => {
    // Disable body scrolling while intro video is playing
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Direct playback, starting muted ensures browser permission is immediately granted
    video.muted = true;
    const playPromise = video.play();
    
    if (playPromise !== undefined) {
      playPromise.then(() => {
        // Playback started successfully!
        setIsAutoplayBlocked(true); // Display the button/tip prompting user to click to unmute
      }).catch((err) => {
        console.warn("Autoplay was blocked or failed:", err);
        // Force muted and try again just in case
        video.muted = true;
        video.play().catch(e => {
          console.error("Autoplay failed completely:", e);
          onClose(); // Bypass gracefully if media format is unsupported
        });
      });
    }
  }, [videoUrl]);

  const handleToggleSound = () => {
    const video = videoRef.current;
    if (!video) return;

    const newMuteState = !isMuted;
    setIsMuted(newMuteState);
    video.muted = newMuteState;
    setIsAutoplayBlocked(false); // clear hint on interaction
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    setVideoProgress((video.currentTime / video.duration) * 100);
  };

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    setVideoDuration(video.duration);
  };

  const handleVideoEnded = () => {
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black flex flex-col justify-center items-center overflow-hidden font-sans">
      {/* Background cinematic particle layout */}
      <div className="absolute inset-0 bg-radial-gradient from-cyan-950/25 via-slate-950 to-black pointer-events-none z-10" />

      {/* Main Video element */}
      <video
        ref={videoRef}
        src={videoUrl}
        className="absolute w-full h-full object-cover z-0"
        playsInline
        autoPlay
        preload="auto"
        muted={isMuted}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleVideoEnded}
        onError={() => {
          console.error("Video element failed to load sources");
          onClose(); // Automatically bypass intro if source is broken
        }}
      />

      {/* Top Brand Branding Header bar */}
      <div className="absolute top-0 left-0 w-full p-6 sm:p-8 flex items-center justify-between z-20 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-cyan-500 to-emerald-400 p-[1px]">
            <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
              <Film className="h-4 w-4 text-cyan-400 animate-pulse" />
            </div>
          </div>
          <div>
            <h1 className="text-sm font-black font-display text-white uppercase tracking-wider">
              SlideCraft Media Hub
            </h1>
            <p className="text-[10px] text-cyan-400 font-mono tracking-widest uppercase font-bold flex items-center gap-1">
              <Sparkles className="h-2.5 w-2.5" />
              Opening Cinematic Showcase
            </p>
          </div>
        </div>

        {/* Muted/Unmuted Autoplay Warning Hint */}
        {isAutoplayBlocked && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleToggleSound}
            className="flex items-center space-x-2 bg-amber-500/15 border border-amber-500/30 px-3 py-1.5 rounded-full text-[9px] sm:text-[10px] font-mono font-bold text-amber-400 cursor-pointer hover:bg-amber-500/20 transition-all uppercase tracking-wider animate-bounce"
          >
            <VolumeX className="h-3.5 w-3.5 animate-pulse text-amber-400" />
            <span>Click to Unmute Sound</span>
          </motion.div>
        )}
      </div>

      {/* Bottom control hub */}
      <div className="absolute bottom-0 left-0 w-full p-6 sm:p-10 flex flex-col space-y-4 z-20 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
        
        {/* Progress seek line */}
        <div className="w-full h-[3px] bg-slate-800/80 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-100" 
            style={{ width: `${videoProgress}%` }}
          />
        </div>

        <div className="flex items-center justify-between w-full">
          {/* Audio sound toggler */}
          <button
            onClick={handleToggleSound}
            className="flex items-center space-x-2.5 px-4 py-2.5 bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-white rounded-xl text-xs font-bold font-mono tracking-wider transition-all uppercase cursor-pointer"
            title={isMuted ? 'Turn Sound On' : 'Mute Sound'}
          >
            {isMuted ? (
              <>
                <VolumeX className="h-4.5 w-4.5 text-amber-500" />
                <span className="text-amber-500">Sound is Off</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4.5 w-4.5 text-cyan-400" />
                <span className="text-cyan-400">Sound is On</span>
              </>
            )}
          </button>

          {/* Quick skip trigger button */}
          <button
            onClick={onClose}
            className="flex items-center space-x-2 px-5 py-3 bg-cyan-500 hover:bg-cyan-400 text-black border-2 border-black rounded-xl text-xs font-black tracking-widest shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all uppercase cursor-pointer"
          >
            <span>Skip Cinematic</span>
            <SkipForward className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
