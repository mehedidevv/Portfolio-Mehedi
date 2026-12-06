// All personal / CV data lives here. Update this file to change the whole site.
// Copied verbatim from the Flutter project (app_data.dart and the feature controllers).

export type LinkType = "playStore" | "appStore" | "github";
export interface ProjectLink {
  type: LinkType;
  url: string;
}
export interface Project {
  title: string;
  image: string;
  /** Card glow colour on the projects ribbon. */
  accent: string;
  /** One-line summary drawn on the ribbon card. */
  tagline: string;
  description: string;
  tags: string[];
  links: ProjectLink[];
}

// Public address of the site. On Vercel it is filled in automatically from the production domain
// (a custom domain once one is added); set NEXT_PUBLIC_SITE_URL to override it.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");

export const profile = {
  name: "Mehedi Hasan",
  role: "Software Developer",
  tagline:
    "I design, develop, and maintain scalable software solutions, combining software engineering, system administration, and modern technologies to build reliable, efficient, and innovative digital experiences.",
  summary:
    "Secure a responsible career opportunity to fully utilize my training and skills, to solve real-life problems in my field of work with sharp precision while making a significant contribution to the company's success.",
  email: "mehedihasancse1181@gmail.com",
  phone: "+8801742711184",
  location: "Mohakhali, Dhaka",
  image: "/images/profile-transparent.png",
  heroLine:
    "Software developer crafting production Flutter apps, reliable backends and Linux infrastructure.",
  github: "https://github.com/mehedidevv",
  githubLabel: "github.com/mehedidevv",
  linkedin: "https://www.linkedin.com/in/mehedi-hasan-5a0b2a224/",
  whatsapp: "https://wa.me/8801742711184",
  resumeUrl:
    "https://drive.google.com/file/d/15fHLQRZ1fUeICs_9paev2oKw9Bdze0hu/view?usp=sharing",
  // Web3Forms access keys are public by design (they are always visible in the browser).
  web3FormsAccessKey: "67893dcb-90bc-4f21-92c3-1eb1aaacc2c8",
};

export const navItems = [
  { label: "Expertise", id: "skills" },
  { label: "Experience", id: "experience" },
  { label: "Education", id: "education" },
  { label: "Work", id: "projects" },
  { label: "Blog", id: "blog" },
  { label: "FAQ", id: "faq" },
];

/** Shown beside the portrait in the hero. */
export const heroChips = ["Flutter", "Kotlin", "Spring Boot", "Linux"];

/** The two scrolling rows under the hero. */
export const techBand = [
  "Flutter",
  "Docker",
  "Dart",
  "CI/CD",
  "Kotlin",
  "Linux",
  "Java",
  "GitHub Actions",
  "GetX",
  "Docker Compose",
  "BLoC",
  "Bash",
  "Clean Architecture",
  "Nginx",
  "Firebase",
  "RHCSA",
  "Socket.io",
  "Shell Scripting",
  "Spring Boot",
  "PostgreSQL",
  "MySQL",
  "REST API",
  "Git",
];

export const stats = [
  { value: "3+", label: "Year of\nExperience" },
  { value: "20+", label: "Total\nProjects" },
  { value: "8+", label: "Live\nProjects" },
  { value: "3.96", label: "CGPA out\nof 4.00" },
];

export const skillCategories = [
  {
    title: "Mobile Development",
    description:
      "Cross-platform Flutter and native Android apps with smooth UI, clean state management and store-ready releases.",
    skills: [
      "Flutter Framework & Dart",
      "Kotlin (Native Android)",
      "Java (Native Android)",
      "Xcode & iOS",
      "Clean Architecture",
      "GetX Architecture Pattern",
      "BLock",
      "MVVM & MVC Patterns",
    ],
  },
  {
    title: "Backend & Databases (Learning & Building)",
    description:
      "REST APIs and real-time services with Spring Boot, SQL databases and Firebase, wired cleanly into the apps.",
    skills: [
      "Java Spring Boot",
      "SQL Database (MySQL & PostgreSQL)",
      "REST API Integration",
      "Socket.io (Realtime)",
      "Firebase Services",
      "Hive & SQLite (Local DB)",
      "Postman",
    ],
  },
  {
    title: "Systems & Computer Science",
    description:
      "Strong fundamentals from competitive programming: data structures, algorithms, OOP and SOLID design.",
    skills: [
      "C++",
      "Competitive Programming",
      "Data Structures & Algorithms",
      "SOLID Principles & OOP",
      "Git & GitHub",
      "Figma UI Design",
    ],
  },
  {
    title: "Linux System Administration",
    description:
      "RHCSA-level Linux: users, services, storage, networking and security, plus Docker and CI/CD pipelines.",
    skills: [
      "RHCSA",
      "Linux Administration",
      "User & Group Management",
      "Systemd & Services",
      "LVM & Storage",
      "Network Configuration",
      "Firewall & SELinux",
      "SSH & Shell Scripting",
      "Docker",
      "CI/CD Pipelines",
      "Log Monitoring",
    ],
  },
];

