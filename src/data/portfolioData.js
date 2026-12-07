/**
 * ============================================================================
 * PORTFOLIO DATA SOURCE (`src/data/portfolioData.js`)
 * ============================================================================
 * Edit this single file to update all 3D Cupboard lockers, labels, and modals!
 *
 * Exports:
 * - PROFILE  -> Name, title, bio, stats, and 4 Roblox Avatar brick-color outfits.
 * - PROJECTS -> 6 real GitHub projects shown inside the expanded "PROJECTS" 3D locker.
 * - SKILLS   -> 6 technical skill sections shown inside the "SKILLS" 3D locker.
 * - RESUME   -> Full resume data rendered on the Golden Clipboard in "ABOUT ME".
 * - CONTACT  -> Email, phone, availability, and social links.
 * ============================================================================
 */

export const PROFILE = {
  name: 'Shubham Patel',
  handle: '@shubham09-patel',
  title: 'Software Engineer • Full-Stack, AI, macOS & DevOps',
  location: 'Noida, U.P., India',
  phone: '+91 9220662245',
  email: 'shubh200313@gmail.com',
  tagline: 'B.Tech IT (2026) building full-stack web apps, AI voice/NLP tools, native SwiftUI macOS apps, and cloud infra.',
  bio: 'B.Tech (Information Technology) graduate, 2026, with hands-on experience building full-stack web applications, AI-integrated products, native SwiftUI macOS apps, and cloud infrastructure. Proficient in React.js, Next.js, Node.js, TypeScript, PostgreSQL, Python, and Swift alongside DevOps tools including Docker, AWS (EC2, ALB, S3), Nginx, and CI/CD automation.',
  stats: [
    { label: 'GitHub Projects', value: '7+' },
    { label: 'DSA Problems', value: '500+' },
    { label: "FinxThon'24 Rank", value: '6th / 200+' },
    { label: 'B.Tech IT Grad', value: '2026' }
  ],
  avatarPresets: [
    { id: 'classic', name: 'Classic Blox', torso: '#2563eb', legs: '#16a34a', skin: '#facc15', accent: '#ef4444' },
    { id: 'cyber', name: 'Neon Dev', torso: '#7c3aed', legs: '#0f172a', skin: '#fde68a', accent: '#06b6d4' },
    { id: 'retro', name: 'Studio Mint', torso: '#0d9488', legs: '#334155', skin: '#fed7aa', accent: '#f97316' },
    { id: 'sunset', name: 'Coral Brick', torso: '#e11d48', legs: '#1e293b', skin: '#fef08a', accent: '#fbbf24' }
  ]
};

