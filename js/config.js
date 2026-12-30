/**
 * MOHAMMED SWARA — PORTFOLIO MASTER CONTENT & 3D CONFIG
 * =====================================================
 * Every text, photo card toggle, profile photo, contact number, language bar,
 * project, job role, and social link lives here and is editable in `admin.html`.
 */

window.PORTFOLIO_CONFIG = {
  profile: {
    name: "Mohammed Swara",
    availability: "Erbil, Iraq — Available Worldwide & US Relocation",
    // Wrap any word/phrase in *asterisks* to style it in italic editorial serif
    roleHeadline: "Engineer, *visual storyteller* & systems thinker.",
    bio: "Electronic & Software Engineering graduate building AI content products, producing broadcast & 3D motion at Yariga, and designing resilient product workflows.",
    primaryCtaText: "Selected Work ↓",
    secondaryCtaText: "Get in touch",
    cvButtonText: "Download CV",
    // Toggle the Hero Portrait Card ON or OFF anytime in admin.html
    showPortrait: false,
    portraitUrl: "",
    portraitFit: "cover",
    portraitCaptionTopLeft: "Portrait",
    portraitCaptionTopRight: "Erbil, IQ",
    portraitMonogram: "M.S.",
    portraitCaptionBottomLeft: "BEng Electronic & Software",
    portraitCaptionBottomRight: "2026",
    cvUrl: "",
    heroHighlights: [
      {
        kicker: "01 // Engineering",
        text: "BEng Electronic & Software · Python, JS & Linux"
      },
      {
        kicker: "02 // AI & Motion",
        text: "Creator of Trendly · Broadcast & AI 3D Video at Yariga"
      },
      {
        kicker: "03 // Operations",
        text: "Workflow SOPs, Product QA & Cross-Team Liaison"
      }
    ]
  },

  about: {
    sectionLabel: "01 — About Me",
    lead: "Most engineers work strictly in code, and most editors work strictly in frames. My career has been built where *both disciplines* meet.",
    story:
      "With a BEng in Electronic and Software Engineering from Koya University, I bring an engineer’s discipline to creative media—and a storyteller’s clarity to technical systems. Whether I am producing news, infographic explainers, and AI-driven 3D motion shots at Yariga, building AI products like Trendly and automated Python news pipelines, or documenting Standard Operating Procedures and QA workflows for product teams like Lezzoo, I focus on making complex things clear, reliable, and visually memorable.",
    capabilities: [
      {
        id: "cap-1",
        number: "01",
        title: "Engineering & Automation",
        description:
          "Building AI-powered apps, automated Python pipelines, clean JavaScript & React interfaces, SQL databases, and diagnosing Linux, server, and network environments.",
        tools: "Python · JavaScript · React.js · Java · SQL / MySQL · HTML & CSS · Linux · Networking"
      },
      {
        id: "cap-2",
        number: "02",
        title: "Video, Design & AI Motion",
        description:
          "Crafting broadcast stories, infographic explainers, prompt-based 3D motion shots, sound design, color grading, and physical packaging systems.",
        tools: "Premiere Pro · After Effects · DaVinci Resolve · Photoshop · Illustrator · InDesign · AI 3D Motion"
      },
      {
        id: "cap-3",
        number: "03",
        title: "Product & Quality Operations",
        description:
          "Translating intricate operational issues into clear SOPs, annotated visual guides, cross-team bug-fix protocols, and responsive user advocacy.",
        tools: "Workflow SOPs · QA & Remediation · Cross-Team Liaison · UI/UX Design · Visual Documentation"
      }
    ]
  },

  worksSection: {
    sectionLabel: "02 — Selected Work",
    heading: "Projects across *motion*, code & operations."
  },

  works: [
    {
      id: "trendly",
      number: "01",
      title: "Trendly",
      category: "Flagship AI Content & Story App",
      year: "2026",
      featured: true,
      image: "",
      video: "",
      visualType: "storyEngine",
      cardDescription:
        "All-in-one AI content studio that discovers viral trends tailored to your niche and brand, creates and edits videos and photos, builds linked story characters, scenes, scripts, and videos from scratch, and publishes everything automatically.",
      summary:
        "All-in-one AI content platform that discovers niche- and brand-specific viral trends, creates and edits photos and videos, builds linked story characters and multi-scene narratives from scratch, and publishes directly.",
      details: [
        "Surfaces real-time trending and viral content tailored to your specific niche and brand identity to save hours of manual research.",
        "Generates and edits complete videos, photos, and copy—and handles end-to-end social posting inside a single workflow.",
        "Creates consistent, linked story characters, scenes, scripts, imagery, and full narrative videos from scratch with visual continuity."
      ],
      tags: ["Viral Niche Discovery", "AI Video & Photo Editor", "Linked Story Characters & Scenes", "Auto-Posting"],
      link: "",
      linkLabel: "View Project ↗"
    },
    {
      id: "yariga-motion",
      number: "02",
      title: "Broadcast & AI Motion Production",
      category: "Video & AI Motion",
      year: "2026",
      featured: false,
      image: "",
      video: "",
      visualType: "waveforms",
      cardDescription:
        "News packages, infographic explainers, reels, and prompt-driven 3D motion sequences produced at Yariga.",
      summary:
        "Producing and editing daily news packages, data-driven infographic explainers, features, and short-form reels combining Premiere Pro, After Effects, and prompt-based 3D camera motion.",
      details: [
        "Edits broadcast news, infographic explainers, informational features, vlogs, and vertical reels.",
        "Integrates AI-generated 3D model camera shots with After Effects motion graphics and VFX.",
        "Handles full post-production including sound design, Foley/SFX, and broadcast color grading."
      ],
      tags: ["Premiere Pro", "After Effects", "AI 3D Motion", "Color & Sound"],
      link: "",
      linkLabel: "Watch Reel ↗"
    },
    {
      id: "ai-news-bot",
      number: "03",
      title: "ai-news-bot",
      category: "Python Engineering",
      year: "2026",
      featured: false,
      image: "",
      video: "",
      visualType: "nodes",
      cardDescription:
        "Automated Python intelligence pipeline monitoring, deduplicating, and formatting frontier AI news updates.",
      summary:
        "Autonomous Python service engineered to track, filter, and format emerging artificial intelligence news and research updates into structured publishing feeds.",
      details: [
        "Built modular ingestion, deduplication, and formatting pipelines in Python (28 commits in Dec 2026).",
        "Eliminates manual monitoring bottlenecks by turning raw multi-source feeds into clean editorial payloads.",
        "Designed for reliable unattended execution on Linux environments."
      ],
      tags: ["Python", "Automation", "Data Parsing", "Linux"],
      link: "https://github.com/Mohammed-Swara",
      linkLabel: "View on GitHub ↗"
    },
    {
      id: "colored-concepts",
      number: "04",
      title: "Packaging & Brand Visual System",
      category: "Packaging & Brand Direction",
      year: "2025",
      featured: false,
      image: "",
      video: "",
      visualType: "geometry",
      cardDescription:
        "Physical product cards, food item bags, print collateral, photography, and video direction for Colored Concepts.",
      summary:
        "End-to-end visual direction uniting physical product packaging—food item bags and product cards—with studio photography, videography, and social campaigns.",
      details: [
        "Designed print-ready product packaging, dielines, cards, and retail bags in Illustrator and InDesign.",
        "Directed cohesive social media campaigns spanning concept ideation, photography, video, and layout design.",
        "Maintained strict color and brand consistency across physical and digital touchpoints."
      ],
      tags: ["Illustrator", "InDesign", "Packaging", "Photography & Video"],
      link: "",
      linkLabel: "View Project ↗"
    },
    {
      id: "lezzoo-ops",
      number: "05",
      title: "Operational SOPs & QA Workflows",
      category: "Product & Quality Ops",
      year: "2025",
      featured: false,
      image: "",
      video: "",
      visualType: "flow",
      cardDescription:
        "Workflow documentation, UX advocacy, and upgraded bug-remediation protocols connecting operations and engineering at Lezzoo.",
      summary:
        "Structured workflow documentation and cross-team bug-remediation protocols connecting frontline operations with software engineering to reduce user downtime.",
      details: [
        "Served as User Experience Advocate, diagnosing live issues and driving fast service remediation.",
        "Authored clear Standard Operating Procedures (SOPs) and resolution logs in the management system.",
        "Upgraded bug-fix and release communication protocols between operations and product development."
      ],
      tags: ["Product Ops", "Workflow SOPs", "QA Liaison", "UX Advocacy"],
      link: "",
      linkLabel: "View Case ↗"
    },
    {
      id: "football-news-bot",
      number: "06",
      title: "football-news-bot",
      category: "Python Automation",
      year: "2026",
      featured: false,
      image: "",
      video: "",
      visualType: "pulse",
      cardDescription:
        "Real-time Python sports feed ingestion and automated editorial formatting engine across 27 iterative commits.",
      summary:
        "High-frequency Python automation pipeline monitoring live football news feeds and packaging rapid, formatted updates for media publishing.",
      details: [
        "Developed across 27 iterative commits in Python with low-latency feed polling and filtering.",
        "Combines newsroom editorial instincts with clean deterministic scripting.",
        "Structured for resilient error handling and continuous operation."
      ],
      tags: ["Python", "Feed Polling", "Media Automation"],
      link: "https://github.com/Mohammed-Swara",
      linkLabel: "View on GitHub ↗"
    },
    {
      id: "pare-web",
      number: "07",
      title: "pare",
      category: "Frontend Web",
      year: "2026",
      featured: false,
      image: "",
      video: "",
      visualType: "minimalGrid",
      cardDescription:
        "Open-source modular JavaScript web application built with clean DOM architecture and responsive CSS precision.",
      summary:
        "Lightweight, modular JavaScript web application focused on clean client-side state, responsive layout precision, and zero-bloat frontend craftsmanship.",
      details: [
        "Built with modern vanilla JavaScript, semantic HTML5, and fluid CSS layout architecture.",
        "Open-source repository on GitHub (@Mohammed-Swara/pare).",
        "Emphasizes fast load performance and clean UI interaction."
      ],
      tags: ["JavaScript", "HTML5", "CSS3", "Frontend UI"],
      link: "https://github.com/Mohammed-Swara/pare",
      linkLabel: "View on GitHub ↗"
    }
  ],

  experienceSection: {
    sectionLabel: "03 — Experience",
    heading: "Career *trajectory* & global fluency."
  },

  experience: [
    {
      id: "exp-1",
      period: "Jan 2026 — Present",
      role: "Video Editor",
      company: "Yariga",
      description:
        "Producing news, infographic, vlog, feature, and broadcast videos alongside short-form reels, motion graphics, VFX, sound design, and color grading in Premiere Pro, After Effects, and Photoshop."
    },
    {
      id: "exp-2",
      period: "Oct 2025 — Dec 2025",
      role: "Graphic Designer",
      company: "Etsy.com",
      description:
        "Designed custom print layouts and brand assets shaped by customer feedback and structured iterative refinement."
    },
    {
      id: "exp-3",
      period: "Jul 2025 — Oct 2025",
      role: "Social Media Manager & Product Graphic Designer",
      company: "Colored Concepts",
      description:
        "Led end-to-end social media ideation, photography, videography, and physical packaging collateral including product cards and food bags."
    },
    {
      id: "exp-4",
      period: "Jan 2025 — Apr 2025",
      role: "Associate Product Manager",
      company: "Lezzoo",
      description:
        "Acted as User Experience Advocate reducing downtime through live remediation, documented operational workflows, and improved bug-fix protocols between operations and engineering."
    },
    {
      id: "exp-5",
      period: "Oct 2024 — Jan 2025",
      role: "IT Support Technician",
      company: "Koya University",
      description:
        "Delivered on-site technical diagnostics and systems support across university infrastructure to maintain high uptime."
    },
    {
      id: "exp-6",
      period: "Aug 2024 — Sep 2024",
      role: "Software Engineer Intern",
      company: "Korek Telecom",
      description:
        "Rotated across telecom engineering and infrastructure teams working with Linux servers, software workflows, and big data operations."
    },
    {
      id: "exp-7",
      period: "Nov 2022 — Aug 2024",
      role: "Co-Founder & Content Lead",
      company: "Soft Space",
      description:
        "Co-founded a student collective organizing campus events at Koya University; directed visual media, communications, and team coordination."
    }
  ],

  foundations: {
    languagesTitle: "Spoken Languages",
    languages: [
      {
        name: "Kurdish",
        badge: "NATIVE",
        level: "Native Speaker",
        percent: 100
      },
      {
        name: "English",
        badge: "C1",
        level: "Advanced Professional",
        percent: 92
      },
      {
        name: "Arabic",
        badge: "B2",
        level: "Upper Intermediate",
        percent: 76
      },
      {
        name: "Persian",
        badge: "A2",
        level: "Elementary",
        percent: 42
      }
    ],
    educationTitle: "Education",
    education: [
      {
        degree: "BEng in Electronic & Software Engineering",
        school: "Koya University · 2021 — 2025"
      }
    ],
    certificationsTitle: "Certifications & Civic Leadership",
    certifications: [
      { name: "Falcon Hackathon", issuer: "Lablab AI", tag: "AI" },
      { name: "Huawei ICT Competition Certified", issuer: "2023–2024", tag: "ICT" },
      { name: "Journalism, Videography & Photography", issuer: "Lenus Organization", tag: "MEDIA" },
      { name: "TOT International Certified", issuer: "PPO & Qatar/Kurdistan Debate", tag: "LEADERSHIP" },
      { name: "OIC Step Up & Certified Environmentalist", issuer: "UKH + Iraq Government", tag: "CIVIC" }
    ]
  },

  contact: {
    sectionLabel: "04 — Contact",
    heading: "Let’s build *next-level* software, motion, or operations.",
    email: "mohammed.r.swara@gmail.com",
    phone: "+964 776 097 86 83",
    whatsapp: "+964 776 097 86 83",
    location: "Erbil, Kurdistan — Iraq",
    socials: [
      { label: "LinkedIn", url: "https://iq.linkedin.com/in/mohammed-swara-3a4673182" },
      { label: "GitHub", url: "https://github.com/Mohammed-Swara" }
    ],
    footerLeft: "© 2026 Mohammed Swara",
    footerRight: "Erbil, Iraq · Open to Global & US Relocation"
  },

  /**
   * CODE-ONLY 3D BACKGROUND SETTINGS (Not shown in Admin content editor)
   */
  background3D: {
    enabled: true,
    customModelUrl: null,
    customModelScale: 2.1,
    dracoDecoderPath: "https://www.gstatic.com/draco/versioned/decoders/1.5.6/"
  }
};