export const experience = [
  {
    company: "Betopia Group",
    role: "Software Engineer (Flutter)",
    duration: "Jan 2025 - Present",
    points: [
      "Developed high-performance Flutter applications for clients, contributing to efficient UI design, network calling, and optimizing UI animations.",
      "Implemented Clean Architecture principles, structuring apps using SOLID principles to ensure scalability and maintainability.",
      "Integrated RESTful APIs for efficient network communication.",
      "Employed GetX for state management, ensuring a clear separation of business logic and UI components.",
      "Collaborated closely with cross-functional teams, including designers, backend developers, and project managers, to deliver high-quality features on time.",
    ],
  },
];

export const education = {
  institute: "Gono Bishwabidyalay",
  degree: "B.Sc. in Computer Science & Engineering",
  duration: "Completed September 2024",
  points: [
    "CGPA: 3.96 out of 4.00",
    "Received Academic Excellency Award from VC for securing an exceptional result.",
    "Served as Mobile App Development Mentor at Gono Bishwabidyalay Computer Club.",
  ],
};

export const projects: Project[] = [
  {
    title: "LIKIDY",
    accent: "#f0a24c",
    tagline: "Negotiate, chat and trade on Algeria’s offer-first marketplace.",
    image: "/images/likidy.webp",
    description:
      "Likidy is Algeria’s negotiation-first marketplace, designed to make buying, selling, and offering services easier and more efficient. Users can negotiate prices through structured offers, track negotiation history, chat in real time, and receive instant notifications. With location-based listings, user reviews, social features, and a dedicated free-items category, Likidy creates a trusted, convenient, and community-driven marketplace.",
    tags: ["Flutter", "GetX", "Firebase", "Socket.io", "Clean Architecture"],
    links: [
      {
        type: "playStore",
        url: "https://play.google.com/store/apps/details?id=com.likidibuysell.app&hl=en",
      },
      {
        type: "appStore",
        url: "https://apps.apple.com/us/app/likidy-app/id6790383881",
      },
    ],
  },
  {
    title: "Prime Pilates",
    accent: "#e88aa8",
    tagline: "Browse classes, meet instructors and book sessions in a tap.",
    image: "/images/prime-pilates.webp",
    description:
      "Prime Pilates is a modern, user-friendly mobile application designed to simplify the Pilates and wellness experience.The app allows users to explore available classes, view detailed session information, check instructor profiles, and book classes effortlessly. Featuring an elegant interface, personalized schedules, and a seamless booking experience, Prime Pilates helps users stay organized, motivated, and consistent throughout their fitness journey.",
    tags: [
      "Flutter",
      "GetX",
      "Firebase",
      "Socket.io",
      "Clean Architecture",
      "Solid Principles",
      "OOP",
    ],
    links: [
      {
        type: "playStore",
        url: "https://play.google.com/store/apps/details?id=com.prime.pilates.app&hl=en",
      },
      {
        type: "appStore",
        url: "https://apps.apple.com/lv/app/prime-pilates/id6741531586",
      },
    ],
  },
  {
    title: "Towqi – Vet & Animal Care",
    accent: "#3ecfb2",
    tagline: "Find the nearest vet, clinic or home visit across Saudi Arabia.",
    image: "/images/towqi-vet.webp",
    description:
      "A digital veterinary and animal care platform in Saudi Arabia that helps animal owners and breeders find and access veterinary services nearby. Search for the nearest veterinarian, clinic, animal hospital, or request home veterinary visits.",
    tags: [
      "Flutter",
      "GetX",
      "Firebase",
      "Socket.io",
      "Clean Architecture",
      "Solid Principles",
      "Google Maps",
    ],
    links: [
      {
        type: "playStore",
        url: "https://play.google.com/store/apps/details?id=com.app.tuqi",
      },
      {
        type: "appStore",
        url: "https://apps.apple.com/us/app/towqi-vet-animal-care/id6751596650",
      },
    ],
  },
  {
    title: "Sougk",
    accent: "#ff6b5a",
    tagline: "Buy and sell electronics, cars and property across Sudan.",
    image: "/images/sougk.webp",
    description:
      "A buying and selling app designed to provide users with a fast and easy experience for listing products and services. Connects sellers and buyers across Sudan with direct communication to buy and sell products such as electronics, cars, and real estate.",
    tags: [
      "Flutter",
      "GetX",
      "Firebase",
      "Socket.io",
      "Clean Architecture",
      "Solid Principles",
    ],
    links: [
      {
        type: "playStore",
        url: "https://play.google.com/store/apps/details?id=com.sougk.sd",
      },
    ],
  },
  {
    title: "Run BD",
    accent: "#8b7cff",
    tagline: "Buy, sell and rent cars and bikes, plus every vehicle service.",
    image: "/images/run-bd.webp",
    description:
      "RunBD is an all-in-one vehicle marketplace and service platform designed to simplify buying and selling cars and motorcycles. The app also offers vehicle rentals, file processing, document services, workshops, accessories, vehicle exchanges, and other automotive solutions through a seamless, user-friendly experience.",
    tags: [
      "Flutter",
      "GetX",
      "Firebase",
      "Socket.io",
      "Clean Architecture",
      "Solid Principles",
    ],
    links: [
      {
        type: "playStore",
        url: "https://play.google.com/store/apps/details?id=org.globalrunbd.app&referrer=utm_source%3Dapkpure.com",
      },
    ],
  },
  {
    title: "Chat Application",
    accent: "#b6e35a",
    tagline: "Real-time one-to-one messaging on Kotlin and Firebase.",
    image: "/images/chat-app.webp",
    description:
      "A real-time chat application built with Kotlin & Firebase for authentication and database-backed messaging.",
    tags: ["Kotlin", "Firebase", "Realtime DB"],
    links: [
      { type: "github", url: "https://github.com/mehedidevv/Chat-Application" },
    ],
  },
];

