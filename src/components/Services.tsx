import React, { useState } from 'react';
import { SERVICES } from '../data';
import { 
  Presentation, Layout, FileText, Video, Image, CalendarDays, 
  CheckCircle2, ChevronRight, Info, X, Zap, Sparkles, Cpu, Calendar 
} from 'lucide-react';
import { ServiceItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  Presentation,
  Layout,
  FileText,
  Video,
  Image,
  CalendarDays,
  Cpu,
  Zap,
  Sparkles,
  Calendar
};

interface ServicesProps {
  onSelectService: (serviceId: string) => void;
}

export default function Services({ onSelectService }: ServicesProps) {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  const getIcon = (name: string) => {
    const Component = ICON_MAP[name];
    return Component ? <Component className="h-6 w-6 text-cyan-400" /> : <Presentation className="h-6 w-6 text-cyan-400" />;
  };

  return (
    <section id="services" className="py-20 sm:py-28 bg-slate-950 border-y border-slate-800 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-transparent to-slate-950 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-3xl mx-auto mb-16 sm:mb-24 space-y-4"
        >
          <span className="px-4 py-1.5 bg-cyan-500 text-white font-bold text-xs rounded-full inline-block uppercase tracking-wider">
            What We Offer
          </span>
          <h2 className="text-3xl sm:text-5xl font-light font-display tracking-tight text-slate-100 leading-tight pt-2">
            Tailored <span className="italic font-medium text-cyan-500">creative assets</span> <br />
            & dynamic web solutions
          </h2>
          <p className="text-slate-500 text-sm sm:text-base leading-relaxed font-sans font-medium">
            We don’t use cookie-cutter templates. We craft tailored visual communication engines and high-performing applications that elevate your brand narrative, increase engagement, and close deals.
          </p>
        </motion.div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SERVICES.map((service, index) => {
            const cardBg = "bg-slate-900";
            const cardText = "text-slate-300";
            const cardBorder = "border border-slate-800";
            const cardShadow = "shadow-xl hover:shadow-cyan-500/10";
            const badgeStyle = "bg-cyan-500/10 text-cyan-500 border border-cyan-500/20";
            const featureText = "text-slate-400";
            const btnClassPrimary = "bg-cyan-500 text-white hover:bg-cyan-400 border border-cyan-500";
            const btnClassSecondary = "text-slate-400 hover:text-cyan-500 hover:bg-cyan-500/5";

            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ 
                  y: -8, 
                  scale: 1.02,
                  transition: { type: "spring", stiffness: 350, damping: 18 }
                }}
                className={`relative ${cardBg} ${cardText} ${cardBorder} ${cardShadow} rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:border-cyan-500`}
                id={`service-card-${service.id}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    {/* Badge Pill for service name in true premium style */}
                    <span className={`${badgeStyle} px-4 py-1 rounded-full text-xs font-bold tracking-tight uppercase`}>
                      {service.title}
                    </span>
                    
                    <div className="p-2.5 rounded-full bg-slate-950 border border-slate-850">
                      {getIcon(service.iconName)}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm mb-6 leading-relaxed text-slate-500 font-medium">
                    {service.description}
                  </p>

                  <div className="space-y-3 mb-8">
                    {service.features.map((feature, idx) => (
                      <div key={idx} className={`flex items-start space-x-2.5 text-xs font-semibold leading-normal ${featureText}`}>
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-cyan-500" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-800/80">
                  <button
                    onClick={() => setSelectedService(service)}
                    className={`text-xs font-bold flex items-center space-x-1 px-3 py-2 rounded-full transition-all duration-150 ${btnClassSecondary}`}
                    id={`service-btn-specs-${service.id}`}
                  >
                    <Info className="h-3.5 w-3.5 shrink-0 text-violet-400" />
                    <span>View Specifications</span>
                  </button>

                  <button
                    onClick={() => onSelectService(service.id)}
                    className={`text-xs font-extrabold flex items-center space-x-1.5 px-4 py-2 rounded-full transition-all duration-150 cursor-pointer ${btnClassPrimary}`}
                    id={`service-btn-quote-${service.id}`}
                  >
                    <span>Build Quote</span>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Slideout specifications Modal (Highly responsive, mobile friendly overlay) */}
      <AnimatePresence>
        {selectedService && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" 
            id="specs-modal"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 15, opacity: 0 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative"
            >
              <button 
                onClick={() => setSelectedService(null)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-cyan-500 bg-black/40 hover:bg-black rounded-full transition-all border border-slate-800"
                id="specs-close-btn"
              >
                <X className="h-4 w-4" />
              </button>
              
              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex items-center space-x-3 pb-4 border-b border-slate-850">
                  <div className="p-3 bg-black rounded-full border border-slate-800">
                    {getIcon(selectedService.iconName)}
                  </div>
                  <div>
                    <span className="text-[10px] font-mono tracking-widest text-cyan-500 uppercase font-bold">Service Specifications</span>
                    <h3 className="text-xl sm:text-2xl font-light font-display text-slate-100">{selectedService.title}</h3>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-semibold">
                  Our tailored delivery system ensures all assets are built with maximum high-fidelity, complete optimization, and source files.
                </p>

                {/* Tiers List */}
                {selectedService.tiers && selectedService.tiers.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-xs font-mono font-black tracking-wider text-slate-400 uppercase">Available Package Tiers</h4>
                    <div className="grid grid-cols-1 gap-4">
                      {selectedService.tiers.map((tier) => (
                        <div 
                          key={tier.name} 
                          className={`p-5 rounded-lg border-2 flex flex-col justify-between ${
                            tier.isFeatured 
                              ? 'bg-cyan-950/20 border-cyan-500 shadow-[3px_3px_0px_0px_rgba(6,182,212,0.15)]' 
                              : 'bg-slate-950/60 border-slate-850'
                          }`}
                        >
                          <div className="flex justify-between items-start gap-4">
                            <div>
                              <span className="font-extrabold text-sm sm:text-base text-slate-100 flex items-center gap-2">
                                {tier.name}
                                {tier.isFeatured && (
                                  <span className="text-[9px] font-black bg-cyan-500 text-black px-2 py-0.5 rounded uppercase tracking-widest border border-black">
                                    BEST VALUE
                                  </span>
                                )}
                              </span>
                              <p className="text-xs text-slate-400 mt-1 font-semibold">{tier.description}</p>
                            </div>
                            <span className="text-sm sm:text-base font-black text-cyan-400 font-mono bg-slate-900 border border-slate-800 px-3 py-1 rounded">
                              {tier.price}
                            </span>
                          </div>
                          
                          <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {tier.features.map((f, i) => (
                              <span key={i} className="text-[11px] text-slate-300 flex items-center gap-2 font-medium">
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shrink-0" />
                                <span>{f}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* General Inclusion Panel */}
                <div className="bg-slate-950 p-4 rounded-lg border-2 border-slate-800 space-y-3">
                  <h4 className="text-xs font-mono font-black tracking-wider text-slate-400 uppercase">Included on all projects:</h4>
                  <div className="grid grid-cols-2 gap-3 text-xs text-slate-300 font-semibold">
                    <div className="flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 rounded bg-cyan-500"></span>
                      <span>Source Files Included</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 rounded bg-cyan-500"></span>
                      <span>Commercial Use Rights</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 rounded bg-cyan-500"></span>
                      <span>Custom Brand Palette</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 rounded bg-cyan-500"></span>
                      <span>Direct Communication</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-850 flex gap-3">
                  <button
                    onClick={() => setSelectedService(null)}
                    className="flex-1 px-5 py-2.5 rounded-full bg-slate-950 border border-slate-800 text-xs font-bold text-slate-400 hover:text-cyan-500 hover:bg-cyan-500/5 transition-all cursor-pointer"
                  >
                    Close specs
                  </button>
                  <button
                    onClick={() => {
                      onSelectService(selectedService.id);
                      setSelectedService(null);
                    }}
                    className="flex-1 px-5 py-2.5 rounded-full bg-cyan-500 text-white border border-cyan-500 text-xs font-extrabold hover:bg-cyan-400 hover:border-cyan-400 transition-all cursor-pointer shadow-md hover:shadow-lg"
                  >
                    Build Custom Estimate
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