export const PROJECTS = [
  {
    id: 'project-inspobox',
    fileName: '01_InspoBox.app',
    section: 'macOS Apps',
    shortLabel: 'InspoBox',
    title: 'InspoBox',
    subtitle: 'Glassy Local-First macOS Reference & Production App',
    year: '2026',
    color: '#0ea5e9',
    accent: '#7dd3fc',
    category: 'macOS App • SwiftUI',
    summary:
      'A glassy, local-first macOS menu bar and desktop app for collecting animation references (images, videos, links) in a Pinterest-style masonry grid and tracking reel production across phases with deadline notifications.',
    metrics: ['Local-First macOS', 'Pinterest Masonry Grid', 'MenuBarExtra + Deadlines'],
    stack: ['SwiftUI', 'AppKit', 'Combine', 'AVFoundation', 'UserNotifications', 'MenuBarExtra', 'URLSession (Open Graph scraping)'],
    highlights: [
      'Collects animation references (images, videos, links) into a responsive Pinterest-style masonry grid.',
      'Scrapes Open Graph link previews automatically with URLSession and plays video references via AVFoundation.',
      'Tracks reel production phases from the macOS menu bar with scheduled UserNotifications deadline alerts.'
    ],
    demoUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7514260822513090560/',
    repoUrl: 'https://github.com/shubham09-patel/InspoBox'
  },
  {
    id: 'project-dayledger',
    fileName: '02_DayLedger.app',
    section: 'macOS Apps',
    shortLabel: 'DayLedger',
    title: 'DayLedger',
    subtitle: 'Native macOS Menu-Bar Agent Utility',
    year: '2026',
    color: '#6366f1',
    accent: '#a5b4fc',
    category: 'macOS Utility • SwiftData',
    summary:
      'A native macOS menu-bar/agent utility app (running without a Dock icon and triggered via Option+Space) built with local data persistence and App Sandbox security.',
    metrics: ['Option+Space Hotkey', 'No Dock Icon Agent', 'App Sandbox + SwiftData'],
    stack: ['Swift', 'SwiftUI', 'SwiftData', 'macOS AppKit/UIElement'],
    highlights: [
      'Runs cleanly as a background macOS UIElement menu-bar agent without cluttering the Dock.',
      'Instant global Option+Space keyboard trigger for frictionless daily logging.',
      'Persists entries locally with SwiftData under strict macOS App Sandbox security.'
    ],
    demoUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7513295879777292289/',
    repoUrl: 'https://github.com/shubham09-patel/DayLedger/tree/main/DayLedger'
  },
  {
    id: 'project-swiftbite',
    fileName: '03_SwiftBite.ios',
    section: 'iOS Apps',
    shortLabel: 'SwiftBite',
    title: 'SwiftBite',
    subtitle: 'Real-Time Food Delivery & GPS Tracking Engine',
    year: '2026',
    color: '#ef4444',
    accent: '#fca5a5',
    category: 'iOS App • SwiftUI',
    summary:
      'A real-time food delivery and GPS tracking engine inspired by platforms like Zomato—combining smooth MapKit coordinate interpolation, lock-screen Live Activities & Dynamic Island updates, actor-isolated telemetry concurrency, and SwiftData persistence.',
    metrics: ['MapKit GPS Interpolation', 'Live Activities + Dynamic Island', 'Actors + AsyncStream'],
    stack: ['Swift', 'SwiftUI', 'MapKit', 'CoreLocation', 'ActivityKit', 'SwiftData', 'AsyncStream', 'MVVM'],
    highlights: [
      'Real-time Driver Tracking: Integrated MapKit & CoreLocation with custom coordinate interpolation for smooth, lag-free vehicle movement animations.',
      'Glanceable Updates: Implemented ActivityKit for Live Activities & Dynamic Island support directly on the lock screen.',
      'Actor-Isolated Architecture: Used Swift Concurrency (Actors, AsyncStream) for background telemetry data streams plus SwiftData & clean MVVM persistence.'
    ],
    demoUrl: 'https://www.linkedin.com/in/shubham-patel-682621249/recent-activity/all/',
    repoUrl: 'https://lnkd.in/dXQwpAsc'
  },
  {
    id: 'project-macos-portfolio',
    fileName: '04_macOS_Portfolio.web',
    section: 'Web & Full-Stack',
    shortLabel: 'macOS UI',
    title: 'macOS Inspired Portfolio',
    subtitle: 'Interactive Browser macOS Desktop Experience',
    year: '2025 – 2026',
    color: '#10b981',
    accent: '#6ee7b7',
    category: 'Web UI • React + Zustand',
    summary:
      'An interactive, browser-based developer portfolio replicating a macOS desktop experience with draggable windows, an interactive Finder project explorer, dynamic Photos gallery, custom terminal, and creator studio integration.',
    metrics: ['Draggable Windows', 'Finder & Terminal Apps', 'Creator Studio Integration'],
    stack: ['React.js', 'Vite', 'Tailwind CSS', 'Zustand', 'Lucide Icons', 'JavaScript (ES6+)', 'HTML5', 'CSS3'],
    highlights: [
      'Replicates a full macOS desktop in the browser with draggable, focus-managed application windows via Zustand.',
      'Includes an interactive Finder project explorer, dynamic Photos gallery, and custom command terminal.',
      'Integrates creator studio features with responsive Tailwind CSS styling and Lucide Icons.'
    ],
    demoUrl: 'https://shubham09-patel.github.io/shubham-macos-portfolio/',
    repoUrl: 'https://github.com/shubham09-patel/shubham-macos-portfolio'
  },
  {
    id: 'project-questify',
    fileName: '05_Questify.rpg',
    section: 'Web & Full-Stack',
    shortLabel: 'Questify',
    title: 'Questify',
    subtitle: 'Full-Stack Gamified RPG Task Manager',
    year: '2025 – 2026',
    color: '#f59e0b',
    accent: '#fde68a',
    category: 'Full-Stack RPG • MERN + TS',
    summary:
      'A full-stack gamified RPG task manager that turns daily todos into missions—featuring XP leveling, gold rewards, an in-app item shop, layered pixel-art avatar customization, streaks, achievements, and procedural 8-bit audio.',
    metrics: ['XP, Gold & Item Shop', 'Pixel-Art Avatar Layers', 'Procedural 8-Bit Audio'],
    stack: [
      'React 19',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Framer Motion',
      'Lucide React',
      'Web Audio API',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Mongoose',
      'JWT',
      'bcryptjs'
    ],
    highlights: [
      'Turns daily todos into RPG quests with XP leveling, gold rewards, streaks, achievements, and an item shop.',
      'Features layered pixel-art avatar customization and procedural 8-bit sound effects synthesized via Web Audio API.',
      'Backed by a TypeScript + Express + MongoDB/Mongoose REST API secured with JWT and bcryptjs.'
    ],
    demoUrl: 'https://questify-blond.vercel.app/',
    repoUrl: 'https://github.com/shubham09-patel/questify'
  },
  {
    id: 'project-mcq-generator',
    fileName: '06_MCQ_Generator.ai',
    section: 'AI & NLP',
    shortLabel: 'MCQ Gen',
    title: 'MCQ Generator',
    subtitle: 'PDF-to-Quiz NLP Web Application',
    year: '2025',
    color: '#8b5cf6',
    accent: '#c4b5fd',
    category: 'AI & NLP • Python',
    summary:
      'An AI-powered web application that extracts text from uploaded PDF documents, automatically generates multiple-choice questions, evaluates answers with score calculation, and exports MCQs as a text file.',
    metrics: ['PDF Text Extraction', 'Auto Quiz & Scoring', 'TXT Quiz Export'],
    stack: ['Python', 'Streamlit', 'SpaCy', 'PyMuPDF', 'NLP'],
    highlights: [
      'Parses uploaded PDF documents cleanly using PyMuPDF and extracts key concepts via SpaCy NLP pipelines.',
      'Automatically generates interactive multiple-choice questions and calculates live quiz scores.',
      'Supports one-click export of generated question sets as downloadable text files.'
    ],
    demoUrl: 'https://mcq-generator-nlp.streamlit.app',
    repoUrl: 'https://github.com/shubham09-patel/MCQ-Generator'
  },
  {
    id: 'project-ai-recruiter',
    fileName: '07_AI_Recruiter.voice',
    section: 'AI & NLP',
    shortLabel: 'AI Voice',
    title: 'AI Recruiter Voice Agent',
    subtitle: 'Real-Time Voice AI Recruitment Platform',
    year: '2025 – 2026',
    color: '#ec4899',
    accent: '#f9a8d4',
    category: 'AI Voice SaaS • Next.js 15',
    summary:
      'A full-stack recruitment platform that automates candidate interviews using real-time voice AI agents, generating tailored questions, transcribing conversations, and delivering instant multi-dimensional scoring and hiring feedback.',
    metrics: ['Real-Time Voice Agent', 'Live Transcription + Scoring', 'Supabase + VAPI AI'],
    stack: [
      'Next.js 15',
      'React 18',
      'TypeScript',
      'Tailwind CSS',
      'Framer Motion',
      'Radix UI',
      'Lucide React',
      'Supabase (PostgreSQL, Auth, Storage)',
      'VAPI AI',
      'OpenAI/DeepSeek',
      'OpenRouter',
      'Deepgram',
      'PlayHT'
    ],
    highlights: [
      'Conducts automated real-time candidate interviews powered by VAPI AI, Deepgram transcription, and PlayHT voice synthesis.',
      'Generates tailored interview questions and instant multi-dimensional hiring evaluations via OpenAI/DeepSeek & OpenRouter.',
      'Built on Next.js 15, Radix UI, Framer Motion, and Supabase (PostgreSQL, Auth, Storage).'
    ],
    demoUrl: 'https://ai-recruiter-voice.vercel.app',
    repoUrl: 'https://github.com/shubham09-patel/-AI-Recruitment-Agent'
  }
];

