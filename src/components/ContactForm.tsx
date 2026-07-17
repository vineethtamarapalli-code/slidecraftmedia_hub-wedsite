import React, { useState, useEffect } from 'react';
import { Send, CheckCircle2, ShieldCheck, Mail, Phone, MapPin, Sparkles } from 'lucide-react';
import { syncService, COLLECTIONS } from '../lib/firebase';

interface ContactFormProps {
  prepopulatedQuote: string;
}

export default function ContactForm({ prepopulatedQuote }: ContactFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState('presentation');
  const [timeline, setTimeline] = useState('standard');
  const [brief, setBrief] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Prepopulate if user locked-in a cost estimate quote!
  useEffect(() => {
    if (prepopulatedQuote) {
      setBrief(prepopulatedQuote);
      setProjectType('both');
      // Smoothly scroll to contact section so they can see the populated form
      const element = document.getElementById('contact');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [prepopulatedQuote]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const newInquiry = {
      id: `inq-${Date.now()}`,
      name,
      email,
      projectType,
      timeline,
      brief,
      date: new Date().toISOString(),
      status: 'briefing'
    };

    // Save to localStorage
    const existing = localStorage.getItem('slidecraft_inquiries');
    const list = existing ? JSON.parse(existing) : [];
    const updated = [newInquiry, ...list];
    localStorage.setItem('slidecraft_inquiries', JSON.stringify(updated));

    // Save to Firebase Firestore if connected
    if (syncService.isCloudConnected()) {
      syncService.saveDoc(COLLECTIONS.INQUIRIES, newInquiry.id, newInquiry).catch(err => {
        console.error("Failed to automatically sync inquiry to Firebase:", err);
      });
    }

    // Dispatch event so Admin page updates immediately if open
    window.dispatchEvent(new Event('slidecraft_inquiries_updated'));

    // Simulate elite brief review submission
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1200);
  };

  return (
    <section id="contact" className="py-20 sm:py-28 bg-slate-950 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Text block - Left */}
          <div className="lg:col-span-5 text-left space-y-6 sm:space-y-8">
            <div className="space-y-3">
              <span className="px-4 py-1.5 bg-cyan-500 text-white font-bold text-xs rounded-full inline-block uppercase tracking-wider">Secure Your Booking</span>
              <h2 className="text-3xl sm:text-5xl font-light font-display tracking-tight text-slate-100 leading-tight pt-2">
                Let's build <br />
                <span className="italic font-medium text-cyan-500">something epic</span>
              </h2>
            </div>

            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed max-w-md font-semibold font-sans">
              Secure your delivery slot today. Slidecraft operates on a rolling intake schedule to guarantee every slide deck and short video gets our full, uninterrupted design intensity.
            </p>

            {/* Quick Contacts lists */}
            <div className="space-y-4 pt-4 border-t border-slate-800">
              <div className="flex items-center space-x-3.5 text-xs text-slate-300 font-bold">
                <div className="p-2.5 bg-slate-900 rounded-full text-cyan-500 flex items-center justify-center shrink-0">
                  <Mail className="h-4 w-4 text-cyan-500" />
                </div>
                <div>
                  <span className="text-slate-500 font-mono block text-[9px] font-bold">DIRECT INTAKE</span>
                  <span className="font-semibold text-slate-200">slidecraftmediahub@gmail.com</span>
                </div>
              </div>

              <div className="flex items-center space-x-3.5 text-xs text-slate-300 font-bold">
                <div className="p-2.5 bg-slate-900 rounded-full text-cyan-500 flex items-center justify-center shrink-0">
                  <Phone className="h-4 w-4 text-cyan-500" />
                </div>
                <div>
                  <span className="text-slate-500 font-mono block text-[9px] font-bold">CREATIVE INQUIRIES</span>
                  <span className="font-semibold text-slate-200 font-mono">+91 99630 47549 / +91 63034 13694</span>
                </div>
              </div>

              <div className="flex items-center space-x-3.5 text-xs text-slate-300 font-bold">
                <div className="p-2.5 bg-slate-900 rounded-full text-cyan-500 flex items-center justify-center shrink-0">
                  <MapPin className="h-4 w-4 text-cyan-500" />
                </div>
                <div>
                  <span className="text-slate-500 font-mono block text-[9px] font-bold">HEADQUARTERS</span>
                  <span className="font-semibold text-slate-200 font-sans">Andhra Pradesh, India (Serving Globally)</span>
                </div>
              </div>
            </div>

            {/* Assurance banner */}
            <div className="bg-slate-900 p-4 rounded-3xl border border-slate-800 flex items-start space-x-2.5">
              <ShieldCheck className="h-5 w-5 text-cyan-500 shrink-0 mt-0.5" />
              <p className="text-[11px] text-slate-400 leading-normal font-sans font-semibold">
                By submitting this form, you automatically sign a mutual Non-Disclosure Agreement (NDA) ensuring complete confidentiality of your financial data, startup deck, or product details.
              </p>
            </div>
          </div>

          {/* Form container - Right */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-lg relative">
            
            {submitted ? (
              <div className="text-center py-12 space-y-6 animate-fadeIn" id="contact-success-state">
                <div className="inline-flex p-4 bg-slate-950 text-cyan-500 rounded-full border border-slate-800">
                  <CheckCircle2 className="h-10 w-10 animate-bounce text-cyan-500" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-slate-100 uppercase tracking-tight">Creative Brief Received!</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-md mx-auto font-semibold">
                    Thanks {name}! Your design outline and quote estimation have been securely logged. Elena, our Lead Design Director, will review this brief and reach out to you within 3 business hours.
                  </p>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 max-w-sm mx-auto space-y-1.5 text-xs text-slate-400 font-semibold">
                  <span className="text-[10px] font-mono text-cyan-500 uppercase tracking-widest block font-bold">NEXT SECURE STEP:</span>
                  <p>Check your email inbox at <span className="font-bold text-slate-100">{email}</span> for your instant portal invitation link.</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" id="contact-form">
                <h3 className="text-lg font-bold font-display text-slate-100 flex items-center space-x-2 mb-2 uppercase tracking-tight">
                  <Sparkles className="h-4 w-4 text-cyan-500" />
                  <span>Submit Design Brief</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-bold font-sans uppercase">Your Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Sarah Jenkins"
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-xs text-slate-100 focus:border-cyan-500 outline-none transition-all placeholder:text-slate-500 font-semibold"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-bold font-sans uppercase">Business Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="sarah@finflow.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-xs text-slate-100 focus:border-cyan-500 outline-none transition-all placeholder:text-slate-500 font-semibold"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-bold font-sans uppercase">Required Deliverables</label>
                    <select
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-xs text-slate-100 focus:border-cyan-500 outline-none transition-all font-semibold cursor-pointer appearance-none"
                    >
                      <option value="presentation" className="bg-slate-900 text-slate-100">Presentation / Slidecraft Only</option>
                      <option value="video" className="bg-slate-900 text-slate-100">Short-form Video Edits Only</option>
                      <option value="both" className="bg-slate-900 text-slate-100">Both (Slides & High-Impact Media)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-bold font-sans uppercase">Timeline Surcharge Priority</label>
                    <select
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-xs text-slate-100 focus:border-cyan-500 outline-none transition-all font-semibold cursor-pointer appearance-none"
                    >
                      <option value="standard" className="bg-slate-900 text-slate-100">Standard: 5 - 7 Business Days</option>
                      <option value="express" className="bg-slate-900 text-slate-100">Express: 48 - 72 Hours (35% markup)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs text-slate-400 font-bold font-sans uppercase">Project Brief & Estimator Log</label>
                    {prepopulatedQuote && (
                      <span className="text-[10px] font-mono text-white font-bold bg-cyan-500 px-2.5 py-0.5 rounded-full">Prepopulated Quote Logged</span>
                    )}
                  </div>
                  <textarea
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder="Briefly explain your business goals, target audience, and style preferences. (If you locked-in an Estimator quote, the pricing ledger details will automatically populate here)"
                    className="w-full h-32 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-100 focus:border-cyan-500 outline-none transition-all placeholder:text-slate-500 resize-none font-semibold"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-full bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center space-x-2 disabled:opacity-50"
                  id="contact-submit-btn"
                >
                  {loading ? 'Submitting Creative Brief...' : 'Secure Intake Spot & NDA'}
                  <Send className="h-4 w-4" />
                </button>
              </form>
            )}
            
          </div>
        </div>
      </div>
    </section>
  );
}
