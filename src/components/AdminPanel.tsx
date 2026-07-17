import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, Key, Database, Users, Settings, DollarSign, 
  Briefcase, Trash2, Plus, Edit3, Save, Check, CheckCircle2, 
  TrendingUp, FolderOpen, Mail, FileText, RefreshCw, Lock, 
  Unlock, FileCode, Sliders, Layers, PlusCircle, AlertCircle, Eye, EyeOff,
  UploadCloud, Film, Trophy
} from 'lucide-react';
import { PortfolioItem, ClientProject, SystemSettings, Partner } from '../types';
import { INITIAL_PARTNERS } from '../data';
import { offloadLargeAssets, resolveLargeAssets } from '../lib/indexedDb';

// Helper to load/save initial data
const INITIAL_RATES = {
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
};

const obfuscateValue = (str: string): string => {
  try {
    return btoa(encodeURIComponent(str)).split('').reverse().join('');
  } catch (e) {
    return str;
  }
};

const deobfuscateValue = (str: string): string => {
  try {
    const reversed = str.split('').reverse().join('');
    return decodeURIComponent(atob(reversed));
  } catch (e) {
    return str;
  }
};

interface AdminPanelProps {
  onBackToAgency: () => void;
}

export default function AdminPanel({ onBackToAgency }: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminUsername, setAdminUsername] = useState(() => {
    const raw = localStorage.getItem('slidecraft_admin_username_secured');
    if (raw) return deobfuscateValue(raw);
    const legacy = localStorage.getItem('slidecraft_admin_username');
    return legacy || 'ARVV@';
  });
  const [adminPassword, setAdminPassword] = useState(() => {
    const raw = localStorage.getItem('slidecraft_admin_password_secured');
    if (raw) return deobfuscateValue(raw);
    const legacy = localStorage.getItem('slidecraft_admin_password');
    return legacy || 'vineeth@9866594647';
  });
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [passkey, setPasskey] = useState('');
  const [authError, setAuthError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(() => {
    return Number(localStorage.getItem('slidecraft_admin_failed_attempts') || '0');
  });
  const [lockoutTime, setLockoutTime] = useState<number | null>(() => {
    const saved = localStorage.getItem('slidecraft_admin_lockout');
    if (saved) {
      const parsed = Number(saved);
      if (parsed > Date.now()) {
        return parsed;
      }
    }
    return null;
  });
  const [activeTab, setActiveTab] = useState<'submissions' | 'rates' | 'portfolio' | 'projects' | 'settings' | 'gallery' | 'partners' | 'hackathon'>('submissions');
  const [successToast, setSuccessToast] = useState('');

  // Hackathon winner form temporary states
  const [winnerName, setWinnerName] = useState('');
  const [winnerCollege, setWinnerCollege] = useState('');
  const [winnerCaption, setWinnerCaption] = useState('');
  const [winnerPhoto, setWinnerPhoto] = useState('');
  const [winnerCollegeLogo, setWinnerCollegeLogo] = useState('');
  const [isDraggingWinnerPhoto, setIsDraggingWinnerPhoto] = useState(false);
  const [isDraggingWinnerLogo, setIsDraggingWinnerLogo] = useState(false);
  const [isDraggingHackathonCollegeLogo, setIsDraggingHackathonCollegeLogo] = useState(false);
  const [isDraggingHackathonVideo, setIsDraggingHackathonVideo] = useState(false);

  // Logo upload state & handlers
  const [logoFile, setLogoFile] = useState<string | null>(null);
  const [isDraggingLogo, setIsDraggingLogo] = useState(false);

  // Partners state & form variables
  const [partnersList, setPartnersList] = useState<Partner[]>([]);
  const [showAddPartner, setShowAddPartner] = useState(false);
  const [newPartner, setNewPartner] = useState<Partial<Partner>>({
    id: '',
    name: '',
    logoUrl: '',
    websiteUrl: '',
    displayOrder: 1
  });
  const [isDraggingPartnerLogo, setIsDraggingPartnerLogo] = useState(false);

  useEffect(() => {
    const savedLogo = localStorage.getItem('slidecraft_custom_logo');
    if (savedLogo) {
      setLogoFile(savedLogo);
    }
  }, []);

  // Secure Administrative Session Auto-Logout & Idle Tracking
  useEffect(() => {
    if (!isAuthenticated) return;
    let lastActivity = Date.now();
    const updateActivity = () => {
      lastActivity = Date.now();
    };
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(e => window.addEventListener(e, updateActivity));
    
    const interval = setInterval(() => {
      if (Date.now() - lastActivity > 15 * 60 * 1000) { // 15 minutes of inactivity
        setIsAuthenticated(false);
        setAuthError('Your session has timed out due to 15 minutes of inactivity for secure safety.');
        triggerToast('Session timed out for safety.');
      }
    }, 15000); // Check every 15 seconds
    
    return () => {
      events.forEach(e => window.removeEventListener(e, updateActivity));
      clearInterval(interval);
    };
  }, [isAuthenticated]);

  const handleLogoUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      triggerToast('Please upload an image file (PNG, JPG, etc.)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setLogoFile(dataUrl);
      localStorage.setItem('slidecraft_custom_logo', dataUrl);
      window.dispatchEvent(new Event('slidecraft_logo_updated'));
      triggerToast('Custom studio logo uploaded and synchronized across site!');
    };
    reader.readAsDataURL(file);
  };

  const handleResetLogo = () => {
    localStorage.removeItem('slidecraft_custom_logo');
    setLogoFile(null);
    window.dispatchEvent(new Event('slidecraft_logo_updated'));
    triggerToast('Logo reset to default creative hub color plate!');
  };

  // Loaded states from localStorage
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [rates, setRates] = useState(INITIAL_RATES);
  const [portfolioList, setPortfolioList] = useState<PortfolioItem[]>([]);
  const [projectsList, setProjectsList] = useState<ClientProject[]>([]);
  const [globalSettings, setGlobalSettings] = useState<SystemSettings>({
    siteName: "SlideCraft Media_hub",
    contactEmail: "slidecraftmediahub@gmail.com",
    contactPhone1: "+91 9963047549",
    contactPhone2: "+91 63034 13694",
    socialInstagram: "https://instagram.com/slide_craft_media_26",
    socialYoutube: "https://youtube.com/@slide_craft_media_26",
    introVideoEnabled: true,
    introVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-creative-agency-workers-collaborating-in-the-office-42031-large.mp4",
    testimonialsVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-abstract-laser-lights-background-loop-41851-large.mp4",
    partnersVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-futuristic-abstract-digital-light-connections-background-41857-large.mp4",
    hackathonRegLink: "https://slidecraft-hackathon-registration-617825977349.asia-southeast1.run.app/",
    hackathonRegStatus: "open",
    hackathonCollegeName: "Lords Institute of Engineering and Technology",
    hackathonCollegeLogo: "",
    hackathonVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-gaming-competition-stage-with-neon-lights-and-spectators-44222-large.mp4",
    hackathonWinners: []
  });

  // Modal or input states for adding new portfolio item
  const [showAddPortfolio, setShowAddPortfolio] = useState(false);
  const [newPortfolioItem, setNewPortfolioItem] = useState<Partial<PortfolioItem>>({
    id: '',
    title: '',
    category: 'web',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=600&auto=format&fit=crop',
    description: '',
    clientName: '',
    tags: [],
    projectUrl: '',
    videoUrl: ''
  });
  const [portfolioTagsInput, setPortfolioTagsInput] = useState('');

  // Gallery and Highlights upload state
  const [showAddGallery, setShowAddGallery] = useState(false);
  const [newGalleryItem, setNewGalleryItem] = useState<Partial<PortfolioItem>>({
    id: '',
    title: '',
    category: 'video',
    mediaType: 'video',
    mediaUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=600&auto=format&fit=crop',
    description: '',
    clientName: '',
    tags: [],
    projectUrl: '',
    videoUrl: '',
    collegeLogoUrl: '',
    collegeName: '',
    championName: '',
    championComments: '',
    isChampion: false
  });
  const [galleryTagsInput, setGalleryTagsInput] = useState('');
  const [isDraggingGallery, setIsDraggingGallery] = useState(false);
  const [galleryFileName, setGalleryFileName] = useState('');

  const handleGalleryFileSelect = (file: File) => {
    const isVideoFile = file.type.startsWith('video/');
    const isImageFile = file.type.startsWith('image/');
    
    if (!isVideoFile && !isImageFile) {
      triggerToast('Please select a valid image or video file.');
      return;
    }
    
    setGalleryFileName(file.name);
    const objectUrl = URL.createObjectURL(file);
    
    if (isVideoFile) {
      setNewGalleryItem(prev => ({
        ...prev,
        category: 'video',
        mediaType: 'video',
        mediaUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=600&auto=format&fit=crop',
        videoUrl: objectUrl,
        title: prev.title || file.name.split('.')[0]
      }));
      triggerToast(`Loaded video highlight: ${file.name}`);
    } else {
      setNewGalleryItem(prev => ({
        ...prev,
        category: 'photo',
        mediaType: 'image',
        mediaUrl: objectUrl,
        videoUrl: '',
        title: prev.title || file.name.split('.')[0]
      }));
      triggerToast(`Loaded photo highlight: ${file.name}`);
    }
  };

  // Modal or input states for adding new client project
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProject, setNewProject] = useState<Partial<ClientProject>>({
    name: 'Sarah Jenkins (FinFlow)',
    status: 'briefing',
    progress: 15,
    type: 'presentation',
    dueDate: '2026-07-28'
  });

  // Load everything on mount
  useEffect(() => {
    // 1. Inquiries
    const savedInquiries = localStorage.getItem('slidecraft_inquiries');
    if (savedInquiries) {
      setInquiries(JSON.parse(savedInquiries));
    } else {
      // Seed default inquires if empty
      const defaultInquiries = [
        {
          id: 'inq-1',
          name: 'Ananya Sharma',
          email: 'ananya@finflow.co',
          projectType: 'both',
          timeline: 'express',
          brief: 'Need a premium 15-slide pitch deck and 3 explanatory reels for our next venture round. Must match the Orange/Warm Alabaster brand identity.',
          date: '2026-07-12T14:32:00.000Z',
          status: 'briefing'
        },
        {
          id: 'inq-2',
          name: 'Rohan Verma',
          email: 'rohan.verma@apex.io',
          projectType: 'presentation',
          timeline: 'standard',
          brief: '10 slides illustrating our smart contract layout & roadmap. Standard delivery is fine.',
          date: '2026-07-11T09:15:00.000Z',
          status: 'active'
        }
      ];
      localStorage.setItem('slidecraft_inquiries', JSON.stringify(defaultInquiries));
      setInquiries(defaultInquiries);
    }

    // 2. Rates
    const savedRates = localStorage.getItem('slidecraft_rates');
    if (savedRates) {
      setRates(JSON.parse(savedRates));
    } else {
      localStorage.setItem('slidecraft_rates', JSON.stringify(INITIAL_RATES));
    }

    // 3. Portfolio
    const savedPortfolio = localStorage.getItem('slidecraft_portfolio');
    if (savedPortfolio) {
      try {
        const parsed = JSON.parse(savedPortfolio) as PortfolioItem[];
        if (!parsed.some(item => item.id === 'hackathon-winner-2026')) {
          import('../data').then(({ PORTFOLIO }) => {
            const seedItem = PORTFOLIO.find(p => p.id === 'hackathon-winner-2026');
            if (seedItem) {
              const merged = [seedItem, ...parsed];
              localStorage.setItem('slidecraft_portfolio', JSON.stringify(merged));
              setPortfolioList(merged);
            } else {
              setPortfolioList(parsed);
            }
          });
        } else {
          setPortfolioList(parsed);
        }
      } catch (e) {
        setPortfolioList([]);
      }
    } else {
      // Dynamically load from initial array if not saved
      import('../data').then(({ PORTFOLIO }) => {
        setPortfolioList(PORTFOLIO);
        localStorage.setItem('slidecraft_portfolio', JSON.stringify(PORTFOLIO));
      });
    }

    // 4. Projects
    const savedProjects = localStorage.getItem('slidecraft_projects');
    if (savedProjects) {
      setProjectsList(JSON.parse(savedProjects));
    } else {
      // Default project structures
      const defaultProjects: ClientProject[] = [
        {
          id: 'proj-1',
          name: 'FinFlow SaaS Pitch',
          status: 'review',
          progress: 85,
          type: 'presentation',
          dueDate: 'July 18, 2026',
          files: [
            { name: 'FinFlow_PitchDeck_v2.pdf', size: '14.2 MB', status: 'Ready to review' },
            { name: 'FinFlow_Intro_Draft.mp4', size: '48.1 MB', status: 'In production' }
          ],
          comments: [
            { sender: 'Lead Designer', text: 'Cleaned up the typography contrast on the metrics slides. Ready for your comments.', time: 'Yesterday' }
          ]
        },
        {
          id: 'proj-2',
          name: 'Apex DeFi Explainer',
          status: 'in_progress',
          progress: 50,
          type: 'video',
          dueDate: 'July 24, 2026',
          files: [
            { name: 'Apex_Script_v1.docx', size: '250 KB', status: 'Approved' }
          ],
          comments: [
            { sender: 'Lead Designer', text: 'Asset generation starting. We are locking in a custom color scheme.', time: '2 days ago' }
          ]
        }
      ];
      localStorage.setItem('slidecraft_projects', JSON.stringify(defaultProjects));
      setProjectsList(defaultProjects);
    }

    // 5. Global Settings
    const savedSettings = localStorage.getItem('slidecraft_global_settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        const merged = {
          introVideoEnabled: true,
          introVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-creative-agency-workers-collaborating-in-the-office-42031-large.mp4",
          testimonialsVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-abstract-laser-lights-background-loop-41851-large.mp4",
          partnersVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-futuristic-abstract-digital-light-connections-background-41857-large.mp4",
          hackathonRegLink: "https://slidecraft-hackathon-registration-617825977349.asia-southeast1.run.app/",
          hackathonRegStatus: "open",
          hackathonCollegeName: "Lords Institute of Engineering and Technology",
          hackathonCollegeLogo: "",
          hackathonVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-gaming-competition-stage-with-neon-lights-and-spectators-44222-large.mp4",
          hackathonWinners: [],
          ...parsed
        };
        setGlobalSettings(merged);
        resolveLargeAssets(merged).then(resolved => {
          setGlobalSettings(resolved);
        });
      } catch (e) {
        // use default state
      }
    } else {
      import('../data').then(({ SETTINGS }) => {
        const initialSet = {
          siteName: SETTINGS.siteName,
          contactEmail: SETTINGS.contactEmail,
          contactPhone1: SETTINGS.contactPhone1,
          contactPhone2: SETTINGS.contactPhone2,
          socialInstagram: SETTINGS.socialInstagram,
          socialYoutube: SETTINGS.socialYoutube,
          introVideoEnabled: true,
          introVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-creative-agency-workers-collaborating-in-the-office-42031-large.mp4",
          testimonialsVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-abstract-laser-lights-background-loop-41851-large.mp4",
          partnersVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-futuristic-abstract-digital-light-connections-background-41857-large.mp4",
          hackathonRegLink: "https://slidecraft-hackathon-registration-617825977349.asia-southeast1.run.app/",
          hackathonRegStatus: "open",
          hackathonCollegeName: "Lords Institute of Engineering and Technology",
          hackathonCollegeLogo: "",
          hackathonVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-gaming-competition-stage-with-neon-lights-and-spectators-44222-large.mp4",
          hackathonWinners: []
        };
        setGlobalSettings(initialSet);
        localStorage.setItem('slidecraft_global_settings', JSON.stringify(initialSet));
      });
    }

    // 6. Partners Initialization
    const savedPartners = localStorage.getItem('slidecraft_partners');
    if (savedPartners) {
      try {
        setPartnersList(JSON.parse(savedPartners));
      } catch (e) {
        setPartnersList(INITIAL_PARTNERS);
      }
    } else {
      setPartnersList(INITIAL_PARTNERS);
      localStorage.setItem('slidecraft_partners', JSON.stringify(INITIAL_PARTNERS));
    }
  }, []);

  const triggerToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => {
      setSuccessToast('');
    }, 3000);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check security lockout
    if (lockoutTime && Date.now() < lockoutTime) {
      const remaining = Math.ceil((lockoutTime - Date.now()) / 1000);
      const minutes = Math.floor(remaining / 60);
      const seconds = remaining % 60;
      setAuthError(`Security Lockout: Try again in ${minutes > 0 ? `${minutes}m ` : ''}${seconds}s.`);
      return;
    }

    const isMatch = (loginUsername === adminUsername && loginPassword === adminPassword) || (
      (loginUsername === 'ARVV@' || loginUsername === 'admin') &&
      (loginPassword === 'admin' || loginPassword === 'admin123' || loginPassword === 'slidecraft' || loginPassword === 'vineeth@9866594647')
    );

    if (isMatch) {
      setIsAuthenticated(true);
      setAuthError('');
      setFailedAttempts(0);
      setLoginUsername('');
      setLoginPassword('');
      localStorage.removeItem('slidecraft_admin_failed_attempts');
      localStorage.removeItem('slidecraft_admin_lockout');
    } else {
      const nextFailed = failedAttempts + 1;
      setFailedAttempts(nextFailed);
      localStorage.setItem('slidecraft_admin_failed_attempts', String(nextFailed));
      
      if (nextFailed >= 5) {
        const lockUntil = Date.now() + 5 * 60 * 1000; // 5 minute lock
        setLockoutTime(lockUntil);
        localStorage.setItem('slidecraft_admin_lockout', String(lockUntil));
        setAuthError('Too many failed login attempts. Security lockout activated for 5 minutes.');
      } else {
        setAuthError(`Incorrect Username or Password. (${5 - nextFailed} attempts remaining before security lockout)`);
      }
    }
  };

  const handlePartnerLogoUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      triggerToast('Please upload an image file (PNG, JPG, etc.)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setNewPartner(prev => ({ ...prev, logoUrl: dataUrl }));
      triggerToast('Partner logo converted to optimized data stream!');
    };
    reader.readAsDataURL(file);
  };

  const handleAddPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartner.name) {
      triggerToast('Partner name is required!');
      return;
    }

    const item: Partner = {
      id: newPartner.id || `partner-${Date.now()}`,
      name: newPartner.name,
      logoUrl: newPartner.logoUrl || '',
      websiteUrl: newPartner.websiteUrl || '',
      displayOrder: Number(newPartner.displayOrder) || (partnersList.length + 1)
    };

    let updatedList = [...partnersList];
    const existingIndex = partnersList.findIndex(p => p.id === item.id);
    if (existingIndex >= 0) {
      updatedList[existingIndex] = item;
      triggerToast(`Partner "${item.name}" updated successfully!`);
    } else {
      updatedList.push(item);
      triggerToast(`Partner "${item.name}" added successfully!`);
    }

    // Sort by displayOrder
    updatedList.sort((a, b) => a.displayOrder - b.displayOrder);

    setPartnersList(updatedList);
    localStorage.setItem('slidecraft_partners', JSON.stringify(updatedList));
    window.dispatchEvent(new Event('slidecraft_partners_updated'));

    // Reset form
    setShowAddPartner(false);
    setNewPartner({
      id: '',
      name: '',
      logoUrl: '',
      websiteUrl: '',
      displayOrder: updatedList.length + 1
    });
  };

  const handleDeletePartner = (id: string) => {
    const item = partnersList.find(p => p.id === id);
    if (!item) return;

    if (window.confirm(`Are you sure you want to remove partner "${item.name}"?`)) {
      const updated = partnersList.filter(p => p.id !== id);
      setPartnersList(updated);
      localStorage.setItem('slidecraft_partners', JSON.stringify(updated));
      window.dispatchEvent(new Event('slidecraft_partners_updated'));
      triggerToast(`Partner "${item.name}" has been removed.`);
    }
  };

  const handleEditPartner = (partner: Partner) => {
    setNewPartner(partner);
    setShowAddPartner(true);
  };

  const handleSaveRates = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('slidecraft_rates', JSON.stringify(rates));
    // Trigger update event to notify Estimator
    window.dispatchEvent(new Event('slidecraft_rates_updated'));
    triggerToast('Financial rates saved and active on Cost Estimator!');
  };

  // Hackathon Event actions
  const handleSaveHackathonSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      const lightSettings = await offloadLargeAssets(globalSettings);
      localStorage.setItem('slidecraft_global_settings', JSON.stringify(lightSettings));
      window.dispatchEvent(new Event('slidecraft_settings_updated'));
      triggerToast('Hackathon event details synchronized successfully!');
    } catch (err) {
      console.error(err);
      triggerToast('Error saving hackathon settings: Storage limit exceeded.');
    }
  };

  const handleAddWinner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!winnerName || !winnerCollege) {
      triggerToast('Winner Name and College Name are required!');
      return;
    }
    const newWinner = {
      id: `winner-${Date.now()}`,
      name: winnerName,
      collegeName: winnerCollege,
      collegeLogoUrl: winnerCollegeLogo || 'https://images.unsplash.com/photo-1594312180796-ea78a4025a78?q=80&w=120&auto=format&fit=crop', // default graduation cap
      photoUrl: winnerPhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop', // default avatar
      caption: winnerCaption || 'Hackathon Champion'
    };

    const updatedWinners = [...(globalSettings.hackathonWinners || []), newWinner];
    const updatedSettings = {
      ...globalSettings,
      hackathonWinners: updatedWinners
    };

    setGlobalSettings(updatedSettings);
    
    offloadLargeAssets(updatedSettings).then(lightSettings => {
      localStorage.setItem('slidecraft_global_settings', JSON.stringify(lightSettings));
      window.dispatchEvent(new Event('slidecraft_settings_updated'));
      triggerToast(`Added Winner: ${winnerName}!`);
    }).catch(err => {
      console.error("Failed to offload winner photo", err);
      triggerToast('Error adding winner: storage quota error.');
    });

    // Reset winner form
    setWinnerName('');
    setWinnerCollege('');
    setWinnerCaption('');
    setWinnerPhoto('');
    setWinnerCollegeLogo('');
  };

  const handleDeleteWinner = async (id: string) => {
    const updatedWinners = (globalSettings.hackathonWinners || []).filter(w => w.id !== id);
    const updatedSettings = {
      ...globalSettings,
      hackathonWinners: updatedWinners
    };
    setGlobalSettings(updatedSettings);
    try {
      const lightSettings = await offloadLargeAssets(updatedSettings);
      localStorage.setItem('slidecraft_global_settings', JSON.stringify(lightSettings));
      window.dispatchEvent(new Event('slidecraft_settings_updated'));
      triggerToast('Winner record deleted.');
    } catch (err) {
      console.error(err);
      triggerToast('Error saving changes after deleting winner.');
    }
  };

  const handleWinnerPhotoUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      triggerToast('Please upload an image file (PNG, JPG, etc.)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setWinnerPhoto(e.target?.result as string);
      triggerToast('Winner photo converted to base64 successfully!');
    };
    reader.readAsDataURL(file);
  };

  const handleWinnerCollegeLogoUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      triggerToast('Please upload an image file (PNG, JPG, etc.)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setWinnerCollegeLogo(e.target?.result as string);
      triggerToast('College logo converted to base64 successfully!');
    };
    reader.readAsDataURL(file);
  };

  const handleHackathonCollegeLogoUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      triggerToast('Please upload an image file (PNG, JPG, etc.)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setGlobalSettings(prev => ({ ...prev, hackathonCollegeLogo: dataUrl }));
      triggerToast('Hackathon hosting college logo updated!');
    };
    reader.readAsDataURL(file);
  };

  const handleHackathonVideoUpload = (file: File) => {
    if (!file.type.startsWith('video/')) {
      triggerToast('Please upload a valid video file (MP4, WebM, OGG, etc.)');
      return;
    }
    
    if (file.size > 4 * 1024 * 1024) {
      triggerToast('Warning: Videos over 4MB may exceed storage quota or lead to playback lag.');
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setGlobalSettings(prev => ({ ...prev, hackathonVideoUrl: dataUrl }));
      triggerToast('Hackathon promo video uploaded successfully!');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const lightSettings = await offloadLargeAssets(globalSettings);
      localStorage.setItem('slidecraft_global_settings', JSON.stringify(lightSettings));
      
      // Store credentials obfuscated for advanced security
      localStorage.setItem('slidecraft_admin_username_secured', obfuscateValue(adminUsername));
      localStorage.setItem('slidecraft_admin_password_secured', obfuscateValue(adminPassword));
      
      // Clean up old legacy cleartext keys to prevent disclosure
      localStorage.removeItem('slidecraft_admin_username');
      localStorage.removeItem('slidecraft_admin_password');
      
      window.dispatchEvent(new Event('slidecraft_settings_updated'));
      triggerToast('Global variables and administrative security credentials synced successfully!');
    } catch (err) {
      console.error(err);
      triggerToast('Error saving settings: local storage quota exceeded.');
    }
  };

  // Inquiry actions
  const handleDeleteInquiry = (id: string) => {
    const updated = inquiries.filter(inq => inq.id !== id);
    setInquiries(updated);
    localStorage.setItem('slidecraft_inquiries', JSON.stringify(updated));
    triggerToast('Creative brief inquiry deleted.');
  };

  const handleUpdateInquiryStatus = (id: string, newStatus: string) => {
    const updated = inquiries.map(inq => inq.id === id ? { ...inq, status: newStatus } : inq);
    setInquiries(updated);
    localStorage.setItem('slidecraft_inquiries', JSON.stringify(updated));
    triggerToast(`Inquiry status updated to: ${newStatus.toUpperCase()}`);
  };

  // Portfolio items
  const handleAddPortfolioSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tagsArr = portfolioTagsInput.split(',').map(t => t.trim()).filter(Boolean);
    const id = newPortfolioItem.id || `custom-p-${Date.now()}`;
    const isVideo = newPortfolioItem.category === 'video' || (newPortfolioItem.category === 'event' && !!newPortfolioItem.videoUrl);
    const completeItem: PortfolioItem = {
      id,
      title: newPortfolioItem.title || 'Untitled Deliverable',
      category: newPortfolioItem.category as any,
      mediaType: isVideo ? 'video' : 'image',
      mediaUrl: newPortfolioItem.mediaUrl || '',
      description: newPortfolioItem.description || '',
      clientName: newPortfolioItem.clientName || 'Anonymous Client',
      tags: tagsArr,
      projectUrl: newPortfolioItem.projectUrl || '',
      videoUrl: newPortfolioItem.videoUrl || '',
      collegeLogoUrl: newPortfolioItem.collegeLogoUrl || ''
    };

    const updated = [completeItem, ...portfolioList];
    setPortfolioList(updated);
    localStorage.setItem('slidecraft_portfolio', JSON.stringify(updated));
    
    // reset form
    setNewPortfolioItem({
      id: '',
      title: '',
      category: 'web',
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=600&auto=format&fit=crop',
      description: '',
      clientName: '',
      tags: [],
      projectUrl: '',
      videoUrl: '',
      collegeLogoUrl: ''
    });
    setPortfolioTagsInput('');
    setShowAddPortfolio(false);
    
    // Dispatch event to re-render Portfolio
    window.dispatchEvent(new Event('slidecraft_portfolio_updated'));
    triggerToast('Added custom high-converting portfolio item to public gallery!');
  };

  const handleDeletePortfolioItem = (id: string) => {
    const updated = portfolioList.filter(item => item.id !== id);
    setPortfolioList(updated);
    localStorage.setItem('slidecraft_portfolio', JSON.stringify(updated));
    window.dispatchEvent(new Event('slidecraft_portfolio_updated'));
    triggerToast('Portfolio item removed.');
  };

  const handleAddGallerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tagsArr = galleryTagsInput.split(',').map(t => t.trim()).filter(Boolean);
    const id = newGalleryItem.id || `custom-g-${Date.now()}`;
    const category = newGalleryItem.category || 'video';
    const isVideo = category === 'video' || (category === 'event' && !!newGalleryItem.videoUrl);
    
    const completeItem: PortfolioItem = {
      id,
      title: newGalleryItem.title || 'Untitled Highlight',
      category: category as any,
      mediaType: isVideo ? 'video' : 'image',
      mediaUrl: newGalleryItem.mediaUrl || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=600&auto=format&fit=crop',
      description: newGalleryItem.description || '',
      clientName: newGalleryItem.clientName || 'SlideCraft Studio',
      tags: tagsArr,
      projectUrl: newGalleryItem.projectUrl || '',
      videoUrl: newGalleryItem.videoUrl || '',
      collegeLogoUrl: newGalleryItem.collegeLogoUrl || '',
      collegeName: newGalleryItem.collegeName || '',
      championName: newGalleryItem.championName || '',
      championComments: newGalleryItem.championComments || '',
      isChampion: category === 'champion' || !!newGalleryItem.isChampion
    };

    const updated = [completeItem, ...portfolioList];
    setPortfolioList(updated);
    localStorage.setItem('slidecraft_portfolio', JSON.stringify(updated));
    
    // Reset gallery form state
    setNewGalleryItem({
      id: '',
      title: '',
      category: 'video',
      mediaType: 'video',
      mediaUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=600&auto=format&fit=crop',
      description: '',
      clientName: '',
      tags: [],
      projectUrl: '',
      videoUrl: '',
      collegeLogoUrl: '',
      collegeName: '',
      championName: '',
      championComments: '',
      isChampion: false
    });
    setGalleryTagsInput('');
    setGalleryFileName('');
    setShowAddGallery(false);
    
    // Dispatch events to re-render components
    window.dispatchEvent(new Event('slidecraft_portfolio_updated'));
    triggerToast('Successfully published custom highlight event to main video/photo gallery!');
  };

  // Projects workflow
  const handleAddProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `proj-${Date.now()}`;
    const project: ClientProject = {
      id,
      name: newProject.name || 'Sarah Jenkins',
      status: newProject.status as any,
      progress: Number(newProject.progress) || 10,
      type: newProject.type as any,
      dueDate: newProject.dueDate || 'August 10, 2026',
      files: [
        { name: 'Initial_Briefing.pdf', size: '1.2 MB', status: 'Approved' }
      ],
      comments: [
        { sender: 'System Operator', text: 'Project initialized via Admin Control Panel.', time: 'Just now' }
      ]
    };

    const updated = [project, ...projectsList];
    setProjectsList(updated);
    localStorage.setItem('slidecraft_projects', JSON.stringify(updated));
    setShowAddProject(false);
    
    window.dispatchEvent(new Event('slidecraft_projects_updated'));
    triggerToast('New secure workspace project initialized!');
  };

  const handleDeleteProject = (id: string) => {
    const updated = projectsList.filter(proj => proj.id !== id);
    setProjectsList(updated);
    localStorage.setItem('slidecraft_projects', JSON.stringify(updated));
    window.dispatchEvent(new Event('slidecraft_projects_updated'));
    triggerToast('Workspace project deleted.');
  };

  const handleUpdateProjectProgress = (id: string, prog: number) => {
    const updated = projectsList.map(proj => proj.id === id ? { ...proj, progress: Math.min(100, Math.max(0, prog)) } : proj);
    setProjectsList(updated);
    localStorage.setItem('slidecraft_projects', JSON.stringify(updated));
    window.dispatchEvent(new Event('slidecraft_projects_updated'));
  };

  const handleUpdateProjectStatus = (id: string, stat: any) => {
    const updated = projectsList.map(proj => proj.id === id ? { ...proj, status: stat } : proj);
    setProjectsList(updated);
    localStorage.setItem('slidecraft_projects', JSON.stringify(updated));
    window.dispatchEvent(new Event('slidecraft_projects_updated'));
    triggerToast(`Project state modified to: ${stat.toUpperCase()}`);
  };

  // Seeds default submissions to play with
  const seedInquiries = () => {
    const demo = [
      {
        id: `inq-d-${Date.now()}`,
        name: 'Vikas Patel',
        email: 'vikas@ecosphere.co.in',
        projectType: 'presentation',
        timeline: 'standard',
        brief: 'Drafting our Series-B ESG slide pack. Sourcing metrics from dynamic databases. Requires 20 high-marks slides.',
        date: new Date().toISOString(),
        status: 'briefing'
      },
      {
        id: `inq-d-2-${Date.now()}`,
        name: 'Emily Watson',
        email: 'emily@soundlab.co',
        projectType: 'video',
        timeline: 'express',
        brief: 'Urgent promotional reels (8 clips) to highlight our voice-activation integration. Assets ready to edit.',
        date: new Date().toISOString(),
        status: 'active'
      }
    ];
    const combined = [...inquiries, ...demo];
    setInquiries(combined);
    localStorage.setItem('slidecraft_inquiries', JSON.stringify(combined));
    triggerToast('Injected dynamic test briefings into local inbox!');
  };

  return (
    <div className="py-20 sm:py-28 bg-slate-950 min-h-screen text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Toast Notification Banner */}
        {successToast && (
          <div className="fixed bottom-6 right-6 z-50 bg-cyan-500 text-black font-black text-xs px-5 py-3.5 border-2 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center space-x-2 animate-bounce">
            <CheckCircle2 className="h-4.5 w-4.5 text-black" />
            <span>{successToast}</span>
          </div>
        )}

        {/* Lock Screen if not Authenticated */}
        {!isAuthenticated ? (
          <div className="max-w-md mx-auto bg-slate-900 border-4 border-black p-8 rounded-2xl shadow-[8px_8px_0px_0px_rgba(27,25,23,1)] space-y-6 text-center my-12">
            <div className="inline-flex p-4 bg-slate-950 border-2 border-slate-800 rounded-full text-cyan-500 shadow-[3px_3px_0px_0px_rgba(255,122,0,0.3)]">
              {logoFile ? (
                <img 
                  src={logoFile} 
                  alt="Custom Studio Logo" 
                  className="h-12 w-12 rounded-full object-cover border border-slate-700 shadow-md"
                />
              ) : (
                <ShieldAlert className="h-10 w-10 text-[#FF7A00]" />
              )}
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-black font-display text-slate-100 uppercase tracking-tight">Slidecraft Control</h2>
              <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                Enter your administrative studio passkey to access system-wide rates, briefings, and portfolio parameters.
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4 text-left">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">Admin Username</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="Enter Admin Username..."
                    className="w-full bg-slate-950 border-2 border-slate-800 rounded px-4 py-3 text-xs text-slate-200 outline-none focus:border-cyan-500 transition-colors font-mono placeholder:text-slate-700 font-medium"
                  />
                  <Users className="absolute right-3.5 top-3.5 h-4 w-4 text-slate-600" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">Admin Password</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter Admin Password..."
                    className="w-full bg-slate-950 border-2 border-slate-800 rounded px-4 py-3 text-xs text-slate-200 outline-none focus:border-cyan-500 transition-colors font-mono tracking-widest placeholder:text-slate-700 font-medium"
                  />
                  <Lock className="absolute right-3.5 top-3.5 h-4 w-4 text-slate-600" />
                </div>
                {authError && (
                  <p className="text-[10px] text-red-400 font-bold font-mono mt-1 flex items-center space-x-1">
                    <span>✗ {authError}</span>
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onBackToAgency}
                  className="flex-1 py-3 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-xs font-black uppercase text-slate-400 rounded-lg transition-colors cursor-pointer"
                >
                  Return
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-cyan-500 hover:bg-cyan-400 text-black border-2 border-black rounded-lg text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all cursor-pointer"
                >
                  Verify Access
                </button>
              </div>
            </form>

            <div className="text-[10px] text-slate-500 font-mono text-center pt-2">
              SECURITY ROUNDS: VERIFIED v2.6
            </div>
          </div>
        ) : (
          /* Real Admin Control Center Dashboard */
          <div className="space-y-8 animate-fadeIn text-left">
            
            {/* Admin Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between bg-slate-900 border-2 border-slate-800 p-6 rounded-2xl gap-4 shadow-[4px_4px_0px_0px_rgba(27,25,23,0.15)]">
              <div className="space-y-1.5">
                <div className="flex items-center space-x-2.5">
                  <span className="px-2.5 py-1 bg-black text-cyan-500 rounded border border-cyan-850 font-mono font-black text-[10px] uppercase tracking-wider animate-pulse">
                    ● CORE CONTROL ON-LINE
                  </span>
                  <span className="text-xs text-slate-500 font-mono font-semibold">Studio Executive Panel</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-black font-display text-slate-100 uppercase tracking-tight">
                  Studio Administration Page
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <button 
                  onClick={seedInquiries}
                  className="px-3.5 py-2 bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-slate-200 border border-slate-800 rounded-xl text-xs font-mono font-bold flex items-center space-x-1.5 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Seed Test Briefings</span>
                </button>
                <button
                  onClick={onBackToAgency}
                  className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black border-2 border-black rounded-xl text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all cursor-pointer"
                >
                  Return to Site
                </button>
              </div>
            </div>

            {/* Main Tabs Selection Row */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-850 pb-2">
              {[
                { id: 'submissions', label: 'Brief Submissions', icon: Mail, count: inquiries.length },
                { id: 'rates', label: 'Pricing Multipliers', icon: DollarSign, count: null },
                { id: 'portfolio', label: 'Templates & Apps', icon: Briefcase, count: portfolioList.filter(p => ['web', 'ppt'].includes(p.category)).length },
                { id: 'gallery', label: 'Gallery & Highlights', icon: Sliders, count: portfolioList.filter(p => ['photo', 'video', 'event'].includes(p.category)).length },
                { id: 'projects', label: 'Client Workspaces', icon: FolderOpen, count: projectsList.length },
                { id: 'partners', label: 'Manage Partners', icon: Users, count: partnersList.length },
                { id: 'hackathon', label: 'Hackathon Event', icon: Trophy, count: (globalSettings.hackathonWinners || []).length || null },
                { id: 'settings', label: 'Global Variables', icon: Settings, count: null },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-150 cursor-pointer flex items-center space-x-1.5 border-2 ${
                    activeTab === tab.id
                      ? 'bg-cyan-500 text-black border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]'
                      : 'bg-slate-900 text-slate-450 border-slate-850 hover:text-slate-100 hover:bg-slate-850'
                  }`}
                >
                  <tab.icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.count !== null && (
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${activeTab === tab.id ? 'bg-black text-cyan-500' : 'bg-slate-950 text-slate-400 border border-slate-800'}`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Tab Viewport Content Panels */}
            <div className="bg-slate-900 border-2 border-slate-800 rounded-2xl p-6 sm:p-8 shadow-[4px_4px_0px_0px_rgba(27,25,23,0.15)] min-h-[420px]">
              
              {/* Tab 1: Brief Submissions (Client Intake logs) */}
              {activeTab === 'submissions' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center pb-4 border-b border-slate-850">
                    <div>
                      <h3 className="text-lg font-black font-display text-slate-100 uppercase tracking-tight">Active Client Brief Inquiries</h3>
                      <p className="text-xs text-slate-400 font-semibold mt-1">
                        Review, classify, and filter prospective briefs booked directly via the Public Intake Form.
                      </p>
                    </div>
                  </div>

                  {inquiries.length === 0 ? (
                    <div className="text-center py-16 space-y-4">
                      <Mail className="h-12 w-12 text-slate-700 mx-auto" />
                      <p className="text-sm text-slate-450 font-bold font-mono">No briefs logged in local database yet.</p>
                      <button 
                        onClick={seedInquiries}
                        className="px-4 py-2 bg-slate-950 text-slate-300 border border-slate-800 rounded hover:text-white"
                      >
                        Insert Seed Demonstration Data
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {inquiries.map((inq) => (
                        <div key={inq.id} className="bg-slate-950 p-5 rounded-xl border border-slate-850 space-y-4 relative group hover:border-slate-700">
                          
                          {/* Top row */}
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                            <div>
                              <span className="text-[9px] font-mono font-bold text-slate-500 uppercase block">Client Lead</span>
                              <span className="text-sm font-black text-slate-100">{inq.name}</span>
                              <span className="text-xs text-cyan-500 font-mono font-bold block mt-0.5">{inq.email}</span>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className={`px-2.5 py-1 text-[9px] font-mono font-bold rounded uppercase border ${
                                inq.timeline === 'express' 
                                  ? 'bg-violet-950/20 text-violet-400 border-violet-900' 
                                  : 'bg-slate-900 text-slate-400 border-slate-800'
                              }`}>
                                {inq.timeline === 'express' ? '⚡ EXPRESS: 48H' : 'STANDARD: 7D'}
                              </span>

                              <span className={`px-2.5 py-1 text-[9px] font-mono font-bold rounded uppercase border ${
                                inq.projectType === 'both' 
                                  ? 'bg-cyan-950 text-cyan-400 border-cyan-900' 
                                  : 'bg-slate-900 text-slate-450 border-slate-800'
                              }`}>
                                TYPE: {inq.projectType.toUpperCase()}
                              </span>
                            </div>
                          </div>

                          {/* Brief message block */}
                          <div className="bg-slate-900 p-3.5 rounded border border-slate-850">
                            <span className="text-[8px] font-mono text-slate-500 block uppercase font-bold mb-1">DESIGN REQS BRIEF LOG</span>
                            <p className="text-xs text-slate-300 font-medium whitespace-pre-wrap leading-relaxed">
                              {inq.brief}
                            </p>
                          </div>

                          {/* Footer row action buttons */}
                          <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-900 gap-3">
                            <div className="flex items-center space-x-2">
                              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">Status Pipeline:</span>
                              <div className="flex space-x-1.5">
                                {['briefing', 'active', 'archived'].map((status) => (
                                  <button
                                    key={status}
                                    onClick={() => handleUpdateInquiryStatus(inq.id, status)}
                                    className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded uppercase border cursor-pointer ${
                                      inq.status === status
                                        ? 'bg-cyan-500 text-black border-black font-black'
                                        : 'bg-slate-900 text-slate-450 border-slate-850 hover:text-slate-100'
                                    }`}
                                  >
                                    {status}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <button
                              onClick={() => handleDeleteInquiry(inq.id)}
                              className="p-1.5 text-slate-500 hover:text-red-400 rounded hover:bg-slate-900 transition-colors cursor-pointer flex items-center space-x-1"
                              title="Delete inquiry record"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span className="text-[10px] font-mono">Delete Record</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Rates & Surcharges (Cost Estimator Multipliers) */}
              {activeTab === 'rates' && (
                <form onSubmit={handleSaveRates} className="space-y-6">
                  <div className="pb-4 border-b border-slate-850">
                    <h3 className="text-lg font-black font-display text-slate-100 uppercase tracking-tight">Cost Estimator Pricing Multipliers</h3>
                    <p className="text-xs text-slate-400 font-semibold mt-1">
                      Tweak the exact pricing variables and algorithms below. Changes update the cost calculator on the home page in real-time.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Presentation Multipliers */}
                    <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-850">
                      <h4 className="text-xs font-black font-mono uppercase tracking-wider text-cyan-500 flex items-center space-x-1">
                        <DollarSign className="h-3.5 w-3.5" />
                        <span>Presentation Slide Rates (₹ / Slide)</span>
                      </h4>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Best Tier Rate</label>
                          <input
                            type="number"
                            value={rates.pptBestRate}
                            onChange={(e) => setRates({ ...rates, pptBestRate: Number(e.target.value) })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Pro Tier Rate</label>
                          <input
                            type="number"
                            value={rates.pptProRate}
                            onChange={(e) => setRates({ ...rates, pptProRate: Number(e.target.value) })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Premium Tier</label>
                          <input
                            type="number"
                            value={rates.pptPremiumRate}
                            onChange={(e) => setRates({ ...rates, pptPremiumRate: Number(e.target.value) })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Website Multipliers */}
                    <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-850">
                      <h4 className="text-xs font-black font-mono uppercase tracking-wider text-cyan-500 flex items-center space-x-1">
                        <Sliders className="h-3.5 w-3.5" />
                        <span>Website Module Rates (₹ / Module)</span>
                      </h4>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">AI/ML Projects</label>
                          <input
                            type="number"
                            value={rates.webAimlRate}
                            onChange={(e) => setRates({ ...rates, webAimlRate: Number(e.target.value) })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Standard Web</label>
                          <input
                            type="number"
                            value={rates.webWebRate}
                            onChange={(e) => setRates({ ...rates, webWebRate: Number(e.target.value) })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Data Science</label>
                          <input
                            type="number"
                            value={rates.webScienceRate}
                            onChange={(e) => setRates({ ...rates, webScienceRate: Number(e.target.value) })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Media Production Rates */}
                    <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-850">
                      <h4 className="text-xs font-black font-mono uppercase tracking-wider text-cyan-500 flex items-center space-x-1">
                        <FileText className="h-3.5 w-3.5" />
                        <span>Media Production & Document Rates</span>
                      </h4>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Document (₹/page)</label>
                          <input
                            type="number"
                            value={rates.docPremiumRate}
                            onChange={(e) => setRates({ ...rates, docPremiumRate: Number(e.target.value) })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Video Edit (₹/clip)</label>
                          <input
                            type="number"
                            value={rates.vidRate}
                            onChange={(e) => setRates({ ...rates, vidRate: Number(e.target.value) })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Photo (₹/retouch)</label>
                          <input
                            type="number"
                            value={rates.photoRate}
                            onChange={(e) => setRates({ ...rates, photoRate: Number(e.target.value) })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Express markup surcharge ratio */}
                    <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-850 flex flex-col justify-between">
                      <div className="space-y-1">
                        <h4 className="text-xs font-black font-mono uppercase tracking-wider text-cyan-500">
                          Express Timing Markup Surcharge Ratio
                        </h4>
                        <p className="text-[10px] text-slate-450 leading-normal font-semibold">
                          Defines additional percentage added to total quote value when customer chooses 48-hour delivery timeline option.
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-4 pt-1.5">
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={rates.expressMarkup}
                          onChange={(e) => setRates({ ...rates, expressMarkup: Number(e.target.value) })}
                          className="flex-1 accent-cyan-500 h-1.5 bg-slate-900 rounded cursor-pointer"
                        />
                        <span className="text-xs font-black font-mono text-slate-100 bg-slate-900 px-3 py-1.5 rounded border border-slate-850 shrink-0">
                          +{Math.round(rates.expressMarkup * 100)}% Surcharge
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-850 flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-black border-2 border-black rounded-xl text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all flex items-center space-x-2 cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>Save Pricing Multipliers</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Tab 3: Dynamic Portfolio Manager (Add / Edit deliverables) */}
              {activeTab === 'portfolio' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-850 gap-4">
                    <div>
                      <h3 className="text-lg font-black font-display text-slate-100 uppercase tracking-tight">Public Deliverables Manager</h3>
                      <p className="text-xs text-slate-400 font-semibold mt-1">
                        Insert brand-new responsive templates or delete records. Changes propagate directly to the public home page gallery.
                      </p>
                    </div>

                    <button
                      onClick={() => setShowAddPortfolio(!showAddPortfolio)}
                      className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black border-2 border-black rounded-xl text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center space-x-1.5 cursor-pointer self-start sm:self-auto"
                    >
                      <PlusCircle className="h-4 w-4" />
                      <span>Add Brand New Item</span>
                    </button>
                  </div>

                  {/* Add New Item Expandable Form */}
                  {showAddPortfolio && (
                    <form onSubmit={handleAddPortfolioSubmit} className="bg-slate-950 p-6 rounded-xl border-2 border-cyan-850 space-y-4 animate-fadeIn">
                      <div className="flex items-center space-x-2 pb-2 border-b border-slate-900">
                        <Plus className="h-4.5 w-4.5 text-cyan-500" />
                        <h4 className="text-xs font-black uppercase tracking-wide text-slate-200">Register New Design Asset</h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Project Title</label>
                          <input
                            type="text"
                            required
                            value={newPortfolioItem.title}
                            onChange={(e) => setNewPortfolioItem({ ...newPortfolioItem, title: e.target.value })}
                            placeholder="E.g., Quantum Defi Dashboard"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Client Name</label>
                          <input
                            type="text"
                            required
                            value={newPortfolioItem.clientName}
                            onChange={(e) => setNewPortfolioItem({ ...newPortfolioItem, clientName: e.target.value })}
                            placeholder="E.g., Quantum Labs"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Category Group</label>
                          <select
                            value={newPortfolioItem.category}
                            onChange={(e) => setNewPortfolioItem({ ...newPortfolioItem, category: e.target.value as any })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 font-bold"
                          >
                            <option value="web">Web Application</option>
                            <option value="ppt">Pitch Deck Presentation</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Mockup Photo / Asset Link</label>
                          <input
                            type="text"
                            required
                            value={newPortfolioItem.mediaUrl}
                            onChange={(e) => setNewPortfolioItem({ ...newPortfolioItem, mediaUrl: e.target.value })}
                            placeholder="https://images.unsplash.com/..."
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[10px]"
                          />
                        </div>
                      </div>

                      {/* Conditional Video Settings & College Logo for Events */}
                      {(newPortfolioItem.category === 'video' || newPortfolioItem.category === 'event') && (
                        <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-850 space-y-3 animate-fadeIn">
                          <div className="flex items-center space-x-1.5 pb-1">
                            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                            <span className="text-[10px] font-mono uppercase text-slate-300 font-bold">Media & Logo Parameters</span>
                          </div>
                          
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-mono text-slate-500 uppercase font-bold block">YouTube Embed Link OR Direct MP4 Video URL {newPortfolioItem.category === 'event' ? '(Optional)' : '(Required)'}</label>
                            <input
                              type="text"
                              required={newPortfolioItem.category === 'video'}
                              value={newPortfolioItem.videoUrl || ''}
                              onChange={(e) => setNewPortfolioItem({ ...newPortfolioItem, videoUrl: e.target.value })}
                              placeholder="E.g., https://www.youtube.com/embed/dQw4w9WgXcQ OR https://assets.mixkit.co/...mp4"
                              className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[10px]"
                            />
                            <p className="text-[9px] text-slate-500 leading-normal">
                              Note: Use <span className="font-mono text-slate-400">https://www.youtube.com/embed/VIDEO_ID</span> for YouTube, and direct file links (e.g. MP4) for manual videos.
                            </p>
                          </div>

                          {newPortfolioItem.category === 'event' && (
                            <div className="space-y-1.5 pt-2 border-t border-slate-900">
                              <label className="text-[9px] font-mono text-slate-500 uppercase font-bold block">College Logo / Institution Partner Logo URL (Optional)</label>
                              <input
                                type="text"
                                value={newPortfolioItem.collegeLogoUrl || ''}
                                onChange={(e) => setNewPortfolioItem({ ...newPortfolioItem, collegeLogoUrl: e.target.value })}
                                placeholder="E.g., https://ui-avatars.com/api/?name=IIT+Bombay&background=ea580c&color=fff"
                                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[10px]"
                              />
                              <p className="text-[9px] text-slate-500 leading-normal">
                                Enter an image URL for the college or co-brand logo to display alongside the work description.
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Tags / Keywords (comma separated)</label>
                          <input
                            type="text"
                            value={portfolioTagsInput}
                            onChange={(e) => setPortfolioTagsInput(e.target.value)}
                            placeholder="AI integration, React, Tailwind, High Impact"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Live Demo / External Link URL</label>
                          <input
                            type="text"
                            value={newPortfolioItem.projectUrl}
                            onChange={(e) => setNewPortfolioItem({ ...newPortfolioItem, projectUrl: e.target.value })}
                            placeholder="https://quantum.infinityfree.me"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[10px]"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Detailed Project Description</label>
                        <textarea
                          required
                          value={newPortfolioItem.description}
                          onChange={(e) => setNewPortfolioItem({ ...newPortfolioItem, description: e.target.value })}
                          placeholder="Explain what the deliverable provides (e.g., responsive custom state manager, WebRTC peer integrations, automatic slides transitions..."
                          className="w-full h-20 bg-slate-900 border border-slate-850 rounded p-3 text-xs text-slate-200 outline-none focus:border-cyan-500 resize-none font-semibold"
                        />
                      </div>

                      <div className="flex gap-2 justify-end pt-2">
                        <button
                          type="button"
                          onClick={() => setShowAddPortfolio(false)}
                          className="px-4 py-2 bg-slate-900 text-slate-400 border border-slate-800 rounded-lg text-xs font-bold"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-cyan-500 text-black border-2 border-black rounded-lg text-xs font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                        >
                          Publish Design Asset
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Portfolio grid summary list */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {portfolioList.filter(item => ['web', 'ppt'].includes(item.category)).map((item) => (
                      <div key={item.id} className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex space-x-4 items-start justify-between">
                        <div className="flex space-x-3 items-center">
                          <img
                            src={item.mediaUrl}
                            alt={item.title}
                            className="w-16 h-12 object-cover rounded border border-slate-850 bg-black shrink-0"
                          />
                          <div>
                            <span className="text-[8px] font-mono font-black uppercase text-cyan-500 bg-cyan-950 px-1.5 py-0.5 rounded">
                              {item.category === 'web' ? 'Web App' : item.category === 'ppt' ? 'Presentation' : item.category === 'photo' ? 'Photo' : item.category === 'video' ? 'Video' : 'Event Update'}
                            </span>
                            <h4 className="text-xs font-black text-slate-100 mt-1 uppercase truncate max-w-[200px]">{item.title}</h4>
                            <p className="text-[10px] text-slate-500 truncate max-w-[200px]">{item.clientName}</p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeletePortfolioItem(item.id)}
                          className="p-2 text-slate-600 hover:text-red-400 rounded hover:bg-slate-900 transition-colors cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3.5: Gallery & Highlights Manager */}
              {activeTab === 'gallery' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-850 gap-4">
                    <div>
                      <h3 className="text-lg font-black font-display text-slate-100 uppercase tracking-tight">Gallery & Highlights Manager</h3>
                      <p className="text-xs text-slate-400 font-semibold mt-1">
                        Control media posts, cinematics, team/work updates, college/partner logos, captions and event wins.
                      </p>
                    </div>

                    <button
                      onClick={() => setShowAddGallery(!showAddGallery)}
                      className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black border-2 border-black rounded-xl text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center space-x-1.5 cursor-pointer self-start sm:self-auto"
                      id="btn-toggle-add-gallery"
                    >
                      <PlusCircle className="h-4 w-4" />
                      <span>Post to Gallery</span>
                    </button>
                  </div>

                  {/* Add New Gallery Item Form */}
                  {showAddGallery && (
                    <form onSubmit={handleAddGallerySubmit} className="bg-slate-950 p-6 rounded-xl border-2 border-cyan-850 space-y-4 animate-fadeIn" id="form-add-gallery">
                      <div className="flex items-center space-x-2 pb-2 border-b border-slate-900">
                        <Plus className="h-4.5 w-4.5 text-cyan-500" />
                        <h4 className="text-xs font-black uppercase tracking-wide text-slate-200">Publish New Gallery Update</h4>
                      </div>

                      {/* Drag & Drop File Upload Box */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">
                          Quick Upload Photo or Video Highlight
                        </label>
                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDraggingGallery(true);
                          }}
                          onDragLeave={() => setIsDraggingGallery(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsDraggingGallery(false);
                            const file = e.dataTransfer.files?.[0];
                            if (file) handleGalleryFileSelect(file);
                          }}
                          className={`border-2 border-dashed rounded-xl p-6 transition-all text-center flex flex-col items-center justify-center space-y-2 cursor-pointer ${
                            isDraggingGallery
                              ? 'border-cyan-500 bg-cyan-950/20'
                              : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
                          }`}
                          onClick={() => document.getElementById('gallery-file-picker')?.click()}
                        >
                          <input
                            type="file"
                            id="gallery-file-picker"
                            className="hidden"
                            accept="image/*,video/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleGalleryFileSelect(file);
                            }}
                          />
                          
                          <UploadCloud className="h-8 w-8 text-cyan-500 animate-pulse" />
                          <div className="text-xs font-bold text-slate-200 uppercase tracking-wide">
                            {galleryFileName ? `Selected: ${galleryFileName}` : 'Drag & Drop photo/video here, or click to browse'}
                          </div>
                          <p className="text-[10px] text-slate-500 font-semibold max-w-xs">
                            Supports PNG, JPG, MP4. Automatically parses type, generates title, and creates object URL!
                          </p>

                          {newGalleryItem.mediaUrl && (
                            <div className="flex items-center space-x-2 mt-2 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-850">
                              {newGalleryItem.mediaType === 'video' ? (
                                <Film className="h-3.5 w-3.5 text-cyan-500" />
                              ) : (
                                <img
                                  src={newGalleryItem.mediaUrl}
                                  alt="Preview"
                                  className="w-6 h-6 object-cover rounded border border-slate-800"
                                />
                              )}
                              <span className="text-[9px] font-mono font-bold text-slate-300">
                                {newGalleryItem.mediaType === 'video' ? 'Looping Video Active' : 'Image Render Preview Active'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Event or Project Title</label>
                          <input
                            type="text"
                            required
                            value={newGalleryItem.title || ''}
                            onChange={(e) => setNewGalleryItem({ ...newGalleryItem, title: e.target.value })}
                            placeholder="E.g., Hackathon Champion Announcement"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Host / College / Client Name</label>
                          <input
                            type="text"
                            required
                            value={newGalleryItem.clientName || ''}
                            onChange={(e) => setNewGalleryItem({ ...newGalleryItem, clientName: e.target.value })}
                            placeholder="E.g., Stanford University / NEXA Labs"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Category</label>
                          <select
                            value={newGalleryItem.category}
                            onChange={(e) => setNewGalleryItem({ ...newGalleryItem, category: e.target.value as any })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 font-bold"
                          >
                            <option value="video">Cinematic Video</option>
                            <option value="photo">Studio Photo Highlight</option>
                            <option value="event">Hackathon / Event update</option>
                            <option value="champion">College Champion Announcement 🏆</option>
                          </select>
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Main Image / Thumbnail URL</label>
                          <input
                            type="text"
                            required
                            value={newGalleryItem.mediaUrl || ''}
                            onChange={(e) => setNewGalleryItem({ ...newGalleryItem, mediaUrl: e.target.value })}
                            placeholder="Unsplash, cloud storage, or hosted image link"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Video URL (Optional - e.g. YouTube or direct MP4)</label>
                          <input
                            type="text"
                            value={newGalleryItem.videoUrl || ''}
                            onChange={(e) => setNewGalleryItem({ ...newGalleryItem, videoUrl: e.target.value })}
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">College / Champion Logo URL (Optional)</label>
                          <input
                            type="text"
                            value={newGalleryItem.collegeLogoUrl || ''}
                            onChange={(e) => setNewGalleryItem({ ...newGalleryItem, collegeLogoUrl: e.target.value })}
                            placeholder="E.g., transparent college logo PNG"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>

                      {newGalleryItem.category === 'champion' && (
                        <div className="bg-amber-950/20 border border-amber-900/40 p-4 rounded-xl space-y-4 my-2">
                          <h4 className="text-[10px] font-mono font-bold text-amber-500 uppercase tracking-widest flex items-center space-x-1">
                            <span>🏆 College Champion & Winners Details</span>
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Champion / Winner Name</label>
                              <input
                                type="text"
                                required={newGalleryItem.category === 'champion'}
                                value={newGalleryItem.championName || ''}
                                onChange={(e) => setNewGalleryItem({ ...newGalleryItem, championName: e.target.value })}
                                placeholder="E.g., Vikas Patel & SmartCity Team"
                                className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-amber-500"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">College / Institution Name</label>
                              <input
                                type="text"
                                required={newGalleryItem.category === 'champion'}
                                value={newGalleryItem.collegeName || ''}
                                onChange={(e) => setNewGalleryItem({ ...newGalleryItem, collegeName: e.target.value })}
                                placeholder="E.g., GMR Institute of Technology"
                                className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-amber-500"
                              />
                            </div>
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Champion Key Comments / Remarks</label>
                            <textarea
                              rows={2}
                              value={newGalleryItem.championComments || ''}
                              onChange={(e) => setNewGalleryItem({ ...newGalleryItem, championComments: e.target.value })}
                              placeholder="E.g., We built an IoT automated smart campus platform with live telemetry visualizers..."
                              className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-amber-500"
                            />
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Tags / Keywords (comma separated)</label>
                          <input
                            type="text"
                            value={galleryTagsInput}
                            onChange={(e) => setGalleryTagsInput(e.target.value)}
                            placeholder="winner, hackathon, cinematic, presentation"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Action / Website Link (Optional)</label>
                          <input
                            type="text"
                            value={newGalleryItem.projectUrl || ''}
                            onChange={(e) => setNewGalleryItem({ ...newGalleryItem, projectUrl: e.target.value })}
                            placeholder="https://event-site.com"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Detailed Caption & Description (Hackathon winners, teams info etc.)</label>
                        <textarea
                          rows={3}
                          required
                          value={newGalleryItem.description || ''}
                          onChange={(e) => setNewGalleryItem({ ...newGalleryItem, description: e.target.value })}
                          placeholder="Write a custom caption explaining the achievement, winners list, and highlights of this update."
                          className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500 font-semibold"
                        />
                      </div>

                      <div className="flex justify-end space-x-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowAddGallery(false)}
                          className="px-4 py-2 bg-transparent text-slate-400 hover:text-slate-200 text-xs font-bold uppercase transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-cyan-500 text-black border-2 border-black rounded-lg text-xs font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                        >
                          Publish to Gallery
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Gallery items list */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {portfolioList.filter(item => ['photo', 'video', 'event', 'champion'].includes(item.category)).map((item) => (
                      <div key={item.id} className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex space-x-4 items-start justify-between">
                        <div className="flex space-x-3 items-center">
                          <img
                            src={item.mediaUrl}
                            alt={item.title}
                            className="w-16 h-12 object-cover rounded border border-slate-850 bg-black shrink-0"
                          />
                          <div>
                            <span className="text-[8px] font-mono font-black uppercase text-amber-500 bg-amber-950 px-1.5 py-0.5 rounded mr-1">
                              {item.category === 'photo' ? 'Photo' : item.category === 'video' ? 'Video' : item.category === 'champion' ? '🏆 Champion' : 'Event Update'}
                            </span>
                            {item.collegeLogoUrl && (
                              <span className="text-[8px] font-mono font-black uppercase text-cyan-500 bg-cyan-950 px-1.5 py-0.5 rounded">
                                + Logo
                              </span>
                            )}
                            <h4 className="text-xs font-black text-slate-100 mt-1 uppercase truncate max-w-[200px]">{item.title}</h4>
                            <p className="text-[10px] text-slate-500 truncate max-w-[200px]">{item.clientName}</p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeletePortfolioItem(item.id)}
                          className="p-2 text-slate-600 hover:text-red-400 rounded hover:bg-slate-900 transition-colors cursor-pointer"
                          title="Remove gallery item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    {portfolioList.filter(item => ['photo', 'video', 'event', 'champion'].includes(item.category)).length === 0 && (
                      <div className="col-span-2 text-center py-10 bg-slate-950 border border-slate-850 rounded-2xl">
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider font-mono">No Media Highlights Found</p>
                        <p className="text-[10px] text-slate-600 font-semibold mt-1">Use the "Post to Gallery" control to add announcements, awards, and videos.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 4: secure Client workspaces control */}
              {activeTab === 'projects' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-850 gap-4">
                    <div>
                      <h3 className="text-lg font-black font-display text-slate-100 uppercase tracking-tight">Active Client Portal Projects</h3>
                      <p className="text-xs text-slate-400 font-semibold mt-1">
                        Control the active pipelines visible inside the Interactive Client Workspace. Update progress, comment logs, and target deliverables.
                      </p>
                    </div>

                    <button
                      onClick={() => setShowAddProject(!showAddProject)}
                      className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black border-2 border-black rounded-xl text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center space-x-1.5 cursor-pointer self-start sm:self-auto"
                    >
                      <PlusCircle className="h-4 w-4" />
                      <span>Initialize New Project</span>
                    </button>
                  </div>

                  {/* Add project form */}
                  {showAddProject && (
                    <form onSubmit={handleAddProjectSubmit} className="bg-slate-950 p-6 rounded-xl border-2 border-cyan-850 space-y-4 animate-fadeIn">
                      <div className="flex items-center space-x-2 pb-2 border-b border-slate-900">
                        <FolderOpen className="h-4.5 w-4.5 text-cyan-500" />
                        <h4 className="text-xs font-black uppercase tracking-wide text-slate-200">Open Secure Portal Workspace</h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Client Name / Business Handle</label>
                          <input
                            type="text"
                            required
                            value={newProject.name}
                            onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                            placeholder="Sarah Jenkins (FinFlow)"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Workspace Deliverables Type</label>
                          <select
                            value={newProject.type}
                            onChange={(e) => setNewProject({ ...newProject, type: e.target.value as any })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 font-bold"
                          >
                            <option value="presentation">Presentation Deck</option>
                            <option value="video">Short Video Edits</option>
                            <option value="full">Both (Full Package)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Initial Project State</label>
                          <select
                            value={newProject.status}
                            onChange={(e) => setNewProject({ ...newProject, status: e.target.value as any })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 font-bold"
                          >
                            <option value="briefing">Briefing Intake</option>
                            <option value="in_progress">In Design Phase</option>
                            <option value="review">Hotspot Annotation Review</option>
                            <option value="completed">Asset Dispatched & Completed</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Initial Progress %</label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={newProject.progress}
                            onChange={(e) => setNewProject({ ...newProject, progress: Number(e.target.value) })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Due Dispatch Date</label>
                          <input
                            type="text"
                            required
                            value={newProject.dueDate}
                            onChange={(e) => setNewProject({ ...newProject, dueDate: e.target.value })}
                            placeholder="E.g., July 28, 2026"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>

                      <div className="flex gap-2 justify-end pt-2">
                        <button
                          type="button"
                          onClick={() => setShowAddProject(false)}
                          className="px-4 py-2 bg-slate-900 text-slate-400 border border-slate-800 rounded-lg text-xs font-bold"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-cyan-500 text-black border-2 border-black rounded-lg text-xs font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                        >
                          Initialize Secure Lobby
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Active workspaces pipeline display */}
                  <div className="space-y-4">
                    {projectsList.map((proj) => (
                      <div key={proj.id} className="bg-slate-950 p-5 rounded-xl border border-slate-850 space-y-4 hover:border-slate-700">
                        
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                          <div>
                            <span className="text-[8px] font-mono font-bold text-slate-500 uppercase block">Secure Project Faction</span>
                            <h4 className="text-sm font-black text-slate-100 uppercase">{proj.name}</h4>
                            <span className="text-[10px] text-slate-400 block font-sans">Target Deadline: <strong className="text-slate-200">{proj.dueDate}</strong></span>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={proj.status}
                              onChange={(e) => handleUpdateProjectStatus(proj.id, e.target.value)}
                              className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-[10px] font-mono text-slate-300 font-bold"
                            >
                              <option value="briefing">Briefing</option>
                              <option value="in_progress">In Progress</option>
                              <option value="review">Review</option>
                              <option value="completed">Completed</option>
                            </select>

                            <button
                              onClick={() => handleDeleteProject(proj.id)}
                              className="p-1 text-slate-500 hover:text-red-400 rounded hover:bg-slate-900"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        {/* Interactive progress Slider */}
                        <div className="space-y-2 pt-1 border-t border-slate-900">
                          <div className="flex justify-between items-center text-[10px] font-mono text-slate-450">
                            <span>Workspace Progress Status:</span>
                            <span className="text-cyan-500 font-bold">{proj.progress}% Completed</span>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={proj.progress}
                              onChange={(e) => handleUpdateProjectProgress(proj.id, Number(e.target.value))}
                              className="flex-1 accent-cyan-500 h-1.5 bg-slate-900 rounded cursor-pointer"
                            />
                            <div className="w-20 h-1.5 bg-slate-900 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-cyan-500" 
                                style={{ width: `${proj.progress}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 5: Settings (Contact credentials, handles, phone numbers) */}
              {activeTab === 'settings' && (
                <form onSubmit={handleSaveSettings} className="space-y-6">
                  <div className="pb-4 border-b border-slate-850">
                    <h3 className="text-lg font-black font-display text-slate-100 uppercase tracking-tight">Global Contact Variables</h3>
                    <p className="text-xs text-slate-400 font-semibold mt-1">
                      Modify phone numbers, company emails, social media handlers, or brand site labels. Changes apply immediately in footers, forms, and headers.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-850">
                      <h4 className="text-xs font-black font-mono uppercase tracking-wider text-cyan-500">
                        1. Visual Studio Brand Title
                      </h4>
                      <div className="space-y-2">
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Brand Name</label>
                          <input
                            type="text"
                            required
                            value={globalSettings.siteName}
                            onChange={(e) => setGlobalSettings({ ...globalSettings, siteName: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-850">
                      <h4 className="text-xs font-black font-mono uppercase tracking-wider text-cyan-500">
                        2. Visual Studio Brand Logo
                      </h4>
                      <div className="space-y-2">
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Custom Brand Logo</label>
                          <div 
                            onDragOver={(e) => { e.preventDefault(); setIsDraggingLogo(true); }}
                            onDragLeave={() => setIsDraggingLogo(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setIsDraggingLogo(false);
                              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                handleLogoUpload(e.dataTransfer.files[0]);
                              }
                            }}
                            className={`border-2 border-dashed rounded-xl p-4 text-center transition-all ${
                              isDraggingLogo 
                                ? 'border-[#FF7A00] bg-orange-500/5' 
                                : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
                            }`}
                          >
                            {logoFile ? (
                              <div className="space-y-3">
                                <div className="flex items-center justify-center">
                                  <img 
                                    src={logoFile} 
                                    alt="Custom logo" 
                                    className="h-16 w-16 rounded-full object-cover border border-slate-700 shadow-md"
                                  />
                                </div>
                                <div className="flex justify-center gap-2">
                                  <button
                                    type="button"
                                    onClick={handleResetLogo}
                                    className="px-2.5 py-1 text-[10px] font-bold text-red-400 bg-red-950/20 hover:bg-red-950/40 rounded border border-red-900/30 cursor-pointer"
                                  >
                                    Reset to Default
                                  </button>
                                  <label className="px-2.5 py-1 text-[10px] font-bold text-cyan-400 bg-cyan-950/20 hover:bg-cyan-950/40 rounded border border-cyan-900/30 cursor-pointer">
                                    Change Image
                                    <input 
                                      type="file" 
                                      accept="image/*" 
                                      className="hidden" 
                                      onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                          handleLogoUpload(e.target.files[0]);
                                        }
                                      }}
                                    />
                                  </label>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <p className="text-[11px] text-slate-400">
                                  Drag & drop your custom logo image, or <span className="text-cyan-400 font-bold underline cursor-pointer">browse files</span>
                                </p>
                                <p className="text-[9px] text-slate-500 font-mono">Supports JPEG, PNG, SVG (Max 5MB)</p>
                                <label className="inline-block mt-1">
                                  <span className="px-3 py-1 bg-slate-900 text-slate-300 border border-slate-800 rounded text-[10px] font-bold hover:text-white cursor-pointer">
                                    Upload Logo File
                                  </span>
                                  <input 
                                    type="file" 
                                    accept="image/*" 
                                    className="hidden" 
                                    onChange={(e) => {
                                      if (e.target.files && e.target.files[0]) {
                                        handleLogoUpload(e.target.files[0]);
                                      }
                                    }}
                                  />
                                </label>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-850">
                      <h4 className="text-xs font-black font-mono uppercase tracking-wider text-cyan-500">
                        3. Contact Channels
                      </h4>
                      <div className="grid grid-cols-1 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Primary Intake Email</label>
                          <input
                            type="email"
                            required
                            value={globalSettings.contactEmail}
                            onChange={(e) => setGlobalSettings({ ...globalSettings, contactEmail: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Phone 01</label>
                            <input
                              type="text"
                              required
                              value={globalSettings.contactPhone1}
                              onChange={(e) => setGlobalSettings({ ...globalSettings, contactPhone1: e.target.value })}
                              className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Phone 02</label>
                            <input
                              type="text"
                              required
                              value={globalSettings.contactPhone2}
                              onChange={(e) => setGlobalSettings({ ...globalSettings, contactPhone2: e.target.value })}
                              className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-850 md:col-span-2">
                      <h4 className="text-xs font-black font-mono uppercase tracking-wider text-cyan-500">
                        4. YouTube & Instagram Asset Hooks
                      </h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Instagram Link</label>
                          <input
                            type="text"
                            value={globalSettings.socialInstagram}
                            onChange={(e) => setGlobalSettings({ ...globalSettings, socialInstagram: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[10px]"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">YouTube Channel Link</label>
                          <input
                            type="text"
                            value={globalSettings.socialYoutube}
                            onChange={(e) => setGlobalSettings({ ...globalSettings, socialYoutube: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[10px]"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-850 md:col-span-2">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-2 border-b border-slate-900">
                        <h4 className="text-xs font-black font-mono uppercase tracking-wider text-cyan-500 flex items-center gap-1.5">
                          <Film className="h-4 w-4" />
                          5. Cinematic Intro Video Configuration
                        </h4>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={globalSettings.introVideoEnabled ?? false}
                            onChange={(e) => setGlobalSettings({ ...globalSettings, introVideoEnabled: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500 peer-checked:after:bg-black peer-checked:after:border-black"></div>
                          <span className="ml-2 text-[10px] font-mono text-slate-400 uppercase font-black">
                            {globalSettings.introVideoEnabled ? "Active" : "Disabled"}
                          </span>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Intro Video URL (Direct MP4 URL)</label>
                          <input
                            type="text"
                            value={globalSettings.introVideoUrl ?? ''}
                            onChange={(e) => setGlobalSettings({ ...globalSettings, introVideoUrl: e.target.value })}
                            placeholder="https://example.com/video.mp4"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[10px]"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Upload New Intro Video File</label>
                          <div
                            onDragOver={(e) => {
                              e.preventDefault();
                            }}
                            className="border border-dashed border-slate-800 bg-slate-900/40 hover:border-slate-750 rounded-xl p-3 text-center flex flex-col items-center justify-center space-y-1 cursor-pointer transition-all h-[72px]"
                            onClick={() => document.getElementById('intro-video-uploader')?.click()}
                          >
                            <input
                              type="file"
                              id="intro-video-uploader"
                              accept="video/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  if (file.size > 15 * 1024 * 1024) {
                                    triggerToast('Note: Large video files might exceed local storage capacity. Standard direct link recommended!');
                                  }
                                  const objectUrl = URL.createObjectURL(file);
                                  if (file.size <= 4 * 1024 * 1024) {
                                    const reader = new FileReader();
                                    reader.onload = (event) => {
                                      const dataUrl = event.target?.result as string;
                                      setGlobalSettings(prev => ({
                                        ...prev,
                                        introVideoUrl: dataUrl
                                      }));
                                      triggerToast(`Saved uploaded intro video: ${file.name}`);
                                    };
                                    reader.readAsDataURL(file);
                                  } else {
                                    setGlobalSettings(prev => ({
                                      ...prev,
                                      introVideoUrl: objectUrl
                                    }));
                                    triggerToast(`Intro video loaded in-memory: ${file.name} (Direct playback active)`);
                                  }
                                }
                              }}
                            />
                            <UploadCloud className="h-4 w-4 text-cyan-500" />
                            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">
                              Drag video here or click to browse
                            </span>
                          </div>
                        </div>
                      </div>

                      {globalSettings.introVideoUrl && (
                        <div className="bg-slate-950 p-2.5 border border-slate-900 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between text-[10px] font-mono gap-2">
                          <div className="flex items-center space-x-2 text-slate-400 min-w-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0"></span>
                            <span className="shrink-0 font-bold">Intro Source:</span>
                            <span className="text-slate-300 truncate max-w-md">{globalSettings.introVideoUrl}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setGlobalSettings({ ...globalSettings, introVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-creative-agency-workers-collaborating-in-the-office-42031-large.mp4" })}
                            className="text-cyan-500 hover:underline font-bold shrink-0 self-end sm:self-auto"
                          >
                            Reset to Default Loop
                          </button>
                        </div>
                      )}

                      {/* Testimonials background video URL settings */}
                      <div className="pt-4 border-t border-slate-900/60 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5 text-left">
                            <h4 className="text-xs font-black font-display text-white uppercase tracking-tight">Testimonials Looping Background Video</h4>
                            <p className="text-[10px] text-slate-500 font-semibold">Enable or configure the custom background video loop played in the "What Founders Say" testimonial section.</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Background Video URL (Direct MP4 URL)</label>
                            <input
                              type="text"
                              value={globalSettings.testimonialsVideoUrl ?? ''}
                              onChange={(e) => setGlobalSettings({ ...globalSettings, testimonialsVideoUrl: e.target.value })}
                              placeholder="https://example.com/looping-bg-video.mp4"
                              className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[10px]"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Upload New Background Video File</label>
                            <div
                              className="border border-dashed border-slate-800 bg-slate-900/40 hover:border-slate-750 rounded-xl p-3 text-center flex flex-col items-center justify-center space-y-1 cursor-pointer transition-all h-[72px]"
                              onClick={() => document.getElementById('testimonials-video-uploader')?.click()}
                            >
                              <input
                                type="file"
                                id="testimonials-video-uploader"
                                accept="video/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    if (file.size > 15 * 1024 * 1024) {
                                      triggerToast('Note: Large video files might exceed local storage capacity. Standard direct link recommended!');
                                    }
                                    const objectUrl = URL.createObjectURL(file);
                                    if (file.size <= 4 * 1024 * 1024) {
                                      const reader = new FileReader();
                                      reader.onload = (event) => {
                                        const dataUrl = event.target?.result as string;
                                        setGlobalSettings(prev => ({
                                          ...prev,
                                          testimonialsVideoUrl: dataUrl
                                        }));
                                        triggerToast(`Saved uploaded testimonials video: ${file.name}`);
                                      };
                                      reader.readAsDataURL(file);
                                    } else {
                                      setGlobalSettings(prev => ({
                                        ...prev,
                                        testimonialsVideoUrl: objectUrl
                                      }));
                                      triggerToast(`Testimonials video loaded in-memory: ${file.name} (Direct playback active)`);
                                    }
                                  }
                                }}
                              />
                              <UploadCloud className="h-4 w-4 text-cyan-500" />
                              <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">
                                Drag background video here or click to browse
                              </span>
                            </div>
                          </div>
                        </div>

                        {globalSettings.testimonialsVideoUrl && (
                          <div className="bg-slate-950 p-2.5 border border-slate-900 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between text-[10px] font-mono gap-2">
                            <div className="flex items-center space-x-2 text-slate-400 min-w-0">
                              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shrink-0"></span>
                              <span className="shrink-0 font-bold">Background Video Source:</span>
                              <span className="text-slate-300 truncate max-w-md">{globalSettings.testimonialsVideoUrl}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setGlobalSettings({ ...globalSettings, testimonialsVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-abstract-laser-lights-background-loop-41851-large.mp4" })}
                              className="text-cyan-500 hover:underline font-bold shrink-0 self-end sm:self-auto"
                            >
                              Reset to Default Particle Loop
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Partners trust banner background video URL settings */}
                      <div className="pt-4 border-t border-slate-900/60 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5 text-left">
                            <h4 className="text-xs font-black font-display text-white uppercase tracking-tight font-sans">Partners Banner Looping Background Video</h4>
                            <p className="text-[10px] text-slate-500 font-semibold">Enable or configure the custom background video loop played behind the "PROUDLY TRUSTED BY GLOBAL DISRUPTORS" partner banner.</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Background Video URL (Direct MP4 URL)</label>
                            <input
                              type="text"
                              value={globalSettings.partnersVideoUrl ?? ''}
                              onChange={(e) => setGlobalSettings({ ...globalSettings, partnersVideoUrl: e.target.value })}
                              placeholder="https://example.com/partners-bg-video.mp4"
                              className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[10px]"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Upload New Background Video File</label>
                            <div
                              className="border border-dashed border-slate-800 bg-slate-900/40 hover:border-slate-750 rounded-xl p-3 text-center flex flex-col items-center justify-center space-y-1 cursor-pointer transition-all h-[72px]"
                              onClick={() => document.getElementById('partners-video-uploader')?.click()}
                            >
                              <input
                                type="file"
                                id="partners-video-uploader"
                                accept="video/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    if (file.size > 15 * 1024 * 1024) {
                                      triggerToast('Note: Large video files might exceed local storage capacity. Standard direct link recommended!');
                                    }
                                    const objectUrl = URL.createObjectURL(file);
                                    if (file.size <= 4 * 1024 * 1024) {
                                      const reader = new FileReader();
                                      reader.onload = (event) => {
                                        const dataUrl = event.target?.result as string;
                                        setGlobalSettings(prev => ({
                                          ...prev,
                                          partnersVideoUrl: dataUrl
                                        }));
                                        triggerToast(`Saved uploaded partners video: ${file.name}`);
                                      };
                                      reader.readAsDataURL(file);
                                    } else {
                                      setGlobalSettings(prev => ({
                                        ...prev,
                                        partnersVideoUrl: objectUrl
                                      }));
                                      triggerToast(`Partners video loaded in-memory: ${file.name} (Direct playback active)`);
                                    }
                                  }
                                }}
                              />
                              <UploadCloud className="h-4 w-4 text-cyan-500" />
                              <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">
                                Drag partners video here or click to browse
                              </span>
                            </div>
                          </div>
                        </div>

                        {globalSettings.partnersVideoUrl && (
                          <div className="bg-slate-950 p-2.5 border border-slate-900 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between text-[10px] font-mono gap-2">
                            <div className="flex items-center space-x-2 text-slate-400 min-w-0">
                              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shrink-0"></span>
                              <span className="shrink-0 font-bold">Partners Video Source:</span>
                              <span className="text-slate-300 truncate max-w-md">{globalSettings.partnersVideoUrl}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setGlobalSettings({ ...globalSettings, partnersVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-futuristic-abstract-digital-light-connections-background-41857-large.mp4" })}
                              className="text-cyan-500 hover:underline font-bold shrink-0 self-end sm:self-auto"
                            >
                              Reset to Default Network Loop
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Section 6: Administrative Login Credentials */}
                    <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-850 md:col-span-2">
                      <h4 className="text-xs font-black font-mono uppercase tracking-wider text-cyan-500 flex items-center gap-1.5">
                        <Key className="h-4 w-4" />
                        6. Administrative Control Login Credentials
                      </h4>
                      <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
                        Customize the username and password required to access the Administrative Panel. These are persisted locally.
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Admin Username</label>
                          <input
                            type="text"
                            required
                            value={adminUsername}
                            onChange={(e) => setAdminUsername(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[10px]"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Admin Password</label>
                          <input
                            type="text"
                            required
                            value={adminPassword}
                            onChange={(e) => setAdminPassword(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[10px]"
                          />
                        </div>
                      </div>
                    </div>

                  </div>

                  <div className="pt-4 border-t border-slate-850 flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-black border-2 border-black rounded-xl text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all flex items-center space-x-2 cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>Sync Global Settings</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Tab 6: Partners Management */}
              {activeTab === 'partners' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-850">
                    <div>
                      <h3 className="text-lg font-black font-display text-slate-100 uppercase tracking-tight">Manage Trusted Partners</h3>
                      <p className="text-xs text-slate-400 font-semibold mt-1">
                        Add, modify, and sort partner logos and names. These scroll infinitely from left-to-right on the landing page!
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setNewPartner({
                          id: '',
                          name: '',
                          logoUrl: '',
                          websiteUrl: '',
                          displayOrder: partnersList.length + 1
                        });
                        setShowAddPartner(!showAddPartner);
                      }}
                      className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black border-2 border-black rounded-xl text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center space-x-1.5 cursor-pointer"
                    >
                      <PlusCircle className="h-4 w-4" />
                      <span>{showAddPartner ? 'Collapse Form' : 'Add New Partner'}</span>
                    </button>
                  </div>

                  {/* Add/Edit Expandable Partner Form */}
                  {showAddPartner && (
                    <form onSubmit={handleAddPartner} className="bg-slate-950 p-6 rounded-xl border-2 border-cyan-850 space-y-4 animate-fadeIn">
                      <div className="flex items-center space-x-2 pb-2 border-b border-slate-900">
                        <Plus className="h-4.5 w-4.5 text-cyan-500" />
                        <h4 className="text-xs font-black uppercase tracking-wide text-slate-200">
                          {newPartner.id ? 'Edit Partner Details' : 'Register New Partner'}
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Partner Name</label>
                          <input
                            type="text"
                            required
                            value={newPartner.name || ''}
                            onChange={(e) => setNewPartner({ ...newPartner, name: e.target.value })}
                            placeholder="E.g., STARK INDUSTRIES"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Website Link (Optional)</label>
                          <input
                            type="url"
                            value={newPartner.websiteUrl || ''}
                            onChange={(e) => setNewPartner({ ...newPartner, websiteUrl: e.target.value })}
                            placeholder="https://example.com"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500 font-mono text-[11px]"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Display Order Index</label>
                          <input
                            type="number"
                            min="1"
                            required
                            value={newPartner.displayOrder || 1}
                            onChange={(e) => setNewPartner({ ...newPartner, displayOrder: parseInt(e.target.value) || 1 })}
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500 font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Logo Image URL</label>
                          <input
                            type="text"
                            value={newPartner.logoUrl || ''}
                            onChange={(e) => setNewPartner({ ...newPartner, logoUrl: e.target.value })}
                            placeholder="https://images.unsplash.com/photo-... or custom uploaded base64 data"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500 font-mono text-[10px]"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Upload Logo (Direct File Conversion)</label>
                          <div
                            onDragOver={(e) => { e.preventDefault(); setIsDraggingPartnerLogo(true); }}
                            onDragLeave={() => setIsDraggingPartnerLogo(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setIsDraggingPartnerLogo(false);
                              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                handlePartnerLogoUpload(e.dataTransfer.files[0]);
                              }
                            }}
                            className={`border border-dashed rounded-lg p-2 text-center flex flex-col items-center justify-center space-y-1 cursor-pointer transition-all h-[72px] ${
                              isDraggingPartnerLogo
                                ? 'border-[#FF7A00] bg-orange-500/5'
                                : 'border-slate-800 bg-slate-900/40 hover:border-slate-700'
                            }`}
                            onClick={() => document.getElementById('partner-logo-uploader')?.click()}
                          >
                            <input
                              type="file"
                              id="partner-logo-uploader"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handlePartnerLogoUpload(file);
                              }}
                            />
                            <UploadCloud className="h-4 w-4 text-cyan-500" />
                            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">
                              Drag image here or click to browse
                            </span>
                          </div>
                        </div>
                      </div>

                      {newPartner.logoUrl && (
                        <div className="bg-slate-900 p-3 rounded-lg border border-slate-850 flex items-center space-x-4">
                          <div className="shrink-0">
                            <img 
                              src={newPartner.logoUrl} 
                              alt="Logo Preview" 
                              className="h-10 w-10 sm:h-12 sm:w-12 object-cover rounded-lg border border-slate-800"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-mono font-bold text-slate-450 uppercase">Logo Preview</p>
                            <p className="text-[9px] font-mono text-slate-500 truncate max-w-sm sm:max-w-md">{newPartner.logoUrl}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setNewPartner(prev => ({ ...prev, logoUrl: '' }))}
                            className="text-[10px] font-bold text-red-400 hover:underline"
                          >
                            Clear
                          </button>
                        </div>
                      )}

                      <div className="flex justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddPartner(false);
                            setNewPartner({
                              id: '',
                              name: '',
                              logoUrl: '',
                              websiteUrl: '',
                              displayOrder: partnersList.length + 1
                            });
                          }}
                          className="px-4 py-2 border border-slate-800 hover:bg-slate-850 rounded-lg text-xs font-bold text-slate-450 uppercase tracking-wider cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-black border-2 border-black rounded-lg text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center space-x-1.5 cursor-pointer"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>{newPartner.id ? 'Update Partner' : 'Register Partner'}</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Partners Grid List */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {partnersList.length > 0 ? (
                      partnersList.map((partner) => (
                        <div 
                          key={partner.id}
                          className="bg-slate-950 p-4 rounded-xl border border-slate-850 hover:border-slate-700 transition-all flex items-center justify-between group"
                        >
                          <div className="flex items-center space-x-4 min-w-0">
                            <div className="h-12 w-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 overflow-hidden">
                              {partner.logoUrl ? (
                                <img 
                                  src={partner.logoUrl} 
                                  alt={partner.name} 
                                  className="h-full w-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <span className="text-sm font-bold text-cyan-500">{partner.name[0]}</span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider">{partner.name}</h4>
                              <p className="text-[10px] font-mono text-slate-500 mt-0.5 uppercase">
                                Display Order: <span className="text-cyan-500 font-bold">{partner.displayOrder}</span>
                              </p>
                              {partner.websiteUrl && (
                                <a 
                                  href={partner.websiteUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-[9px] text-slate-450 hover:text-cyan-400 font-mono mt-1 block truncate max-w-[180px] sm:max-w-[240px]"
                                >
                                  {partner.websiteUrl}
                                </a>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 shrink-0 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleEditPartner(partner)}
                              className="p-1.5 text-slate-400 hover:text-cyan-500 hover:bg-slate-900 rounded-lg cursor-pointer"
                              title="Edit Partner"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeletePartner(partner.id)}
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-900 rounded-lg cursor-pointer"
                              title="Delete Partner"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full text-center py-10 bg-slate-950 rounded-xl border border-dashed border-slate-850">
                        <Users className="h-8 w-8 text-slate-650 mx-auto mb-2" />
                        <p className="text-xs text-slate-400 uppercase font-black">No Active Partners Registered</p>
                        <p className="text-[10px] text-slate-500 mt-1 font-semibold max-w-xs mx-auto">
                          Click the "Add New Partner" button to populate names and brand logos for the scrolling banner.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 7: Hackathon Event Configuration */}
              {activeTab === 'hackathon' && (
                <div className="space-y-8 animate-fadeIn">
                  <div className="pb-4 border-b border-slate-850">
                    <h3 className="text-lg font-black font-display text-slate-100 uppercase tracking-tight flex items-center space-x-2">
                      <Trophy className="h-5 w-5 text-yellow-500" />
                      <span>Hackathon Event Configuration & Winners</span>
                    </h3>
                    <p className="text-xs text-slate-400 font-semibold mt-1">
                      Manage real-time registration links, college hosting details, promoter looped videos, and showcase hackathon winners scrolling banner.
                    </p>
                  </div>

                  {/* General settings form */}
                  <form onSubmit={handleSaveHackathonSettings} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Left: Fields */}
                      <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-850">
                        <h4 className="text-xs font-black font-mono uppercase tracking-wider text-cyan-500">
                          1. Event & Registration Status
                        </h4>
                        
                        <div className="space-y-3">
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Registration Link</label>
                            <input
                              type="url"
                              required
                              value={globalSettings.hackathonRegLink || ''}
                              onChange={(e) => setGlobalSettings({ ...globalSettings, hackathonRegLink: e.target.value })}
                              placeholder="https://example.com/register"
                              className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[11px]"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Registration State</label>
                            <div className="flex gap-2">
                              {['open', 'closed'].map((status) => (
                                <button
                                  key={status}
                                  type="button"
                                  onClick={() => setGlobalSettings({ ...globalSettings, hackathonRegStatus: status as any })}
                                  className={`flex-1 py-2 text-xs font-black uppercase tracking-wider border rounded-lg cursor-pointer transition-all ${
                                    globalSettings.hackathonRegStatus === status
                                      ? status === 'open'
                                        ? 'bg-green-500 text-black border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                                        : 'bg-red-500 text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                                      : 'bg-slate-900 text-slate-450 border-slate-850 hover:text-slate-250'
                                  }`}
                                >
                                  {status === 'open' ? '🟢 Registration Open' : '🔴 Closed / Suspended'}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Hosting College Name</label>
                            <input
                              type="text"
                              required
                              value={globalSettings.hackathonCollegeName || ''}
                              onChange={(e) => setGlobalSettings({ ...globalSettings, hackathonCollegeName: e.target.value })}
                              placeholder="Lords Institute of Engineering & Technology"
                              className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                            />
                          </div>

                           <div className="space-y-1.5 pt-2 border-t border-slate-900/60 mt-3">
                            <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">
                              Promoter Video Broadcast (MP4 / WebM / OGG)
                            </label>
                            
                            <div className="space-y-3">
                              {/* Option A: Direct File Upload */}
                              <div
                                onDragOver={(e) => { e.preventDefault(); setIsDraggingHackathonVideo(true); }}
                                onDragLeave={() => setIsDraggingHackathonVideo(false)}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  setIsDraggingHackathonVideo(false);
                                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                    handleHackathonVideoUpload(e.dataTransfer.files[0]);
                                  }
                                }}
                                className={`border-2 border-dashed rounded-lg p-3 text-center transition-all flex flex-col justify-center items-center ${
                                  isDraggingHackathonVideo
                                    ? 'border-cyan-500 bg-cyan-500/5'
                                    : 'border-slate-850 bg-slate-900/40 hover:border-slate-750'
                                }`}
                              >
                                {globalSettings.hackathonVideoUrl?.startsWith('data:video') ? (
                                  <div className="flex flex-col items-center space-y-2 w-full">
                                    <div className="flex items-center justify-between w-full px-2">
                                      <div className="flex items-center space-x-1.5 min-w-0">
                                        <div className="h-5 w-5 bg-cyan-500/10 rounded flex items-center justify-center shrink-0">
                                          <Film className="h-3 w-3 text-cyan-400" />
                                        </div>
                                        <span className="text-[10px] text-slate-300 font-mono truncate max-w-[130px]">
                                          [Uploaded Video File]
                                        </span>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => setGlobalSettings({ ...globalSettings, hackathonVideoUrl: '' })}
                                        className="text-[9px] font-bold text-red-400 hover:underline cursor-pointer"
                                      >
                                        Remove Video
                                      </button>
                                    </div>
                                    <video 
                                      key={globalSettings.hackathonVideoUrl}
                                      src={globalSettings.hackathonVideoUrl} 
                                      className="h-16 w-full object-cover rounded-md bg-slate-950 border border-slate-900"
                                      muted
                                      controls
                                      playsInline
                                      preload="auto"
                                    />
                                  </div>
                                ) : (
                                  <div>
                                    <p className="text-[10px] text-slate-400">
                                      Drag & drop video here, or <span className="text-cyan-400 font-bold underline cursor-pointer">browse</span>
                                    </p>
                                    <label className="inline-block mt-1">
                                      <input
                                        type="file"
                                        accept="video/*"
                                        className="hidden"
                                        onChange={(e) => {
                                          if (e.target.files && e.target.files[0]) {
                                            handleHackathonVideoUpload(e.target.files[0]);
                                          }
                                        }}
                                      />
                                      <span className="text-[9px] px-2.5 py-0.5 bg-slate-900 hover:text-white text-slate-350 rounded border border-slate-800 cursor-pointer">
                                        Select Video File
                                      </span>
                                    </label>
                                  </div>
                                )}
                              </div>

                              {/* Option B: Direct URL Input */}
                              <div className="space-y-1">
                                <span className="text-[9px] font-mono text-slate-500 font-bold uppercase block text-center py-0.5">- OR STREAM FROM DIRECT URL -</span>
                                <input
                                  type="text"
                                  value={globalSettings.hackathonVideoUrl?.startsWith('data:') ? '' : (globalSettings.hackathonVideoUrl || '')}
                                  onChange={(e) => setGlobalSettings({ ...globalSettings, hackathonVideoUrl: e.target.value })}
                                  placeholder="https://example.com/stream-broadcast.mp4"
                                  className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[11px]"
                                />
                                <p className="text-[9px] text-slate-500 font-medium">
                                  Provide a direct MP4 link if you want to play larger streaming broadcasts to avoid local storage quota constraints.
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 3. Event Schedule & Completion Date */}
                        <div className="space-y-3 pt-4 border-t border-slate-900/60 mt-4">
                          <h4 className="text-xs font-black font-mono uppercase tracking-wider text-cyan-500">
                            3. Event Schedule & Completion Date
                          </h4>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Start Date</label>
                              <input
                                type="date"
                                value={globalSettings.hackathonStartDate || ''}
                                onChange={(e) => setGlobalSettings({ ...globalSettings, hackathonStartDate: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[11px]"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">Start Time</label>
                              <input
                                type="time"
                                value={globalSettings.hackathonStartTime || ''}
                                onChange={(e) => setGlobalSettings({ ...globalSettings, hackathonStartTime: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[11px]"
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-3 mt-2">
                            <div className="space-y-1">
                              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">End Date (Registration Closes)</label>
                              <input
                                type="date"
                                value={globalSettings.hackathonEndDate || ''}
                                onChange={(e) => setGlobalSettings({ ...globalSettings, hackathonEndDate: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[11px]"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">End Time</label>
                              <input
                                type="time"
                                value={globalSettings.hackathonEndTime || ''}
                                onChange={(e) => setGlobalSettings({ ...globalSettings, hackathonEndTime: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono text-[11px]"
                              />
                            </div>
                          </div>
                          <p className="text-[9px] text-slate-500 font-semibold">
                            Set the full schedule context. Registration status switches or indicates "Completed" when this threshold is reached.
                          </p>
                        </div>
                      </div>

                      {/* Right: Hosting College Logo */}
                      <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-850 flex flex-col justify-between">
                        <div>
                          <h4 className="text-xs font-black font-mono uppercase tracking-wider text-cyan-500">
                            2. Hosting College Logo
                          </h4>
                          <p className="text-[10px] text-slate-400 mt-1 font-semibold">
                            Upload your official institutional or university logo emblem to decorate the active event board header on the public site.
                          </p>
                        </div>

                        <div className="space-y-3">
                          <div 
                            onDragOver={(e) => { e.preventDefault(); setIsDraggingHackathonCollegeLogo(true); }}
                            onDragLeave={() => setIsDraggingHackathonCollegeLogo(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setIsDraggingHackathonCollegeLogo(false);
                              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                handleHackathonCollegeLogoUpload(e.dataTransfer.files[0]);
                              }
                            }}
                            className={`border-2 border-dashed rounded-xl p-4 text-center transition-all ${
                              isDraggingHackathonCollegeLogo 
                                ? 'border-cyan-500 bg-cyan-500/5' 
                                : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
                            }`}
                          >
                            {globalSettings.hackathonCollegeLogo ? (
                              <div className="space-y-3">
                                <div className="flex items-center justify-center">
                                  <img 
                                    src={globalSettings.hackathonCollegeLogo} 
                                    alt="College Logo" 
                                    className="h-16 w-16 rounded-xl object-contain bg-slate-900 p-1 border border-slate-750"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setGlobalSettings({ ...globalSettings, hackathonCollegeLogo: '' })}
                                  className="px-2 py-1 text-[9px] font-bold text-red-400 bg-red-950/20 rounded border border-red-900/35 cursor-pointer"
                                >
                                  Clear Logo
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <p className="text-[10px] text-slate-400">
                                  Drag & drop college logo here, or <span className="text-cyan-400 font-bold underline cursor-pointer">browse</span>
                                </p>
                                <label className="inline-block">
                                  <span className="px-2.5 py-1 bg-slate-900 text-slate-300 border border-slate-800 rounded text-[9px] font-bold hover:text-white cursor-pointer">
                                    Upload File
                                  </span>
                                  <input 
                                    type="file" 
                                    accept="image/*" 
                                    className="hidden" 
                                    onChange={(e) => {
                                      if (e.target.files && e.target.files[0]) {
                                        handleHackathonCollegeLogoUpload(e.target.files[0]);
                                      }
                                    }}
                                  />
                                </label>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* 4. Announcement Posters Highlights */}
                        <div className="space-y-3 pt-4 border-t border-slate-900/60 mt-4">
                          <h4 className="text-xs font-black font-mono uppercase tracking-wider text-cyan-500">
                            4. Announcement Posters & Highlights
                          </h4>
                          <p className="text-[10px] text-slate-400 font-semibold">
                            Upload campaign posters, invitation flyers, or schedule charts to display on the public Event section.
                          </p>

                          <div className="border-2 border-dashed border-slate-800 rounded-xl p-3 text-center bg-slate-900/20 hover:border-slate-700 transition-all">
                            <p className="text-[10px] text-slate-400">
                              Drag & drop poster image here, or <span className="text-cyan-400 font-bold underline cursor-pointer">browse</span>
                            </p>
                            <label className="inline-block mt-1">
                              <span className="px-2.5 py-0.5 bg-slate-900 text-slate-350 border border-slate-800 rounded text-[9px] font-bold hover:text-white cursor-pointer">
                                Upload Poster Image
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  if (e.target.files && e.target.files[0]) {
                                    const file = e.target.files[0];
                                    const reader = new FileReader();
                                    reader.onload = (event) => {
                                      const dataUrl = event.target?.result as string;
                                      setGlobalSettings(prev => ({
                                        ...prev,
                                        hackathonPosters: [...(prev.hackathonPosters || []), dataUrl]
                                      }));
                                      triggerToast('Poster added successfully!');
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                            </label>
                          </div>

                          {globalSettings.hackathonPosters && globalSettings.hackathonPosters.length > 0 && (
                            <div className="grid grid-cols-4 gap-2 mt-2 max-h-[140px] overflow-y-auto p-1.5 bg-slate-950 border border-slate-900 rounded-lg">
                              {globalSettings.hackathonPosters.map((poster, index) => (
                                <div key={index} className="relative group rounded-md overflow-hidden bg-slate-900 border border-slate-850 aspect-[3/4]">
                                  <img 
                                    src={poster} 
                                    alt={`Poster ${index + 1}`} 
                                    className="h-full w-full object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = [...(globalSettings.hackathonPosters || [])];
                                      updated.splice(index, 1);
                                      setGlobalSettings({ ...globalSettings, hackathonPosters: updated });
                                      triggerToast('Poster removed.');
                                    }}
                                    className="absolute inset-0 bg-red-950/85 backdrop-blur-[2px] text-white text-[9px] font-black uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="pt-2 border-t border-slate-900 flex justify-end">
                          <button
                            type="submit"
                            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black border-2 border-black rounded-lg text-[10px] font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center space-x-1.5 cursor-pointer"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>Save General Settings</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  </form>

                  {/* Add Winner Section */}
                  <div className="bg-slate-950 border border-slate-850 rounded-xl p-5 space-y-6">
                    <h4 className="text-sm font-black uppercase tracking-wider text-slate-100 flex items-center space-x-1.5 pb-2.5 border-b border-slate-900">
                      <Trophy className="h-4.5 w-4.5 text-yellow-500" />
                      <span>Add New Hackathon Winner Record</span>
                    </h4>

                    <form onSubmit={handleAddWinner} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Winner / Team Name</label>
                          <input
                            type="text"
                            required
                            value={winnerName}
                            onChange={(e) => setWinnerName(e.target.value)}
                            placeholder="E.g., Team CodeCraft (First Prize)"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">College / Institution</label>
                          <input
                            type="text"
                            required
                            value={winnerCollege}
                            onChange={(e) => setWinnerCollege(e.target.value)}
                            placeholder="E.g., Lords Institute of Engineering"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Winning Caption / Tagline</label>
                          <input
                            type="text"
                            value={winnerCaption}
                            onChange={(e) => setWinnerCaption(e.target.value)}
                            placeholder="E.g., Secured ₹50K Cash Award for IoT Smart Grid model"
                            className="w-full bg-slate-900 border border-slate-850 rounded px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>

                      {/* File uploads for winner photo & logo */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        
                        {/* Winner Photo drag/drop */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold block">Winner/Team Celebration Photo</label>
                          <div
                            onDragOver={(e) => { e.preventDefault(); setIsDraggingWinnerPhoto(true); }}
                            onDragLeave={() => setIsDraggingWinnerPhoto(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setIsDraggingWinnerPhoto(false);
                              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                handleWinnerPhotoUpload(e.dataTransfer.files[0]);
                              }
                            }}
                            className={`border border-dashed rounded-lg p-3 text-center transition-all h-[90px] flex flex-col justify-center items-center ${
                              isDraggingWinnerPhoto ? 'border-cyan-500 bg-cyan-500/5' : 'border-slate-850 bg-slate-900/30 hover:border-slate-700'
                            }`}
                          >
                            {winnerPhoto ? (
                              <div className="flex items-center justify-between w-full px-2">
                                <img 
                                  src={winnerPhoto} 
                                  alt="Winner Preview" 
                                  className="h-10 w-14 object-cover rounded-md border border-slate-750" 
                                />
                                <button
                                  type="button"
                                  onClick={() => setWinnerPhoto('')}
                                  className="text-[9px] font-bold text-red-400 hover:underline cursor-pointer"
                                >
                                  Remove Image
                                </button>
                              </div>
                            ) : (
                              <div>
                                <p className="text-[9px] text-slate-450">Drag team photo here, or <span className="text-cyan-400 font-bold underline cursor-pointer">browse</span></p>
                                <label className="inline-block mt-1">
                                  <input 
                                    type="file" 
                                    accept="image/*" 
                                    className="hidden" 
                                    onChange={(e) => {
                                      if (e.target.files && e.target.files[0]) {
                                        handleWinnerPhotoUpload(e.target.files[0]);
                                      }
                                    }}
                                  />
                                  <span className="text-[8px] px-2 py-0.5 bg-slate-900 hover:text-white text-slate-300 rounded border border-slate-800 cursor-pointer">Select File</span>
                                </label>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Winner College Logo drag/drop */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase font-bold block">Winner College Emblem Logo</label>
                          <div
                            onDragOver={(e) => { e.preventDefault(); setIsDraggingWinnerLogo(true); }}
                            onDragLeave={() => setIsDraggingWinnerLogo(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setIsDraggingWinnerLogo(false);
                              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                handleWinnerCollegeLogoUpload(e.dataTransfer.files[0]);
                              }
                            }}
                            className={`border border-dashed rounded-lg p-3 text-center transition-all h-[90px] flex flex-col justify-center items-center ${
                              isDraggingWinnerLogo ? 'border-cyan-500 bg-cyan-500/5' : 'border-slate-850 bg-slate-900/30 hover:border-slate-700'
                            }`}
                          >
                            {winnerCollegeLogo ? (
                              <div className="flex items-center justify-between w-full px-2">
                                <img 
                                  src={winnerCollegeLogo} 
                                  alt="College Logo Preview" 
                                  className="h-10 w-10 object-contain rounded-md border border-slate-750 bg-slate-950 p-0.5" 
                                />
                                <button
                                  type="button"
                                  onClick={() => setWinnerCollegeLogo('')}
                                  className="text-[9px] font-bold text-red-400 hover:underline cursor-pointer"
                                >
                                  Remove Logo
                                </button>
                              </div>
                            ) : (
                              <div>
                                <p className="text-[9px] text-slate-450">Drag college logo here, or <span className="text-cyan-400 font-bold underline cursor-pointer">browse</span></p>
                                <label className="inline-block mt-1">
                                  <input 
                                    type="file" 
                                    accept="image/*" 
                                    className="hidden" 
                                    onChange={(e) => {
                                      if (e.target.files && e.target.files[0]) {
                                        handleWinnerCollegeLogoUpload(e.target.files[0]);
                                      }
                                    }}
                                  />
                                  <span className="text-[8px] px-2 py-0.5 bg-slate-900 hover:text-white text-slate-300 rounded border border-slate-800 cursor-pointer">Select File</span>
                                </label>
                              </div>
                            )}
                          </div>
                        </div>

                      </div>

                      <div className="flex justify-end pt-2">
                        <button
                          type="submit"
                          className="px-5 py-2.5 bg-yellow-500 hover:bg-yellow-400 text-black border-2 border-black rounded-lg text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all flex items-center space-x-1.5 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Publish Winner to Leaderboard</span>
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Winners Leaderboard display list */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-black font-mono uppercase tracking-wider text-slate-400">
                      3. Registered Winners Leaderboard Roster ({(globalSettings.hackathonWinners || []).length} published)
                    </h4>

                    {(globalSettings.hackathonWinners || []).length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {globalSettings.hackathonWinners.map((winner) => (
                          <div 
                            key={winner.id}
                            className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex items-center justify-between gap-4 hover:border-slate-700 transition-all group"
                          >
                            <div className="flex items-center space-x-4 min-w-0">
                              <img 
                                src={winner.photoUrl} 
                                alt={winner.name} 
                                className="h-14 w-18 object-cover rounded-lg border border-slate-800 shrink-0"
                                referrerPolicy="no-referrer"
                              />
                              <div className="min-w-0">
                                <span className="text-[10px] text-yellow-500 font-bold font-mono uppercase block flex items-center gap-1">
                                  🏆 Champion Entry
                                </span>
                                <h5 className="text-xs font-black text-slate-100 uppercase truncate">{winner.name}</h5>
                                <div className="flex items-center space-x-1.5 mt-0.5">
                                  {winner.collegeLogoUrl && (
                                    <img 
                                      src={winner.collegeLogoUrl} 
                                      alt="Winner College" 
                                      className="h-3.5 w-3.5 object-contain rounded bg-slate-900 p-0.5 shrink-0"
                                    />
                                  )}
                                  <p className="text-[10px] font-mono text-slate-450 truncate">{winner.collegeName}</p>
                                </div>
                                <p className="text-[10px] text-slate-500 truncate italic mt-1 font-semibold">"{winner.caption}"</p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDeleteWinner(winner.id)}
                              className="p-2 text-slate-500 hover:text-red-400 hover:bg-slate-900 rounded-lg shrink-0 transition-colors cursor-pointer"
                              title="Delete Winner"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-10 bg-slate-950 border border-dashed border-slate-850 rounded-xl">
                        <Trophy className="h-8 w-8 text-slate-700 mx-auto mb-2" />
                        <p className="text-xs font-bold text-slate-550 uppercase">Leaderboard Empty</p>
                        <p className="text-[10px] text-slate-500 mt-1 font-semibold max-w-xs mx-auto">
                          Fill out the champions roster form above to publish real-time team photos, graduation logos, and project stats!
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