export const SKILLS = [
  {
    id: 'skill-frontend',
    fileName: 'Frontend.skill',
    shortLabel: 'FRONTEND',
    title: 'Frontend',
    color: '#8b5cf6',
    level: 95,
    badge: 'React • Next.js • TS',
    items: [
      { name: 'JavaScript (ES6+), TypeScript, HTML5, CSS3', score: 95 },
      { name: 'React.js (18/19) & Next.js 15 (App Router, SSR, SSG, Server Actions)', score: 94 },
      { name: 'Tailwind CSS, Framer Motion, Zustand, Radix UI, Vite', score: 93 }
    ]
  },
  {
    id: 'skill-backend',
    fileName: 'Backend.skill',
    shortLabel: 'BACKEND',
    title: 'Backend',
    color: '#22c55e',
    level: 92,
    badge: 'Node • Express • AI',
    items: [
      { name: 'Node.js, Express.js, RESTful APIs, WebSockets (Socket.io)', score: 93 },
      { name: 'JWT, RBAC, OAuth 2.0 / OIDC, Zod, RateLimiting, bcryptjs', score: 90 },
      { name: 'Python, Streamlit, SpaCy NLP, VAPI AI, OpenAI/Gemini APIs', score: 90 }
    ]
  },
  {
    id: 'skill-devops',
    fileName: 'DevOps.skill',
    shortLabel: 'DEVOPS',
    title: 'DevOps & Cloud',
    color: '#06b6d4',
    level: 89,
    badge: 'Docker • AWS • Nginx',
    items: [
      { name: 'Docker & CI/CD (GitHub Actions)', score: 90 },
      { name: 'AWS (EC2, Security Groups, ALB, CloudFront, S3)', score: 88 },
      { name: 'Nginx Reverse Proxy, PM2, OpenTelemetry, Vercel, Render', score: 89 }
    ]
  },
  {
    id: 'skill-databases',
    fileName: 'Databases.skill',
    shortLabel: 'DATABASES',
    title: 'Databases & ORMs',
    color: '#3b82f6',
    level: 91,
    badge: 'Postgres • Mongo • Prisma',
    items: [
      { name: 'PostgreSQL, MongoDB (Mongoose), MySQL', score: 91 },
      { name: 'Prisma ORM & Supabase (Auth, Postgres, Storage)', score: 92 },
      { name: 'Redis (fundamentals) & SwiftData Local Persistence', score: 87 }
    ]
  },
  {
    id: 'skill-mobile',
    fileName: 'Mobile_macOS.skill',
    shortLabel: 'MOBILE / MAC',
    title: 'Mobile & macOS',
    color: '#ec4899',
    level: 90,
    badge: 'SwiftUI • AppKit • iOS',
    items: [
      { name: 'Swift, SwiftUI & macOS AppKit / MenuBarExtra / UIElement', score: 91 },
      { name: 'SwiftData, Combine, AVFoundation, UserNotifications', score: 88 },
      { name: 'MapKit, CoreLocation, ActivityKit & React Native', score: 86 }
    ]
  },
  {
    id: 'skill-cs',
    fileName: 'CS_Basics.skill',
    shortLabel: 'CS BASICS',
    title: 'CS Basics',
    color: '#f97316',
    level: 93,
    badge: '500+ DSA • Core CS',
    items: [
      { name: 'Data Structures & Algorithms (500+ Problems Solved)', score: 94 },
      { name: 'OOP, Operating Systems, DBMS', score: 91 },
      { name: 'Computer Networks (TCP/IP, DNS, HTTP/HTTPS) & Git/Postman', score: 90 }
    ]
  }
];

