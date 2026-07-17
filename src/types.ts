export interface ServiceTier {
  name: string;
  price: string;
  description: string;
  features: string[];
  icon: string;
  isFeatured?: boolean;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
  features: string[];
  badge?: string;
  tiers?: ServiceTier[];
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email?: string;
  about?: string;
  image: string;
  sortOrder: number;
}

export interface HackathonWinner {
  id: string;
  name: string;
  collegeName: string;
  collegeLogoUrl: string;
  photoUrl: string;
  caption: string;
}

export interface SystemSettings {
  siteName: string;
  contactEmail: string;
  contactPhone1: string;
  contactPhone2: string;
  socialInstagram: string;
  socialYoutube: string;
  introVideoEnabled?: boolean;
  introVideoUrl?: string;
  testimonialsVideoUrl?: string;
  partnersVideoUrl?: string;
  
  // Hackathon Event settings
  hackathonRegLink?: string;
  hackathonRegStatus?: 'open' | 'closed';
  hackathonCollegeName?: string;
  hackathonCollegeLogo?: string;
  hackathonVideoUrl?: string;
  hackathonWinners?: HackathonWinner[];
  hackathonStartDate?: string;
  hackathonEndDate?: string;
  hackathonStartTime?: string;
  hackathonEndTime?: string;
  hackathonPosters?: string[];
}

export interface SlideStep {
  title: string;
  subtitle?: string;
  content: string[];
  visualType?: 'chart' | 'bento' | 'split' | 'numbers' | 'flow';
  visualData?: any;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: 'web' | 'ppt' | 'doc' | 'video' | 'photo' | 'logo' | 'poster' | 'event' | 'slide' | 'design' | 'champion';
  mediaType: 'image' | 'video' | 'slider';
  mediaUrl: string;
  description: string;
  beforeUrl?: string; // For slider comparisons
  afterUrl?: string;  // For slider comparisons
  clientName: string;
  tags: string[];
  slides?: SlideStep[]; // For interactive slide pitch deck walkthroughs
  videoUrl?: string; // YouTube / Vimeo embed or direct URL
  projectUrl?: string; // Real website link from previous SQL site
  collegeLogoUrl?: string; // Optional URL for college/institution/event partner logo
  collegeName?: string; // Optional college name for champions
  championName?: string; // Optional champion name
  championComments?: string; // Optional comments/details for the champion
  isChampion?: boolean; // Flag to identify a champion entry
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  avatar: string;
  text: string;
  rating: number;
}

export interface CostCalculator {
  slidesCount: number;
  videoCount: number;
  brandIdentity: boolean;
  speed: 'standard' | 'express';
}

export interface BrainstormResult {
  title: string;
  hook?: string;
  slides?: {
    slideNumber: number;
    title: string;
    layout: string;
    keyPoints: string[];
    visualSuggestion: string;
  }[];
  videoStrategy?: {
    hookLine: string;
    sceneBreakdown: { scene: string; visual: string; audio: string }[];
    callToAction: string;
  };
}

export interface ClientProject {
  id: string;
  name: string;
  status: 'briefing' | 'in_progress' | 'review' | 'completed';
  progress: number;
  type: 'presentation' | 'video' | 'full';
  dueDate: string;
  files: { name: string; size: string; status: string; url?: string }[];
  comments: { sender: string; text: string; time: string; avatar?: string }[];
}

export interface Partner {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl?: string;
  displayOrder: number;
}

