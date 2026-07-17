import React, { useState, useEffect } from 'react';
import { 
  Clock, CheckCircle2, MessageSquare, Upload, FileText, Send, 
  Sparkles, Layers, MessageSquareDashed, AlertCircle, Trash2, ShieldCheck, Download
} from 'lucide-react';
import AIBrainstormer from './AIBrainstormer';

interface MockFile {
  name: string;
  size: string;
  status: 'scanned' | 'processing' | 'ready';
  category: 'document' | 'image' | 'video';
}

export default function ClientPortal() {
  const [activeTab, setActiveTab] = useState<'tracker' | 'files' | 'annotations' | 'chat' | 'brainstorm'>('tracker');
  const [isDragActive, setIsDragActive] = useState(false);
  const [pitch, setPitch] = useState('');

  // Dynamic projects loaded from localStorage (synced with Admin Panel)
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');

  useEffect(() => {
    const loadProjects = () => {
      const saved = localStorage.getItem('slidecraft_projects');
      if (saved) {
        const list = JSON.parse(saved);
        setProjects(list);
        if (list.length > 0) {
          // Keep selection if still exists, otherwise take first
          setSelectedProjectId(prev => {
            const exists = list.some((p: any) => p.id === prev);
            return exists ? prev : list[0].id;
          });
        }
      }
    };
    loadProjects();
    window.addEventListener('slidecraft_projects_updated', loadProjects);
    return () => window.removeEventListener('slidecraft_projects_updated', loadProjects);
  }, []);

  const activeProject = projects.find(p => p.id === selectedProjectId) || projects[0];
  
  // Real-time Chat state
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { sender: 'Slidecraft Lead', text: 'Hey there! Welcome to your digital creative workspace. We have received your project scope!', time: '10:14 AM', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop' },
    { sender: 'Slidecraft Lead', text: 'I am currently aligning your pitch outline with our custom typography systems. Feel free to upload any raw brand assets in the File Hub!', time: '10:15 AM', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop' }
  ]);

  // Client Assets state
  const [assetsList, setAssetsList] = useState<MockFile[]>([
    { name: 'PitchOutline_v1.docx', size: '2.4 MB', status: 'ready', category: 'document' },
    { name: 'BrandLogo_Primary.png', size: '1.8 MB', status: 'ready', category: 'image' },
    { name: 'ReferenceReel_TikTok.mp4', size: '42.1 MB', status: 'ready', category: 'video' }
  ]);

  // Collaborative Slide Comments state
  const [activeSlideComment, setActiveSlideComment] = useState('Click anywhere on the slide deck to drop a brand new hotspot feedback pin!');
  const [customComment, setCustomComment] = useState('');
  const [pendingCoords, setPendingCoords] = useState<{ x: number; y: number } | null>(null);
  const [slideAnnotations, setSlideAnnotations] = useState([
    { id: 'logo', label: 'Company Header', text: 'We customized the letter spacing on this logo to match the futuristic Space Grotesk layout.', creator: 'Lead Designer', date: 'Yesterday', x: 8, y: 12 },
    { id: 'bento', label: 'Traction Grid', text: 'Should we add a third bento box here for monthly active users, or keep it to 2 key metrics?', creator: 'Lead Designer', date: 'Yesterday', x: 45, y: 55 },
    { id: 'footer', label: 'NDA Footer Tag', text: 'Verified carbon credits logo added as metadata inline.', creator: 'Lead Designer', date: '2 days ago', x: 92, y: 92 }
  ]);

  // Drag and Drop files handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files) as File[];
      addUploadedFiles(files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const files = Array.from(e.target.files) as File[];
      addUploadedFiles(files);
    }
  };

  const addUploadedFiles = (files: File[]) => {
    const formattedFiles: MockFile[] = files.map(file => {
      const ext = file.name.split('.').pop()?.toLowerCase();
      let category: 'document' | 'image' | 'video' = 'document';
      if (['png', 'jpg', 'jpeg', 'svg', 'gif'].includes(ext || '')) category = 'image';
      if (['mp4', 'mov', 'webm', 'avi'].includes(ext || '')) category = 'video';

      const formattedSize = file.size > 1024 * 1024 
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
        : `${(file.size / 1024).toFixed(0)} KB`;

      return {
        name: file.name,
        size: formattedSize,
        status: 'ready',
        category
      };
    });

    setAssetsList([...assetsList, ...formattedFiles]);
    
    // Add custom notification message in Lead Strategist chat
    const newChatMsg = {
      sender: 'System Alert',
      text: `Client uploaded reference asset: ${files[0].name}. Security scanning completed, clean.`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages(prev => [...prev, newChatMsg]);
  };

  const handleDeleteAsset = (index: number) => {
    const file = assetsList[index];
    setAssetsList(assetsList.filter((_, i) => i !== index));
    
    const newChatMsg = {
      sender: 'System Alert',
      text: `Removed asset file reference: ${file.name}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages(prev => [...prev, newChatMsg]);
  };

  // Chat message submit
  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = {
      sender: 'You (Client)',
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');

    // Simulated responsive project manager automated replies
    setTimeout(() => {
      const pmReplies = [
        "Received! That sounds perfect. I am logging this with our technical copywriter.",
        "Excellent point! Let me double check if we can adjust the bento sizes to support this text.",
        "Understood. We'll adjust the color palette to more prominent slate highlights in the morning round.",
        "Perfect. I am adding a note on Slide 3 with these feedback annotations."
      ];
      const randomReply = pmReplies[Math.floor(Math.random() * pmReplies.length)];
      
      const pmMsg = {
        sender: 'Slidecraft Lead',
        text: randomReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop'
      };
      setChatMessages(prev => [...prev, pmMsg]);
    }, 1200);
  };

  const handleSlideContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setPendingCoords({ x, y });
    setActiveSlideComment(`Ready to pin at horizontal ${x}%, vertical ${y}%. Type your feedback note below!`);
  };

  // Add Custom Slide Annotation Comment
  const handleAddAnnotationComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customComment.trim()) return;

    const xVal = pendingCoords ? pendingCoords.x : 50;
    const yVal = pendingCoords ? pendingCoords.y : 50;

    const newAnnotObj = {
      id: `client-${Date.now()}`,
      label: `Marker 0${slideAnnotations.length + 1}`,
      text: customComment,
      creator: 'You (Client)',
      date: 'Just now',
      x: xVal,
      y: yVal
    };

    setSlideAnnotations([...slideAnnotations, newAnnotObj]);
    setActiveSlideComment(`Added dynamic hotspot feedback: "${customComment}" [Spot: ${xVal}%, ${yVal}%]`);
    setCustomComment('');
    setPendingCoords(null);
  };

  return (
    <div className="bg-slate-950 min-h-screen pt-24 pb-16 relative" id="client-portal-root">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Workspace Portal Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-8 border-b-2 border-slate-800 mb-8 space-y-4 md:space-y-0">
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse"></span>
              <span className="text-[10px] font-mono text-cyan-500 uppercase tracking-widest font-black">
                Active Client Workspace: {activeProject ? activeProject.name : 'SlideCraftMedia Hub'}
              </span>
            </div>
            <div className="flex items-center space-x-3 mt-1">
              <h1 className="text-2xl sm:text-3xl font-black font-display text-slate-100 uppercase tracking-tight">
                {activeProject ? activeProject.name : 'Slidecraft Media Hub'}
              </h1>
              {projects.length > 1 && (
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="bg-slate-900 text-slate-300 text-xs font-bold border border-slate-850 rounded px-2.5 py-1 outline-none"
                >
                  {projects.map((p: any) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-3 text-xs bg-slate-900 p-3 rounded-xl border-2 border-slate-800 shadow-[3px_3px_0px_0px_rgba(27,25,23,0.15)]">
            <Clock className="h-4 w-4 text-cyan-500" />
            <span className="text-slate-400 font-bold">Current Phase:</span>
            <span className="font-black text-black uppercase tracking-wider bg-cyan-500 px-2.5 py-1 rounded border-2 border-black font-mono">
              {activeProject ? activeProject.status.replace('_', ' ') : 'Briefing & Drafts'}
            </span>
          </div>
        </div>

        {/* Portal Horizontal Navigation Tabs (Responsive) */}
        <div className="flex items-center overflow-x-auto space-x-2 border-b-2 border-slate-800 pb-2 mb-8 scrollbar-none" id="portal-tabs">
          {[
            { id: 'tracker', label: 'Milestones & Progress', icon: Clock },
            { id: 'files', label: 'File Hub (Uploader)', icon: Upload },
            { id: 'annotations', label: 'Slide Annotation', icon: Layers },
            { id: 'chat', label: 'Direct Messenger', icon: MessageSquare },
            { id: 'brainstorm', label: 'Gemini AI Outline Creator', icon: Sparkles },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-3 rounded-lg text-xs sm:text-sm font-black tracking-wide flex items-center space-x-2 shrink-0 border-2 transition-all duration-150 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-cyan-500 text-black border-black shadow-[3px_3px_0px_0px_rgba(27,25,23,1)]'
                  : 'border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-900'
              }`}
              id={`portal-tab-${tab.id}`}
            >
              <tab.icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: MILESTONES & PROGRESS TRACKER */}
        {activeTab === 'tracker' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start animate-fadeIn">
            {/* Step list - Left */}
            <div className="md:col-span-8 space-y-6">
              <h3 className="text-lg font-black font-display text-slate-100 flex items-center space-x-2 uppercase tracking-tight">
                <Layers className="h-5 w-5 text-cyan-500" />
                <span>Project Deliverable Schedule</span>
              </h3>

              {/* Progress Milestones timeline */}
              <div className="space-y-4">
                {[
                  { phase: '01', title: 'Creative Briefing & Requirements Analysis', status: 'completed', desc: 'Define target audience, visual design references, and narrative structure.', date: 'Completed Jul 11' },
                  { phase: '02', title: 'Interactive AI Outline & Strategy Board', status: 'current', desc: 'Gemini-assisted outline generation, bento-grid layouts, and visual concepts approval.', date: 'Active Today' },
                  { phase: '03', title: 'First Design Draft Presentation', status: 'pending', desc: 'Walkthrough custom-built interactive pitch slides and draft sound edits.', date: 'Est. Jul 15' },
                  { phase: '04', title: 'Review & Annotation Feedback Iterations', status: 'pending', desc: 'Direct comments, hotspots markup, and revision implementations.', date: 'Est. Jul 17' },
                  { phase: '05', title: 'Final Production Output Delivery', status: 'pending', desc: 'Fully editable PowerPoint/Keynote vector formats and compiled 4K media renders.', date: 'Est. Jul 19' }
                ].map((step, idx) => (
                  <div 
                    key={idx} 
                    className={`p-5 rounded-xl border-2 transition-all duration-150 relative ${
                      step.status === 'completed'
                        ? 'bg-slate-900 border-slate-800 opacity-60 shadow-[2px_2px_0px_0px_rgba(27,25,23,0.15)]'
                        : step.status === 'current'
                        ? 'bg-slate-900 border-cyan-500 shadow-[4px_4px_0px_0px_rgba(27,25,23,1)]'
                        : 'bg-slate-900/40 border-slate-800/40 opacity-40'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className={`w-8 h-8 rounded font-mono font-black text-xs flex items-center justify-center shrink-0 border-2 ${
                          step.status === 'completed'
                            ? 'bg-slate-950 border-black text-slate-400'
                            : step.status === 'current'
                            ? 'bg-cyan-500 text-black border-black'
                            : 'bg-slate-950 border-slate-900 text-slate-500'
                        }`}>
                          {step.phase}
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-slate-100 font-display uppercase tracking-tight">{step.title}</h4>
                          <p className="text-xs text-slate-350 mt-1 leading-relaxed max-w-xl font-semibold">{step.desc}</p>
                        </div>
                      </div>
                      
                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-mono text-slate-500 block font-bold">{step.date}</span>
                        {step.status === 'completed' && (
                          <span className="text-[10px] font-black text-cyan-500 font-mono mt-2.5 inline-flex items-center space-x-1 uppercase bg-slate-950 px-2 py-0.5 rounded border border-black">✓ Verified</span>
                        )}
                        {step.status === 'current' && (
                          <span className="text-[10px] font-black text-cyan-500 font-mono mt-2.5 inline-flex items-center space-x-1 uppercase bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500 animate-pulse">● Active</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Metrics & Team Details - Right */}
            <div className="md:col-span-4 bg-slate-900 border-2 border-slate-800 rounded-xl p-6 space-y-6 shadow-[4px_4px_0px_0px_rgba(27,25,23,0.15)]">
              <h3 className="text-xs font-black font-mono tracking-wider text-slate-400 uppercase">Studio Coordinator</h3>
              
              <div className="flex items-center space-x-3 pb-5 border-b-2 border-slate-950">
                <img 
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop" 
                  alt="Elena Strategist" 
                  className="w-12 h-12 rounded-full border-2 border-black"
                />
                <div>
                  <h4 className="text-sm font-black text-slate-100 uppercase tracking-tight">Elena Rostova</h4>
                  <p className="text-xs text-cyan-500 font-bold">Lead Design Director</p>
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block mt-0.5 font-bold">Active in Workspace</span>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-xs font-black font-mono tracking-wider text-slate-400 uppercase">Creative Overview</h4>
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center text-xs font-medium">
                    <span className="text-slate-400">Target Deck Scope:</span>
                    <span className="font-black text-slate-200 font-mono">15 Pitch Slides</span>
                  </div>
                  <div className="flex justify-between items-center text-xs font-medium">
                    <span className="text-slate-400">Brand Style-Guide:</span>
                    <span className="font-black text-cyan-500 uppercase font-mono">Included</span>
                  </div>
                  <div className="flex justify-between items-center text-xs font-medium">
                    <span className="text-slate-400">Assigned Deliverables:</span>
                    <span className="font-black text-slate-200 font-mono">1 Video + 15 Slides</span>
                  </div>
                  <div className="flex justify-between items-center text-xs font-medium">
                    <span className="text-slate-400">NDA Surcharge status:</span>
                    <span className="font-black text-slate-200 uppercase font-mono">Protected</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t-2 border-slate-950 space-y-3">
                <button 
                  onClick={() => setActiveTab('files')}
                  className="w-full py-2.5 rounded-lg bg-slate-950 hover:bg-slate-900 text-slate-100 border-2 border-black text-xs font-black shadow-[3px_3px_0px_0px_rgba(27,25,23,1)] hover:translate-y-0.5 hover:shadow-[1px_1px_0px_0px_rgba(27,25,23,1)] transition-all cursor-pointer flex items-center justify-center space-x-1.5"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Reference Files</span>
                </button>
                <button 
                  onClick={() => setActiveTab('chat')}
                  className="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black border-2 border-black text-xs font-black shadow-[3px_3px_0px_0px_rgba(27,25,23,1)] hover:translate-y-0.5 hover:shadow-[1px_1px_0px_0px_rgba(27,25,23,1)] transition-all cursor-pointer flex items-center justify-center space-x-1.5"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>Open Direct Messenger</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FILE HUB (UPLOADER & ASSETS LIST) */}
        {activeTab === 'files' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Drag & Drop Area */}
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-8 sm:p-12 text-center transition-all duration-200 flex flex-col items-center space-y-4 relative overflow-hidden ${
                isDragActive 
                  ? 'border-cyan-500 bg-cyan-500/10' 
                  : 'border-slate-800 bg-slate-900 hover:border-cyan-500'
              }`}
              id="file-dropzone"
            >
              <div className="p-4 bg-slate-950 rounded-full border-2 border-slate-850 text-cyan-500">
                <Upload className="h-8 w-8 animate-bounce text-cyan-500" />
              </div>

              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-black text-slate-100 font-display uppercase tracking-tight">Drag & Drop Brand Reference Assets</h3>
                <p className="text-xs text-slate-400 leading-normal max-w-sm font-semibold">
                  Support formats: .PNG, .JPG, .PDF, .DOCX, .MP4, .PPTX. Your assets are instantly encrypted under Slidecraft NDAs.
                </p>
              </div>

              {/* Input dialog trigger */}
              <label className="px-4 py-2.5 bg-slate-950 hover:bg-slate-900 hover:text-white border-2 border-black hover:border-slate-850 rounded text-xs font-black text-slate-300 cursor-pointer transition-all shadow-[2px_2px_0px_0px_rgba(27,25,23,1)]">
                <span>Browse Files Manual Selection</span>
                <input 
                  type="file" 
                  multiple 
                  onChange={handleFileInput} 
                  className="hidden" 
                />
              </label>

              {isDragActive && (
                <div className="absolute inset-0 bg-slate-950/90 flex items-center justify-center">
                  <span className="text-sm font-black font-mono text-cyan-500 uppercase tracking-widest animate-pulse">Release to Encrypt File</span>
                </div>
              )}
            </div>

            {/* Assets list */}
            <div className="space-y-4 bg-slate-900 p-6 rounded-xl border-2 border-slate-800 shadow-[4px_4px_0px_0px_rgba(27,25,23,0.15)]">
              <h4 className="text-xs font-black font-mono tracking-wider text-slate-450 uppercase">Active Asset Repositories ({assetsList.length})</h4>
              
              <div className="divide-y divide-slate-850">
                {assetsList.map((asset, idx) => (
                  <div key={idx} className="py-3.5 flex items-center justify-between text-xs leading-normal font-medium">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-slate-950 rounded text-cyan-500 border border-slate-850">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div>
                        <span className="font-bold text-slate-200 block">{asset.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono uppercase font-bold">{asset.category} • {asset.size}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-black text-black uppercase bg-cyan-500 border border-black px-2 py-0.5 rounded">Ready</span>
                      <button
                        onClick={() => handleDeleteAsset(idx)}
                        className="p-1.5 bg-slate-950 hover:bg-red-950/40 text-slate-450 hover:text-red-400 border border-slate-850 hover:border-red-500 rounded transition-colors cursor-pointer"
                        title="Delete reference file"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SLIDE ANNOTATION COLLABORATIVE MOCK VIEWPORT */}
        {activeTab === 'annotations' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start animate-fadeIn">
            {/* The slide display canvas with clickable hotspot annotations */}
            <div 
              onClick={handleSlideContainerClick}
              className="md:col-span-8 bg-slate-950 aspect-[16/10] border-2 border-slate-800 rounded-xl overflow-hidden relative shadow-2xl cursor-crosshair group select-none"
            >
              <img 
                src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=1200&auto=format&fit=crop" 
                alt="Presentation Slide Preview" 
                className="w-full h-full object-cover filter brightness-75 select-none pointer-events-none"
              />

              {/* Dynamic Hotspot Markers */}
              {slideAnnotations.map((item, index) => (
                <button
                  key={item.id}
                  onClick={(e) => {
                    e.stopPropagation(); // Prevent container placement click
                    setActiveSlideComment(item.text);
                  }}
                  className="absolute w-8 h-8 rounded-full bg-cyan-500 text-black font-black text-xs flex items-center justify-center hover:scale-110 shadow-lg border-2 border-black transition-all cursor-pointer -translate-x-1/2 -translate-y-1/2 hover:bg-cyan-400"
                  style={{ top: `${item.y}%`, left: `${item.x}%` }}
                >
                  {index + 1}
                </button>
              ))}

              {/* Pulsing Pending Coordinate Target */}
              {pendingCoords && (
                <div 
                  className="absolute w-8 h-8 rounded-full bg-violet-500 text-white font-black text-xs flex items-center justify-center shadow-lg border-2 border-white animate-pulse -translate-x-1/2 -translate-y-1/2 z-10"
                  style={{ top: `${pendingCoords.y}%`, left: `${pendingCoords.x}%` }}
                >
                  +
                </div>
              )}

              <div className="absolute inset-x-4 bottom-4 py-2.5 bg-slate-950/90 border-2 border-slate-850 rounded px-4 text-center text-[10px] text-slate-300 font-mono pointer-events-none">
                {pendingCoords ? (
                  <span className="text-violet-400 font-bold">Coordinate Selected: [{pendingCoords.x}%, {pendingCoords.y}%]. Write feedback on right to pin!</span>
                ) : (
                  <span>Click anywhere on the slide above to drop a brand new dynamic hotspot comment marker.</span>
                )}
              </div>
            </div>

            {/* Comments side panel */}
            <div className="md:col-span-4 bg-slate-900 border-2 border-slate-800 rounded-xl p-6 space-y-6 flex flex-col justify-between min-h-[420px] shadow-[4px_4px_0px_0px_rgba(27,25,23,0.15)]">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-black font-mono tracking-wider text-slate-450 uppercase">Pins & Hotspots</h3>
                  <span className="text-[10px] bg-slate-950 px-2.5 py-1 text-slate-400 rounded-lg border border-slate-850 font-mono font-bold">
                    {slideAnnotations.length} active review spots
                  </span>
                </div>
                
                <div className="p-4 bg-slate-950 rounded-lg border-2 border-slate-850 text-xs text-slate-300 italic leading-relaxed font-semibold">
                  "{activeSlideComment}"
                </div>

                <div className="space-y-3 max-h-48 overflow-y-auto scrollbar-none divide-y-2 divide-slate-950 pr-2">
                  {slideAnnotations.map((item, index) => (
                    <div 
                      key={item.id} 
                      className="pt-2.5 first:pt-0 cursor-pointer group/item"
                      onClick={() => setActiveSlideComment(item.text)}
                    >
                      <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono font-bold group-hover/item:text-cyan-400 transition-colors">
                        <span>{item.creator} • {item.date}</span>
                        <span className="font-black text-cyan-500 uppercase">{item.label} [X:{item.x}%, Y:{item.y}%]</span>
                      </div>
                      <p className="text-xs text-slate-350 mt-1 font-semibold leading-relaxed group-hover/item:text-slate-100 transition-colors">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add feedback form */}
              <form onSubmit={handleAddAnnotationComment} className="pt-4 border-t-2 border-slate-950 space-y-2.5">
                <div className="text-[10px] font-mono text-slate-400 font-bold">
                  {pendingCoords ? (
                    <span className="text-violet-400 font-black">✓ PLACEMENT SET AT [{pendingCoords.x}%, {pendingCoords.y}%]</span>
                  ) : (
                    <span>No spot selected (will default to center)</span>
                  )}
                </div>
                <input
                  type="text"
                  required
                  value={customComment}
                  onChange={(e) => setCustomComment(e.target.value)}
                  placeholder={pendingCoords ? "Describe layout adjustment..." : "Click slide to choose a spot, then type here..."}
                  className="w-full bg-slate-950 border-2 border-slate-850 rounded px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 outline-none transition-all placeholder:text-slate-600 font-medium"
                />
                <button
                  type="submit"
                  disabled={!customComment.trim()}
                  className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black text-[11px] font-black rounded border-2 border-black hover:shadow-[2px_2px_0px_0px_rgba(27,25,23,1)] transition-all cursor-pointer disabled:opacity-50"
                >
                  Pin Dynamic Feedback Spot
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 4: DIRECT MESSENGER */}
        {activeTab === 'chat' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch animate-fadeIn">
            {/* Conversation Window - Left */}
            <div className="md:col-span-8 bg-slate-900 border-2 border-slate-800 rounded-xl p-6 flex flex-col justify-between h-[450px] shadow-[4px_4px_0px_0px_rgba(27,25,23,0.15)]">
              
              {/* Message thread */}
              <div className="space-y-4 overflow-y-auto pr-2 scrollbar-none flex-1 mb-4" id="portal-chat-messages">
                {chatMessages.map((msg, index) => {
                  const isUser = msg.sender.includes('You');
                  const isSystem = msg.sender.includes('System');
                  
                  if (isSystem) {
                    return (
                      <div key={index} className="flex items-center justify-center">
                        <span className="text-[10px] font-mono bg-slate-950 text-cyan-500 border-2 border-slate-850 px-3 py-1 rounded uppercase flex items-center space-x-1.5 font-bold shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                          <AlertCircle className="h-3 w-3 inline text-cyan-500" />
                          <span>{msg.text}</span>
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div 
                      key={index} 
                      className={`flex items-start gap-3 max-w-lg ${isUser ? 'ml-auto flex-row-reverse text-right' : 'text-left'}`}
                    >
                      {msg.avatar && (
                        <img 
                          src={msg.avatar} 
                          alt="Avatar" 
                          className="w-9 h-9 rounded-full border-2 border-black shrink-0 shadow-[1px_1px_0px_0px_rgba(27,25,23,1)]"
                        />
                      )}
                      <div>
                        <div className="text-[10px] font-mono text-slate-500 font-bold">
                          {msg.sender} • {msg.time}
                        </div>
                        <div className={`p-3 rounded-lg text-xs mt-1 leading-relaxed border-2 ${
                          isUser 
                            ? 'bg-cyan-50 text-slate-950 border-black font-black shadow-[2px_2px_0px_0px_rgba(27,25,23,1)]' 
                            : 'bg-slate-950 text-slate-200 border-black rounded-tl-none font-semibold'
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Chat Input form */}
              <form onSubmit={handleChatSubmit} className="flex gap-2 border-t-2 border-slate-950 pt-4">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Text Slidecraft Coordinator..."
                  className="flex-1 bg-slate-950 border-2 border-slate-850 rounded px-4 py-3 text-xs text-slate-200 focus:border-cyan-500 outline-none transition-all placeholder:text-slate-600 font-medium"
                  id="portal-chat-input"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="px-4 py-3 bg-cyan-500 hover:bg-cyan-400 text-black border-2 border-black rounded text-xs font-black hover:shadow-[2px_2px_0px_0px_rgba(27,25,23,1)] transition-all cursor-pointer flex items-center justify-center shrink-0 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>

            {/* Informational Cards - Right */}
            <div className="md:col-span-4 space-y-4">
              <div className="bg-slate-900 border-2 border-slate-800 rounded-xl p-6 space-y-4 shadow-[4px_4px_0px_0px_rgba(27,25,23,0.15)]">
                <h3 className="text-xs font-black font-mono tracking-wider text-slate-450 uppercase">Support Guidelines</h3>
                <p className="text-xs text-slate-350 leading-relaxed font-semibold">
                  Your Lead Coordinator reviews messages in real-time between 9 AM and 6 PM PST. Automated security logs scanning parses all uploaded file links instantly.
                </p>
                <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-850 flex items-start space-x-2.5 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                  <ShieldCheck className="h-4 w-4 text-cyan-500 shrink-0 mt-0.5" />
                  <span className="text-[10px] text-slate-500 font-mono leading-normal font-bold">
                    This session is secured with military-grade 256-bit AES end-to-end encryption overlays.
                  </span>
                </div>
              </div>

              <div className="bg-slate-900 p-6 rounded-xl border-2 border-slate-800 text-center space-y-3 relative overflow-hidden shadow-[4px_4px_0px_0px_rgba(27,25,23,0.15)]">
                <span className="text-[10px] font-mono text-cyan-500 uppercase font-black block">Need a design outline?</span>
                <p className="text-xs text-slate-350 leading-normal font-semibold">
                  Toggle to our AI Outline tab. The Gemini engine can brainstorm visual structures instantly.
                </p>
                <button
                  onClick={() => setActiveTab('brainstorm')}
                  className="py-2.5 px-4 rounded bg-cyan-500 hover:bg-cyan-400 border-2 border-black text-[10px] text-black font-black transition-all w-full cursor-pointer shadow-[2px_2px_0px_0px_rgba(27,25,23,1)]"
                >
                  Initialize AI Assistant
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: GEMINI AI OUTLINE BRAINSTORMER */}
        {activeTab === 'brainstorm' && (
          <div className="animate-fadeIn">
            <AIBrainstormer />
          </div>
        )}

      </div>
    </div>
  );
}