export const faqs = [
  {
    question: "What core technologies and services do you specialize in?",
    answer:
      "I specialize in cross-platform mobile development using Flutter & Dart, native Android with Kotlin & Java, Clean Architecture, and GetX/BLoC patterns. I also work with Java Spring Boot backends, Firebase, Socket.io, and REST APIs.",
  },
  {
    question:
      "How do you approach Clean Architecture and code maintainability?",
    answer:
      "I structure applications using feature-first MVC/Clean Architecture principles. Business logic, data sources, models, and UI components are strictly separated following SOLID principles, ensuring high scalability and effortless maintenance.",
  },
  {
    question:
      "Can you manage end-to-end delivery from wireframe to Store publication?",
    answer:
      "Yes! I handle the full product lifecycle: translating Figma designs into responsive UIs, integrating APIs & databases, optimizing performance, and publishing production builds to Google Play Store & Apple App Store.",
  },
  {
    question:
      "How do you collaborate with international teams across different timezones?",
    answer:
      "I am experienced working with distributed global teams using Git/GitHub version control, Agile sprint workflows, Postman API specs, and asynchronous communication tools like Slack, Jira, and WhatsApp.",
  },
  {
    question: "What are your engagement models (full-time, contract, or MVP)?",
    answer:
      "I am open to full-time engineering opportunities, long-term contract roles, or building MVPs from scratch for startups and businesses.",
  },
  {
    question:
      "How quickly can we start, and how can I discuss my project requirements?",
    answer:
      "We can start right away! Feel free to send an email or click the WhatsApp button below to discuss your project requirements in real time.",
  },
];