export const RESUME = {
  fileName: 'Shubham_Patel_Resume.pdf',
  headline: 'Software Engineer • Full-Stack, AI, macOS & DevOps',
  summary:
    'B.Tech (Information Technology) graduate, 2026, with hands-on experience building full-stack web applications, AI-integrated products, native SwiftUI macOS apps, and managing cloud infrastructure. Proficient in React.js, Next.js, Node.js, TypeScript, PostgreSQL, Python, and Swift alongside DevOps tools including Docker, AWS (EC2, ALB, S3), Nginx, and CI/CD automation. Strong foundation in DSA (500+ problems solved).',
  skillGroups: [
    { label: 'Languages', value: 'JavaScript (ES6+), TypeScript, Swift, Python, HTML5, CSS3' },
    {
      label: 'Frontend',
      value: 'React.js (18/19), Next.js 15 (App Router, SSR, SSG, ISR), Tailwind CSS, Framer Motion, Zustand, Radix UI, Vite'
    },
    {
      label: 'Backend & AI',
      value: 'Node.js, Express.js, Python, Streamlit, SpaCy, VAPI AI, OpenAI/DeepSeek, Google Gemini API, JWT, RBAC, WebSockets'
    },
    { label: 'Databases & ORMs', value: 'PostgreSQL, MongoDB (Mongoose), MySQL, Prisma ORM, Supabase, SwiftData' },
    {
      label: 'DevOps & Cloud',
      value: 'Docker, AWS (EC2, Security Groups, ALB, CloudFront), Nginx, PM2, OpenTelemetry, Vercel, Render'
    },
    {
      label: 'macOS & Mobile',
      value: 'SwiftUI, AppKit, Combine, AVFoundation, MenuBarExtra, UserNotifications, MapKit, ActivityKit, React Native'
    },
    { label: 'Tools', value: 'Git, GitHub, Postman, VS Code, Xcode' },
    { label: 'Core CS', value: 'DSA (500+ solved), OOP, Operating Systems, DBMS, Computer Networks (TCP/IP, DNS, HTTP/HTTPS)' }
  ],
  openSource: [
    {
      project: 'markdown-reader',
      description:
        'Resolved frontend layout responsiveness bugs, improving hero section spacing, dynamic button positioning, and grid adaptation across multiple viewport sizes.'
    },
    {
      project: 'preCICE (Engineering Simulation Ecosystem)',
      description:
        'Contributed to an open-source scientific computing project through the upstream GitHub pull-request workflow, collaborating with an international developer community.'
    }
  ],
  education: [
    {
      degree: 'Bachelor of Technology in Information Technology',
      school: 'G. L. Bajaj Institute of Technology and Management, Greater Noida, U.P.',
      year: '2022 – 2026'
    },
    {
      degree: 'Intermediate (Class XII)',
      school: 'S. R. H. R. Senior Secondary School, Bilaspur, G.B. Nagar',
      year: '2019 – 2020'
    }
  ],
  achievements: [
    "FinxThon'24 Hackathon: Secured 6th place overall among 200+ developer teams, building tech solutions under strict timeline constraints.",
    'Solved 500+ DSA problems across multiple platforms (LeetCode and others).'
  ]
};

export const CONTACT = {
  fileName: 'Contact_Mailbox.txt',
  email: 'shubh200313@gmail.com',
  phone: '+91 9220662245',
  location: 'Noida, U.P., India',
  availability: 'Seeking Software Engineer, Full-Stack, AI, or DevOps roles',
  socials: [
    { label: 'GitHub', handle: '@shubham09-patel', url: 'https://github.com/shubham09-patel' },
    { label: 'LinkedIn', handle: 'shubham-patel-682621249', url: 'https://www.linkedin.com/in/shubham-patel-682621249/' },
    { label: 'LeetCode', handle: '500+ DSA Solved', url: 'https://leetcode.com' }
  ]
};
