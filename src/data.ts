import { PortfolioItem, ServiceItem, Testimonial, TeamMember, SystemSettings, Partner } from './types';

export const SETTINGS: SystemSettings = {
  siteName: "SlideCraft Media_hub",
  contactEmail: "slidecraftmediahub@gmail.com",
  contactPhone1: "+91 9963047549",
  contactPhone2: "+91 63034 13694",
  socialInstagram: "https://instagram.com/slide_craft_media_26",
  socialYoutube: "https://youtube.com/@slide_craft_media_26"
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'ppt',
    title: 'Presentation Design',
    description: 'Pitch decks, investor slides, and corporate keynotes designed to impress.',
    iconName: 'Presentation',
    badge: 'Popular',
    features: [
      'Storytelling & narrative structure refinement',
      'HTML-based code design & effects options',
      'Advanced data visualization & premium color tones',
      'Auto-scroll & voice mode capabilities',
      'Downloadable in PPT & PDF formats'
    ],
    tiers: [
      {
        name: 'Best',
        price: '₹100',
        description: 'Plain design in standard file formats.',
        features: [
          'Plain clean design layouts',
          'Standard PPT / DOC formats',
          'Basic text formatting',
          'Custom diagrams included'
        ],
        icon: 'CheckCircle2'
      },
      {
        name: 'Pro',
        price: '₹150 - ₹200',
        description: 'HTML-based code design & interactive effects.',
        features: [
          'HTML code integration',
          'UI effects & animations',
          'Voice mode capabilities',
          'Interactive effect diagrams'
        ],
        icon: 'Zap'
      },
      {
        name: 'Premium',
        price: '₹250 - ₹1000',
        description: 'Best for high-marks, maximum visual impact & deep custom reach.',
        features: [
          'High-level UI & premium color tones',
          'Advanced effects & animations',
          'Auto-scroll & Voice mode',
          'Download in PPT & PDF formats',
          'Full deep customization'
        ],
        icon: 'Sparkles',
        isFeatured: true
      }
    ]
  },
  {
    id: 'web',
    title: 'Website Design',
    description: 'Beautiful, highly-responsive UI/UX and websites that convert visitors into clients.',
    iconName: 'Layout',
    badge: 'Best Value',
    features: [
      'Tailwind CSS & responsive layout designs',
      'AI & Machine Learning integrations',
      'Custom animations & modern UI components',
      'Advanced visualizations & database integration',
      'Interactive games & WebRTC capabilities'
    ],
    tiers: [
      {
        name: 'AIML Projects',
        price: 'Starts at ₹200',
        description: 'AI & Machine Learning integrations with smart logic.',
        features: [
          'AI Models & Logic integrations',
          'Basic clean UI layout',
          'Standard API connections'
        ],
        icon: 'Cpu'
      },
      {
        name: 'Web Projects',
        price: 'Starts at ₹350',
        description: 'Standard modern web development and design.',
        features: [
          'HTML/CSS/JS modern design',
          'Responsive grid layouts',
          'Interactive UI components',
          'Optimized fast-loading structures'
        ],
        icon: 'Layout',
        isFeatured: true
      },
      {
        name: 'Science Projects',
        price: 'Custom Pricing',
        description: 'Relies entirely on specific project requirements and deep logic.',
        features: [
          'Deep Data & Algorithm Logic',
          'Custom bespoke integrations',
          'Advanced charts & data visualizations'
        ],
        icon: 'FlaskConical'
      }
    ]
  },
  {
    id: 'doc',
    title: 'Document Design',
    description: 'Reports, proposals, brochures, and business documents with premium layouts.',
    iconName: 'FileText',
    features: [
      'Bespoke typographic layouts and alignments',
      'Premium document formatting & style structures',
      'Custom styled diagram layouts',
      'Available up to 60+ pages with hourly updates'
    ],
    tiers: [
      {
        name: 'Pro',
        price: 'Starts ₹3/page',
        description: 'Limited up to 60 pages maximum with standard styling.',
        features: [
          'Plain diagram documents',
          'Standard clean formatting',
          'Up to 60 pages maximum'
        ],
        icon: 'Zap'
      },
      {
        name: 'Premium',
        price: '₹5 - ₹10/page',
        description: 'No page limits. Edited dynamically based on requirements.',
        features: [
          'No page limits',
          'Best custom document formatting',
          'Hourly edits based on requirement',
          'Deep customized aesthetics'
        ],
        icon: 'Sparkles',
        isFeatured: true
      }
    ]
  },
  {
    id: 'vid',
    title: 'Video Editing',
    description: 'Reels, promos, explainer videos — dynamically cut for maximum social media engagement.',
    iconName: 'Video',
    features: [
      'High-end motion graphics and keyframes',
      'Color grading, audio mixing & noise reductions',
      'Cinematic transitions and interactive loops',
      'Auto-generated captions and vertical reels focus'
    ],
    tiers: [
      {
        name: 'Custom Edits',
        price: 'Varies',
        description: 'Pricing depends strictly on client requirements and complexity.',
        features: [
          'Custom motion graphics & design',
          'High-end color grading',
          'Cinematic transitions & SFX',
          'Unlimited creative possibilities'
        ],
        icon: 'Video',
        isFeatured: true
      }
    ]
  },
  {
    id: 'photo',
    title: 'Photo Editing',
    description: 'High-end retouching, color grading, background removal and batch edits.',
    iconName: 'Image',
    features: [
      'Professional high-end photo retouching',
      'Color correction & exposure grading',
      'Precise background removal and PNG isolation',
      'Batch processing for high-volume catalogs'
    ],
    tiers: [
      {
        name: 'Custom Retouching',
        price: 'Varies',
        description: 'Pricing depends strictly on client requirements and asset volume.',
        features: [
          'High-end face & object retouching',
          'Custom color correction',
          'Background removal & replacement',
          'Batch scaling and optimizations'
        ],
        icon: 'Image',
        isFeatured: true
      }
    ]
  },
  {
    id: 'event',
    title: 'Event Assets',
    description: 'Digital assets, booth designs, and branding for corporate events & webinars.',
    iconName: 'CalendarDays',
    features: [
      'Invitations & high-converting banners',
      'Full visual digital event branding suite',
      'Bespoke booth design layouts & specs',
      'Comprehensive media assets bundles'
    ],
    tiers: [
      {
        name: 'Standard',
        price: 'Starts ₹500',
        description: 'Basic digital assets for events & digital webinars.',
        features: [
          'Digital invitation cards',
          'Standard advertising banners'
        ],
        icon: 'Calendar'
      },
      {
        name: 'Premium',
        price: 'Custom',
        description: 'Full-scale event branding and assets suite.',
        features: [
          'Custom booth layouts',
          'Complete end-to-end digital branding'
        ],
        icon: 'Sparkles',
        isFeatured: true
      }
    ]
  }
];

