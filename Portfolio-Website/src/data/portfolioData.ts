export interface ExperienceItem {
  company: string;
  role: string;
  duration: string;
  shortYear: string;
  description: string;
  highlights: string[];
  links?: { label: string; url: string }[];
}

export interface ProjectItem {
  id: string;
  number: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  features: string[];
  techStack: string[];
  liveUrl?: string;
  accent: string;
  visualTag: string;
  image: string;
}

export interface SkillCategory {
  title: string;
  skills: string[];
}

export interface CapabilityItem {
  title: string;
  description: string;
}

export const personalInfo = {
  name: "Rahul Ashok Kirad",
  shortName: "RAHUL KIRAD",
  firstName: "RAHUL",
  lastName: "KIRAD",
  title: "Full-Stack Developer & AI Engineer",
  tagline: "Engineering Intelligent Digital Experiences.",
  experience: "3 Years",
  location: "Pune, Maharashtra, India",
  email: "rahulkirad2@gmail.com",
  phone: "+91 9028560335",
  phoneHref: "tel:+919028560335",
  whatsappUrl: "https://wa.me/919028560335",
  linkedinUrl: "https://www.linkedin.com/in/rahul-kirad",
};

export const aboutHighlights = [
  {
    title: "Full-Stack Development",
    description:
      "Designing and developing complete web applications, from responsive user interfaces to scalable backend systems.",
  },
  {
    title: "Artificial Intelligence",
    description:
      "Integrating AI capabilities, LLMs, automated evaluation, and intelligent workflows into real-world applications.",
  },
  {
    title: "Application Architecture",
    description:
      "Developing structured, maintainable, multi-tenant systems with efficient APIs and database architectures.",
  },
  {
    title: "Deployment & Infrastructure",
    description:
      "Configuring Linux servers, Nginx reverse proxies, local AI infrastructure, and optimizing production environments.",
  },
];

export const experiences: ExperienceItem[] = [
  {
    company: "Byline E-Learning Solutions LLP",
    role: "Full Stack Developer",
    duration: "May 2025 – Present",
    shortYear: "NOW",
    description:
      "Developing enterprise EdTech platforms, AI-powered applications, multi-tenant LMS architectures, and local LLM infrastructure.",
    highlights: [
      "Architected a multi-tenant LMS on Moodle with PHP Laravel, MySQL, Moodle Web Services API, RBAC, and Python-based AI services.",
      "Launched an online assessment platform (React.js, Node.js, Express, MySQL) for schools in Saudi Arabia and the US with AI question generation, Rasch Model scoring, and RIT comparative reports.",
      "Built a curriculum-based AI platform deploying 4 open-source LLMs (Qwen, Llama, Mistral, DeepSeek) via Ollama on Linux + Nginx, with RAG using Qdrant and Nomic Embeddings.",
      "Delivered an E-Book Sharing application and a curriculum QR Code Generator for educational videos.",
    ],
    links: [
      { label: "LMS", url: "https://ict.kodeit.digital/" },
      { label: "Scholario", url: "https://app.scholario-ascend.cloud/" },
      { label: "E-Books", url: "https://share.bylinelms.com/" },
      { label: "QR Tool", url: "https://qr.legatolxp.online/" },
    ],
  },
  {
    company: "Passion Infotech Pvt Ltd",
    role: "Full Stack Developer",
    duration: "Apr 2024 – May 2025",
    shortYear: "2024",
    description:
      "Built full-stack web applications using React.js and Node.js with RESTful APIs, automated OpenAI evaluation, and dynamic Excel data handling.",
    highlights: [
      "Delivered the Student E-Tray Management Platform using React.js and Node.js.",
      "Built RESTful APIs in Node.js for CRUD operations and assignment tracking; integrated OpenAI API to evaluate student responses and automate scoring.",
      "Collaborated with the backend team for 7 months (Jun – Dec 2024) on React.js API integration, UI development, and Excel integration.",
    ],
    links: [{ label: "E-Tray Portal", url: "https://etray.passionit.com/" }],
  },
  {
    company: "WebSoft IT Solutions",
    role: "Frontend Developer (120-hr Training)",
    duration: "Mar 2024 – Apr 2024",
    shortYear: "2024",
    description:
      "Completed a 120-hour professional training program focused on frontend development for an Asset Management System.",
    highlights: [
      "Contributed to the frontend of an Asset Management System using HTML5, CSS3, and JavaScript.",
      "Implemented reusable UI components and collaborated with the development team to improve user experience.",
    ],
  },
];

