import React, { useState } from 'react';
import { Sparkles, Send, RefreshCw, Presentation, Clapperboard, Check, Info, FileText, HelpCircle } from 'lucide-react';
import { BrainstormResult } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export default function AIBrainstormer() {
  const [pitch, setPitch] = useState('');
  const [type, setType] = useState<'presentation' | 'video' | 'both'>('both');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BrainstormResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Creative loading phases for premium agency aesthetic
  const [loadingPhase, setLoadingPhase] = useState('Parsing content structure...');

  const startLoadingAnimations = () => {
    const phases = [
      'Extracting key value metrics...',
      'Formatting custom visual layout concepts...',
      'Devising optimal short-form video hooks...',
      'Structuring bento grids & traction models...',
      'Finalizing your creative Slidecraft roadmap...'
    ];
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < phases.length) {
        setLoadingPhase(phases[idx]);
        idx++;
      } else {
        clearInterval(interval);
      }
    }, 2000);
    return interval;
  };

  const handleBrainstorm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pitch.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setLoadingPhase('Analyzing core business model...');
    const interval = startLoadingAnimations();

    try {
      const response = await fetch('/api/brainstorm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
         },
        body: JSON.stringify({ pitch, type }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.details || errData.error || 'Server error');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to generate design outline. Please check your Gemini API configuration in Secrets.');
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  // Pre-configured pitch examples to make onboarding instant and easy
  const EXAMPLES = [
    { label: 'SaaS Invoicing', text: 'An instant invoicing SaaS for freelance photographers that saves them 5 hours a week using automated tracking and customized follow-up triggers.' },
    { label: 'AI Health wearable', text: 'A wearable ring that monitors blood-oxygen level during sleep and uses local edge AI models to predict morning respiratory health scores without storing cloud logs.' },
    { label: 'Eco Packaging', text: 'A seaweed-based biodegradable packaging manufacturer replacing single-use styrofoam for hot food deliveries, lasting up to 2 hours of heat retention.' }
  ];

  return (
    <div className="space-y-8" id="ai-brainstormer-root">
      
      {/* Intro Description */}
      <div className="bg-slate-900 p-6 rounded-xl border-2 border-slate-800 relative overflow-hidden shadow-[4px_4px_0px_0px_rgba(27,25,23,0.15)]">
        <div className="flex items-start space-x-3.5">
          <div className="p-2.5 bg-slate-950 text-cyan-500 rounded-lg border-2 border-slate-850 shrink-0">
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-black font-display text-slate-100 uppercase tracking-tight">AI Outline Brainstormer</h3>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xl font-medium">
              Type your product pitch below, choose your deliverable formats, and watch our custom Gemini pipeline formulate your bespoke presentation slides structure and high-converting short video hooks instantly!
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Input parameters panel */}
        <form onSubmit={handleBrainstorm} className="lg:col-span-5 space-y-5 bg-slate-900 p-6 rounded-xl border-2 border-slate-800 shadow-[4px_4px_0px_0px_rgba(27,25,23,0.15)]">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-wider text-slate-405 font-mono">1. Describe Your Product or Business Pitch</label>
            <textarea
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              placeholder="E.g., A mobile app that connects local dog owners for playdates based on breed size and temperament..."
              className="w-full h-32 bg-slate-950 border-2 border-slate-850 rounded-lg p-4 text-xs text-slate-200 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 transition-all font-sans placeholder:text-slate-600 resize-none font-semibold"
              required
              id="brainstorm-pitch-input"
            />
          </div>

          {/* Quick templates helper */}
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-mono text-slate-500 block font-bold">Or select an onboarding example:</span>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLES.map((ex, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setPitch(ex.text)}
                  className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-900 hover:text-slate-100 text-[10px] text-slate-400 font-black rounded border border-slate-800 transition-colors cursor-pointer font-medium"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <label className="text-xs font-black uppercase tracking-wider text-slate-405 font-mono block">2. Select Deliverable Formats</label>
            <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1 rounded-lg border border-slate-850">
              {(['both', 'presentation', 'video'] as const).map((fmt) => (
                <button
                  type="button"
                  key={fmt}
                  onClick={() => setType(fmt)}
                  className={`py-2 rounded text-[10px] font-black uppercase tracking-wider transition-all duration-150 cursor-pointer ${
                    type === fmt
                      ? 'bg-cyan-500 text-black border border-black shadow-[1px_1px_0px_0px_rgba(27,25,23,1)]'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !pitch.trim()}
            className="w-full py-3.5 rounded-lg bg-cyan-500 text-black border-2 border-black font-black text-xs shadow-[3px_3px_0px_0px_rgba(27,25,23,1)] hover:shadow-[4px_4px_0px_0px_rgba(27,25,23,1)] hover:bg-cyan-400 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_rgba(27,25,23,1)] transition-all duration-150 flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
            id="brainstorm-submit-btn"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin text-black" />
                <span>Generating Roadmap...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Initialize AI Brainstorm</span>
              </>
            )}
          </button>
        </form>

        {/* Results Showcase Panel */}
        <div className="lg:col-span-7 space-y-6">
          <AnimatePresence mode="wait">
            {/* Default Unprocessed view */}
            {!loading && !result && !error && (
              <motion.div 
                key="empty"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
                className="border border-dashed border-slate-800 p-12 rounded-2xl flex flex-col items-center text-center space-y-4 bg-slate-950/20"
              >
                <div className="p-4 bg-slate-900/60 rounded-full border border-slate-850">
                  <Presentation className="h-8 w-8 text-slate-500" />
                </div>
                <div className="max-w-xs space-y-1">
                  <h4 className="text-sm font-semibold text-slate-300">Strategy Output Empty</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                    Submit your pitch on the left. The Google Gemini model will instantly build a structured bento outline and cinematic hook ideas.
                  </p>
                </div>
              </motion.div>
            )}

            {/* Loading Animation Board */}
            {loading && (
              <motion.div 
                key="loading"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="bg-slate-950/60 border border-slate-900 p-12 rounded-2xl flex flex-col items-center justify-center min-h-[300px] text-center space-y-6"
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-2 border-cyan-500/20 border-t-cyan-500 animate-spin"></div>
                  <Sparkles className="absolute inset-0 m-auto h-6 w-6 text-cyan-500 animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-slate-100 font-display">Slidecraft AI Studio Processing</h4>
                  <p className="text-xs text-cyan-500 font-mono animate-pulse">{loadingPhase}</p>
                  <p className="text-[10px] text-slate-450 max-w-xs leading-normal font-sans font-semibold">
                    We are formulating narrative pipelines. This takes approximately 3-5 seconds.
                  </p>
                </div>
              </motion.div>
            )}

            {/* Error Board */}
            {error && (
              <motion.div 
                key="error"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-red-950/10 border border-red-900/50 p-6 rounded-2xl space-y-4"
              >
                <div className="flex items-center space-x-2.5 text-red-400">
                  <Info className="h-5 w-5 shrink-0" />
                  <h4 className="text-sm font-semibold">Gemini API Surcharge/Config Alert</h4>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                  {error}
                </p>
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 space-y-1.5 text-[11px] text-slate-400 font-mono font-medium">
                  <span className="block text-slate-200 font-semibold">Troubleshoot advice:</span>
                  <span>1. Head to your AI Studio panel.</span>
                  <span>2. Open the Settings &gt; Secrets section.</span>
                  <span>3. Make sure 'GEMINI_API_KEY' is active and valid.</span>
                </div>
              </motion.div>
            )}

            {/* Success Strategy Board */}
            {result && (
              <motion.div 
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6" 
                id="brainstorm-success-result"
              >
                
                {/* Header result */}
                <div className="p-4 bg-slate-900 rounded-xl border-2 border-slate-800 flex items-center justify-between shadow-[3px_3px_0px_0px_rgba(27,25,23,0.15)]">
                  <div>
                    <span className="px-2.5 py-1 bg-cyan-500 text-black font-black text-[9px] rounded border border-black inline-block tracking-widest uppercase mb-1">
                      PROPOSAL GENERATED
                    </span>
                    <h3 className="text-base font-black text-slate-100 font-display mt-1">{result.title}</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] font-mono text-slate-500 block font-bold">POWERED BY</span>
                    <span className="text-[10px] font-black text-slate-100 font-mono uppercase bg-slate-950 px-2 py-0.5 border border-slate-800 rounded">Gemini 2.5</span>
                  </div>
                </div>

              {/* Hook Banner */}
              {result.hook && (
                <div className="p-4 bg-slate-900 rounded-xl border-2 border-slate-800 space-y-1 shadow-[3px_3px_0px_0px_rgba(27,25,23,0.15)]">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Opening Hook Line</span>
                  <p className="text-xs font-bold text-slate-200 italic leading-relaxed">
                    "{result.hook}"
                  </p>
                </div>
              )}

              {/* Presentation Strategy Grid */}
              {result.slides && result.slides.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center space-x-1.5 text-slate-300 font-extrabold text-xs font-mono uppercase tracking-wider">
                    <Presentation className="h-4 w-4 text-cyan-500" />
                    <span>Slidecraft Presentation Layouts</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {result.slides.map((slide) => (
                      <div key={slide.slideNumber} className="bg-slate-900 p-4 rounded-xl border-2 border-slate-800 flex flex-col justify-between space-y-3 shadow-[2px_2px_0px_0px_rgba(27,25,23,0.15)] hover:shadow-[3px_3px_0px_0px_rgba(27,25,23,1)] hover:-translate-y-0.5 transition-all duration-150">
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-mono text-slate-500 font-bold">PAGE 0{slide.slideNumber}</span>
                            <span className="text-[9px] font-black bg-cyan-500 border border-black text-black px-2 py-0.5 rounded uppercase">
                              {slide.layout}
                            </span>
                          </div>
                          <h4 className="text-sm font-black text-slate-100 font-display leading-snug">{slide.title}</h4>
                        </div>

                        <ul className="space-y-1 text-[11px] text-slate-300 list-disc list-inside leading-normal font-sans font-semibold">
                          {slide.keyPoints.map((pt, index) => (
                            <li key={index} className="marker:text-cyan-500">{pt}</li>
                          ))}
                        </ul>

                        <div className="pt-2 border-t border-slate-800 flex items-center space-x-1.5 text-[10px] text-slate-500 font-mono font-medium">
                          <Info className="h-3.5 w-3.5 text-cyan-500/60 shrink-0" />
                          <span className="truncate">{slide.visualSuggestion}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Video Script Strategy */}
              {result.videoStrategy && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center space-x-1.5 text-slate-300 font-extrabold text-xs font-mono uppercase tracking-wider">
                    <Clapperboard className="h-4 w-4 text-cyan-500" />
                    <span>Mediacraft Short-Form Reel Script</span>
                  </div>

                  <div className="bg-slate-900 rounded-xl border-2 border-slate-800 overflow-hidden shadow-[3px_3px_0px_0px_rgba(27,25,23,0.15)]">
                    <div className="p-4 bg-slate-950/40 border-b-2 border-slate-800 space-y-1">
                      <span className="text-[10px] font-mono text-cyan-500 uppercase tracking-widest block font-bold">The Video Hook Callout:</span>
                      <p className="text-xs font-black text-slate-100 italic">"{result.videoStrategy.hookLine}"</p>
                    </div>

                    <div className="divide-y-2 divide-slate-850">
                      {result.videoStrategy.sceneBreakdown.map((scene, index) => (
                        <div key={index} className="p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs leading-normal font-medium">
                          <div className="sm:col-span-3 font-mono font-black text-cyan-500 bg-slate-950 border-2 border-slate-850 rounded px-2 py-1 text-center self-start shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] uppercase">
                            {scene.scene}
                          </div>
                          <div className="sm:col-span-9 space-y-1">
                            <p className="text-slate-300"><span className="text-slate-500 font-mono text-[10px] uppercase block font-bold">Visual overlay:</span> {scene.visual}</p>
                            <p className="text-slate-400"><span className="text-slate-500 font-mono text-[10px] uppercase block font-bold font-mono">SFX / Beats:</span> {scene.audio}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 bg-slate-950/40 border-t-2 border-slate-800 flex justify-between items-center">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-black">CALL TO ACTION:</span>
                      <span className="text-xs font-black text-slate-100 uppercase bg-slate-950 px-2.5 py-1 border border-slate-850 rounded">{result.videoStrategy.callToAction}</span>
                    </div>
                  </div>
                </div>
              )}

              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}