export const PORTFOLIO: PortfolioItem[] = [
  {
    id: 'jobhelper',
    title: 'JobHelper',
    category: 'web',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?q=80&w=1200&auto=format&fit=crop',
    description: 'Our Best tier includes plain clean design layouts, standard files, basic text formatting, and custom standard diagrams.',
    clientName: 'JobHelper Team',
    tags: ['Web Design', 'Best Model', 'Job Portal', 'PHP'],
    projectUrl: 'https://jobhelper.infinityfree.me/'
  },
  {
    id: 'interactive-html-effects',
    title: 'Interactive HTML & Effects',
    category: 'ppt',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=1200&auto=format&fit=crop',
    description: 'Experience our Pro tier with sleek UI effects, HTML integration, voice capabilities, and interactive diagrams.',
    clientName: 'SlideCraft Team',
    tags: ['Pro Model', 'HTML Integration', 'Interactive', 'Voice Capabilities'],
    projectUrl: 'https://ppt.infinityfree.me/',
    slides: [
      {
        title: "01. The Interactive Standard",
        subtitle: "Smarter Pitch Decks For Fluid Presenting",
        content: [
          "Traditional linear slideshows are dead. We integrate custom HTML web technology directly into your presentation layout.",
          "This enables live database queries, scroll interactions, and smart hover effects directly inside the slides.",
          "Our templates support responsive adjustments for fluid delivery on desktop screens and projectors."
        ],
        visualType: 'bento'
      },
      {
        title: "02. Layout Architecture Split",
        subtitle: "Modern Web Design Principles Transferred to Presentation Art",
        content: [
          "Bento grids keep visual layouts clean and compact, reducing distraction by 60%.",
          "By pairing Space Grotesk display headings with Inter subtitles, we establish an authoritative graphic hierarchy.",
          "High-contrast color modes reduce eye strain during executive reviews."
        ],
        visualType: 'split'
      },
      {
        title: "03. Sound & Voice Integration",
        subtitle: "Engaging Multiple Senses for Maximum Presentation Impact",
        content: [
          "Voice activation hooks let presenters trigger custom page animation sequences purely using speak triggers.",
          "Subtle UI sound effects emphasize key business statistics automatically.",
          "Embedded responsive video loops maintain constant narrative tempo."
        ],
        visualType: 'numbers'
      }
    ]
  },
  {
    id: 'high-level-immersive-ui',
    title: 'High-Level Immersive UI',
    category: 'ppt',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1508921912186-1d1a45ebb3c1?q=80&w=1200&auto=format&fit=crop',
    description: 'Top-tier design featuring advanced animations, auto-scroll, integrated voice mode, and premium customized color tones.',
    clientName: 'Premium client',
    tags: ['Premium Model', 'Advanced Animations', 'Voice Mode', 'Auto-scroll'],
    projectUrl: 'https://smsppt.infinityfree.me/',
    slides: [
      {
        title: "01. Immersive Kinetic Design",
        subtitle: "Custom Premium Animation Engines",
        content: [
          "Auto-scrolling presets maintain a precise pitch rhythm, allowing presenters to focus entirely on storytelling.",
          "Premium custom color palettes utilize soft deep space-slate backgrounds with high-fidelity cyan laser highlights.",
          "Vector-based asset groups scale endlessly on massive 4K LED boards without losing resolution."
        ],
        visualType: 'flow'
      },
      {
        title: "02. Strategic Conversion Model",
        subtitle: "Structured Flow Focused on securing investment capital",
        content: [
          "Problem, validation, traction, and roadmap slides are visually bound together with thematic color gradients.",
          "Interactive mockups allow investors to tap the screen during live walkthroughs to trigger state changes.",
          "Confidential metadata is dynamically secured and watermarked per viewer."
        ],
        visualType: 'chart'
      }
    ]
  },
  {
    id: 'aircanvas',
    title: 'AirCanvas',
    category: 'web',
    mediaType: 'video',
    mediaUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop',
    description: 'AirCanvas Meet is a collaborative drawing app with live video and gesture control. Utilizes PHP, MySQL, HTML, CSS, JavaScript, WebRTC, MediaPipe.',
    clientName: 'AirTrack',
    tags: ['Premium Model', 'WebRTC', 'MediaPipe', 'Gesture Control'],
    projectUrl: 'https://airtrack.infinityfree.me/?i=1',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
  },
  {
    id: 'ramasitagame',
    title: 'Ram Sita Khoj',
    category: 'web',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=1200&auto=format&fit=crop',
    description: 'Ram Sita Khoj is a multiplayer online game where players join a room, get hidden roles, and guess characters in rounds. Tools: PHP, MySQL/JSON, HTML, CSS (Tailwind), JavaScript.',
    clientName: 'Sita Khoj Game Corp',
    tags: ['Pro Model', 'Multiplayer Game', 'Tailwind', 'PHP/MySQL'],
    projectUrl: 'https://ramasitagame.infinityfree.me/'
  },
  {
    id: 'cinematic-studio-shoot',
    title: 'Neon Creative Studio Showcase',
    category: 'photo',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1200&auto=format&fit=crop',
    description: 'Creative studio setup illuminated by ultra-vibrant cyan and magenta neon ambient keyframes. Showcases the physical workstation environment where our presentations are forged.',
    clientName: 'SlideCraft Internal',
    tags: ['Studio Photoshoot', 'Ambient Lighting', 'Workstation'],
    projectUrl: ''
  },
  {
    id: 'brand-anthem-video',
    title: 'SlideCraft Media Brand Anthem',
    category: 'video',
    mediaType: 'video',
    mediaUrl: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=1200&auto=format&fit=crop',
    description: 'Our dynamic brand video showcase summarizing how custom storytelling and interactive web-engineering elevate presentations into sales engines.',
    clientName: 'SlideCraft Media',
    tags: ['Brand Anthem', 'Intro Clip', 'Motion Graphics'],
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
  },
  {
    id: 'manual-loop-clip',
    title: 'Kinetic Particle UI Loop',
    category: 'video',
    mediaType: 'video',
    mediaUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&auto=format&fit=crop',
    description: 'Manual MP4 video loop demonstrating particle node-lines interactions in real-time. Created to illustrate mathematical flow simulation backdrops.',
    clientName: 'Aether Dynamics',
    tags: ['Manual MP4', 'Node Canvas', 'Particle Loop'],
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-abstract-laser-lights-background-loop-41851-large.mp4'
  },
  {
    id: 'logo-aether-therapeutics',
    title: 'Aether Therapeutics Corporate Logo',
    category: 'logo',
    mediaType: 'image',
    mediaUrl: 'https://ui-avatars.com/api/?name=Aether+Therapeutics&background=0284c7&color=fff&size=512',
    description: 'Branding mark representing fluid medical innovation, crafted using a custom dual-gradient circle with a precision floating shadow grid overlay.',
    clientName: 'Aether Therapeutics Inc.',
    tags: ['Corporate Branding', 'Vector Logo', 'Fluid Gradient'],
    projectUrl: ''
  },
  {
    id: 'poster-keynote-masterclass',
    title: 'The Presentation Masterclass Official Poster',
    category: 'poster',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1505685296765-3a2736de412f?q=80&w=600&auto=format&fit=crop',
    description: 'Official promotional poster with vertical aspect ratio featuring deep space textures, sharp high-contrast typography pairings, and a floating gold gradient keypoint box.',
    clientName: 'Design Hub Annual',
    tags: ['Vertical Poster', 'Cinematic Layout', 'Gold Foil Accents'],
    projectUrl: ''
  },
  {
    id: 'hackathon-winner-2026',
    title: 'National Hackathon Champion 2026',
    category: 'champion',
    mediaType: 'video',
    mediaUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1200&auto=format&fit=crop',
    description: 'First Prize Winner announcement for our smart decentralized college campus project! Developed with interactive map routes, clean real-time status updates, and deep state-management.',
    clientName: 'GMR Institute of Technology (GMRIT)',
    tags: ['Hackathon Winner', '1st Place', 'Smart Campus', 'IoT Solutions'],
    projectUrl: 'https://gmrsmartcity.infinityfree.me',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    collegeLogoUrl: 'https://ui-avatars.com/api/?name=GMR+IT&background=ea580c&color=fff&size=200',
    collegeName: 'GMR Institute of Technology (GMRIT)',
    championName: 'Vikas Patel & SmartCity Team',
    championComments: 'Our team successfully developed an IoT automated smart campus platform with live telemetry visualizers, routing maps, and offline failovers!',
    isChampion: true
  }
];