export const education = {
  degree: "Master of Science in Computer Science",
  university: "Savitribai Phule Pune University",
  duration: "2023 – 2025",
  cgpa: "8.91 / 10",
  grade: "A+ Grade",
  specialization: "Specializing in Generative AI & Software Engineering",
};

export const projects: ProjectItem[] = [
  {
    id: "multi-tenant-lms",
    number: "01",
    name: "Multi-Tenant LMS",
    category: "Enterprise Application / EdTech",
    shortDescription:
      "Multi-institution Learning Management System on Moodle, PHP Laravel, MySQL, and Python AI services.",
    description:
      "Architected a multi-tenant Learning Management System using Moodle architecture, PHP Laravel, MySQL, and Python-based AI services. Enables multiple educational institutions to manage students, teachers, courses, enrollments, and academic operations through a centralized, scalable infrastructure.",
    features: [
      "Multi-institution architecture with role-based access control",
      "Student, teacher, course, and enrollment management",
      "Moodle Web Services API & direct MySQL integration",
      "Python-based AI-powered application functionalities",
    ],
    techStack: ["Moodle", "PHP", "Laravel", "MySQL", "Python", "REST APIs"],
    liveUrl: "https://ict.kodeit.digital/",
    accent: "#7C5CFC",
    visualTag: "MULTI-TENANT LMS",
    image: "/images/projects/multi-tenant-lms.webp",
  },
  {
    id: "scholario-assessment",
    number: "02",
    name: "Scholario Assessment",
    category: "AI-Powered Assessment / EdTech",
    shortDescription:
      "Online examination & AI assessment platform for schools in Saudi Arabia and the US with Rasch & RIT scoring.",
    description:
      "Developed an online assessment platform for schools in Saudi Arabia and the United States using React.js, Node.js, Express.js, and MySQL. Powers structured digital examinations, AI-generated curriculum-aligned questions, and psychometric student ability reporting.",
    features: [
      "Structured online assessment creation and digital examinations",
      "Python-based AI question generation & curriculum alignment checks",
      "Rasch Model-based student ability scoring",
      "RIT score comparative performance analytics and reporting",
    ],
    techStack: [
      "React.js",
      "Node.js",
      "Express.js",
      "MySQL",
      "Python",
      "AI Prompting",
    ],
    liveUrl: "https://app.scholario-ascend.cloud/",
    accent: "#00D4FF",
    visualTag: "RASCH + RIT AI ENGINE",
    image: "/images/projects/scholario-assessment.webp",
  },
  {
    id: "curriculum-ai-rag",
    number: "03",
    name: "Curriculum AI & RAG",
    category: "Generative AI / Local LLMs / RAG",
    shortDescription:
      "Local multi-LLM curriculum AI platform using Ollama, Qwen, Llama, Mistral, DeepSeek, Qdrant & Nomic Embeddings.",
    description:
      "Designed and developed an AI-powered curriculum platform using React.js, Node.js, Express.js, Python, and Ollama. Integrates 4 open-source LLMs with Retrieval-Augmented Generation (Qdrant vector DB + Nomic Embeddings) on self-hosted Linux + Nginx AI servers.",
    features: [
      "Deployed 4 open-source LLMs (Qwen, Llama, Mistral, DeepSeek) via Ollama",
      "RAG pipeline with Qdrant vector database & Nomic Embeddings",
      "Document processing, semantic search & context-aware AI responses",
      "Linux & Nginx reverse-proxy AI server infrastructure",
    ],
    techStack: [
      "React.js",
      "Node.js",
      "Python",
      "Ollama",
      "Qdrant",
      "Nomic Embeddings",
      "Linux",
      "Nginx",
    ],
    accent: "#A78BFA",
    visualTag: "OLLAMA · QDRANT · RAG",
    image: "/images/projects/curriculum-ai-rag.webp",
  },
  {
    id: "student-etray",
    number: "04",
    name: "Student E-Tray Portal",
    category: "Full-Stack / AI Automation",
    shortDescription:
      "Full-stack assignment management portal with OpenAI-powered automated student response evaluation.",
    description:
      "Developed a full-stack web application at Passion Infotech to manage student e-tray assignments, track submissions via Node.js REST APIs, integrate Excel workflows, and automate response evaluation and scoring using the OpenAI API.",
    features: [
      "End-to-end student e-tray assignment & workflow management",
      "Node.js RESTful APIs for CRUD and submission tracking",
      "OpenAI API integration for automated response evaluation & scoring",
      "Excel integration and dynamic data handling",
    ],
    techStack: [
      "React.js",
      "Node.js",
      "JavaScript",
      "OpenAI API",
      "Excel Integration",
    ],
    liveUrl: "https://etray.passionit.com/",
    accent: "#38BDF8",
    visualTag: "OPENAI EVALUATION",
    image: "/images/projects/student-etray.webp",
  },
  {
    id: "ebook-sharing",
    number: "05",
    name: "E-Book Sharing App",
    category: "Web Application / EdTech",
    shortDescription:
      "Digital learning resource platform for organizing and sharing educational e-books and curriculum files.",
    description:
      "Delivered a streamlined web application for managing, organizing, and sharing educational e-books and digital learning materials across institutions and learners.",
    features: [
      "Centralized e-book and digital file management",
      "Fast curriculum resource distribution and sharing",
      "Clean, accessible browser-based reading workflows",
    ],
    techStack: ["React.js", "Node.js", "MySQL", "REST APIs"],
    liveUrl: "https://share.bylinelms.com/",
    accent: "#C084FC",
    visualTag: "DIGITAL LIBRARY",
    image: "/images/projects/ebook-sharing.webp",
  },
  {
    id: "qr-code-generator",
    number: "06",
    name: "Curriculum QR Generator",
    category: "Utility Application / EdTech",
    shortDescription:
      "Video upload and QR code generation system bridging printed curriculum books with digital video lessons.",
    description:
      "Launched a QR code generation platform enabling educators to upload instructional video resources and instantly generate scannable QR codes embedded directly into printed curriculum textbooks.",
    features: [
      "Educational video resource uploading and management",
      "Instant QR code generation for printed curriculum books",
      "Seamless mobile access to digital learning resources",
    ],
    techStack: ["React.js", "Node.js", "Express.js", "QR Generation"],
    liveUrl: "https://qr.legatolxp.online/",
    accent: "#818CF8",
    visualTag: "VIDEO TO QR",
    image: "/images/projects/qr-code-generator.webp",
  },
];