export const TEAM: TeamMember[] = [
  {
    id: '1',
    name: 'VENKATA SAI TAMARAPALLI',
    role: 'Founder & Creative Director',
    email: 'vineethtamarapalli@gmail.com',
    image: 'https://ui-avatars.com/api/?name=Venkata+Sai&background=06b6d4&color=fff&size=200',
    sortOrder: 1
  },
  {
    id: '2',
    name: 'Sarah Chen',
    role: 'Lead UI/UX Designer',
    image: 'https://ui-avatars.com/api/?name=Sarah+Chen&background=a855f7&color=fff&size=200',
    sortOrder: 2
  },
  {
    id: '3',
    name: 'Marcus Johnson',
    role: 'Senior Developer',
    image: 'https://ui-avatars.com/api/?name=Marcus+Johnson&background=ffaa00&color=fff&size=200',
    sortOrder: 3
  },
  {
    id: '4',
    name: 'Elena Rodriguez',
    role: 'Presentation Specialist',
    image: 'https://ui-avatars.com/api/?name=Elena+Rodriguez&background=0057cc&color=fff&size=200',
    sortOrder: 4
  },
  {
    id: '5',
    name: 'David Kim',
    role: 'Video Editor & Animator',
    image: 'https://ui-avatars.com/api/?name=David+Kim&background=3b9eff&color=fff&size=200',
    sortOrder: 5
  },
  {
    id: '6',
    name: 'Chloe Bennett',
    role: 'Brand Strategist',
    image: 'https://ui-avatars.com/api/?name=Chloe+Bennett&background=7e22ce&color=fff&size=200',
    sortOrder: 6
  },
  {
    id: '7',
    name: 'James Wilson',
    role: 'Content Writer',
    image: 'https://ui-avatars.com/api/?name=James+Wilson&background=ff5500&color=fff&size=200',
    sortOrder: 7
  },
  {
    id: '8',
    name: 'Priya Patel',
    role: 'Project Manager',
    image: 'https://ui-avatars.com/api/?name=Priya+Patel&background=1a1e2e&color=fff&size=200',
    sortOrder: 8
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: '1',
    name: 'Sarah Jenkins',
    role: 'VP of Product Marketing',
    company: 'FinFlow SaaS',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop',
    text: 'Slidecraft Media completely transformed our fundraising deck. We secured our Series-A within 3 weeks of showing their deck. The responsive bento layout and elegant data visualizations blew the investors away!',
    rating: 5
  },
  {
    id: '2',
    name: 'Marcus Vance',
    role: 'Founder & CEO',
    company: 'Volt Energy',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop',
    text: 'We hired Slidecraft to produce a series of Reels and short ads for our new sustainable consumer goods line. The kinetic captions, audio design, and custom visuals led to an immediate 45% lift in CTR on our Meta campaigns!',
    rating: 5
  },
  {
    id: '3',
    name: 'Elena Rostova',
    role: 'Director of Strategic Growth',
    company: 'Nexa Group',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
    text: 'Their corporate master template system saved our design team literally hundreds of hours. Presentation decks that used to take days to format are now built in minutes using their gorgeous drag-and-drop components.',
    rating: 5
  }
];

export const INITIAL_PARTNERS: Partner[] = [
  {
    id: '1',
    name: 'NEXA GROUP',
    logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=200&auto=format&fit=crop',
    websiteUrl: 'https://nexagroup.com',
    displayOrder: 1
  },
  {
    id: '2',
    name: 'FINFLOW',
    logoUrl: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?q=80&w=200&auto=format&fit=crop',
    websiteUrl: 'https://finflow.io',
    displayOrder: 2
  },
  {
    id: '3',
    name: 'ECOSPHERE',
    logoUrl: 'https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?q=80&w=200&auto=format&fit=crop',
    websiteUrl: 'https://ecosphere.earth',
    displayOrder: 3
  },
  {
    id: '4',
    name: 'APEX DEFIs',
    logoUrl: 'https://images.unsplash.com/photo-1620121692029-d088224ddc74?q=80&w=200&auto=format&fit=crop',
    websiteUrl: 'https://apexdefi.finance',
    displayOrder: 4
  }
];