export const skillCategories: SkillCategory[] = [
  {
    title: "Programming Languages",
    skills: ["JavaScript", "TypeScript", "Python", "PHP"],
  },
  {
    title: "Frontend Development",
    skills: [
      "React.js",
      "HTML5",
      "CSS3",
      "Tailwind CSS",
      "Bootstrap",
      "Angular",
    ],
  },
  {
    title: "Backend & Databases",
    skills: ["Node.js", "Express.js", "PHP (Laravel)", "MySQL", "MongoDB", "SQL"],
  },
  {
    title: "AI, LLMs & RAG",
    skills: [
      "OpenAI API",
      "Ollama (Local LLMs)",
      "Qwen / Llama / Mistral / DeepSeek",
      "RAG Architecture",
      "Qdrant Vector DB",
      "Nomic Embeddings",
      "Semantic Search",
      "Prompt Engineering",
    ],
  },
  {
    title: "LMS & APIs",
    skills: [
      "Moodle Architecture",
      "Moodle Web Services APIs",
      "RESTful APIs",
      "JSON",
      "Axios",
    ],
  },
  {
    title: "Deployment & Tools",
    skills: [
      "Linux",
      "Nginx",
      "PM2",
      "Hostinger",
      "A2 Hosting",
      "GoDaddy / cPanel",
      "Git",
      "VS Code",
      "Postman",
      "Cursor AI",
    ],
  },
];

export const capabilities: CapabilityItem[] = [
  {
    title: "AI Integration & Automation",
    description:
      "Integrating intelligent AI capabilities into web applications, automated evaluation systems, and digital workflows.",
  },
  {
    title: "Local LLM Infrastructure",
    description:
      "Deploying and managing open-source language models (Qwen, Llama, Mistral, DeepSeek) using Ollama on Linux servers.",
  },
  {
    title: "Retrieval-Augmented Generation",
    description:
      "Implementing document processing, Nomic embeddings, Qdrant vector search, and context-aware AI responses.",
  },
  {
    title: "Multi-Tenant Architecture",
    description:
      "Designing centralized application systems that support multiple institutions with structured RBAC and data isolation.",
  },
  {
    title: "Intelligent Assessment Systems",
    description:
      "Developing AI question generation, automated evaluation, RIT comparative reporting, and Rasch Model scoring.",
  },
  {
    title: "Backend & Server Engineering",
    description:
      "Engineering REST APIs, database schemas, Linux production servers, Nginx reverse proxies, and PM2 deployments.",
  },
];
