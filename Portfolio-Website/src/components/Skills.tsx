import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  SiAngular,
  SiAxios,
  SiBootstrap,
  SiCss3,
  SiExpress,
  SiGit,
  SiGodaddy,
  SiHostinger,
  SiHtml5,
  SiJavascript,
  SiJson,
  SiLaravel,
  SiLinux,
  SiMongodb,
  SiMoodle,
  SiMysql,
  SiNginx,
  SiNodedotjs,
  SiOpenai,
  SiPhp,
  SiPm2,
  SiPostman,
  SiPython,
  SiReact,
  SiTailwindcss,
  SiTypescript,
  SiVisualstudiocode,
} from "react-icons/si";
import {
  LuBinary,
  LuBoxes,
  LuCloud,
  LuCode2,
  LuCommand,
  LuCpu,
  LuDatabase,
  LuFileCode2,
  LuGauge,
  LuLayers,
  LuLayoutGrid,
  LuNetwork,
  LuOrbit,
  LuSearch,
  LuServer,
  LuSlidersHorizontal,
  LuTerminal,
  LuWebhook,
  LuWorkflow,
} from "react-icons/lu";
import { capabilities, skillCategories } from "../data/portfolioData";
import "./styles/Skills.css";

const TechStack = lazy(() => import("./TechStack"));

interface CategoryMeta {
  shortLabel: string;
  spanClass: string;
  tagline: string;
  icon: ReactNode;
}

const CATEGORY_META: Record<string, CategoryMeta> = {
  "Programming Languages": {
    shortLabel: "Languages",
    spanClass: "bento-span-2",
    tagline: "Core multi-paradigm foundations",
    icon: <LuCode2 />,
  },
  "Frontend Development": {
    shortLabel: "Frontend",
    spanClass: "bento-span-2",
    tagline: "Interactive, responsive interfaces",
    icon: <LuLayoutGrid />,
  },
  "Backend & Databases": {
    shortLabel: "Backend & DB",
    spanClass: "bento-span-2",
    tagline: "Scalable APIs & data modeling",
    icon: <LuDatabase />,
  },
  "AI, LLMs & RAG": {
    shortLabel: "AI & RAG",
    spanClass: "bento-span-4 bento-featured",
    tagline: "Self-hosted inference, embeddings & retrieval pipelines",
    icon: <LuCpu />,
  },
  "LMS & APIs": {
    shortLabel: "LMS & APIs",
    spanClass: "bento-span-2",
    tagline: "Multi-tenant EdTech integrations",
    icon: <LuWebhook />,
  },
  "Deployment & Tools": {
    shortLabel: "DevOps & Tools",
    spanClass: "bento-span-6",
    tagline: "Production Linux infrastructure, proxies & workflows",
    icon: <LuTerminal />,
  },
};

interface SkillIconMeta {
  icon: ReactNode;
  color: string;
}

const SKILL_ICONS: Record<string, SkillIconMeta> = {
  JavaScript: { icon: <SiJavascript />, color: "#F7DF1E" },
  TypeScript: { icon: <SiTypescript />, color: "#3178C6" },
  Python: { icon: <SiPython />, color: "#3776AB" },
  PHP: { icon: <SiPhp />, color: "#777BB4" },
  "React.js": { icon: <SiReact />, color: "#61DAFB" },
  HTML5: { icon: <SiHtml5 />, color: "#E34F26" },
  CSS3: { icon: <SiCss3 />, color: "#1572B6" },
  "Tailwind CSS": { icon: <SiTailwindcss />, color: "#06B6D4" },
  Bootstrap: { icon: <SiBootstrap />, color: "#7952B3" },
  Angular: { icon: <SiAngular />, color: "#DD0031" },
  "Node.js": { icon: <SiNodedotjs />, color: "#5FA04E" },
  "Express.js": { icon: <SiExpress />, color: "#E5E7EB" },
  "PHP (Laravel)": { icon: <SiLaravel />, color: "#FF2D20" },
  MySQL: { icon: <SiMysql />, color: "#4479A1" },
  MongoDB: { icon: <SiMongodb />, color: "#47A248" },
  SQL: { icon: <LuDatabase />, color: "#94A3B8" },
  "OpenAI API": { icon: <SiOpenai />, color: "#FFFFFF" },
  "Ollama (Local LLMs)": { icon: <LuCpu />, color: "#E2E8F0" },
  "Qwen / Llama / Mistral / DeepSeek": { icon: <LuNetwork />, color: "#CBD5E1" },
  "RAG Architecture": { icon: <LuWorkflow />, color: "#CBD5E1" },
  "Qdrant Vector DB": { icon: <LuBoxes />, color: "#DC244C" },
  "Nomic Embeddings": { icon: <LuBinary />, color: "#94A3B8" },
  "Semantic Search": { icon: <LuSearch />, color: "#94A3B8" },
  "Prompt Engineering": { icon: <LuSlidersHorizontal />, color: "#94A3B8" },
  "Moodle Architecture": { icon: <SiMoodle />, color: "#F98012" },
  "Moodle Web Services APIs": { icon: <SiMoodle />, color: "#F98012" },
  "RESTful APIs": { icon: <LuWebhook />, color: "#94A3B8" },
  JSON: { icon: <SiJson />, color: "#E5E7EB" },
  Axios: { icon: <SiAxios />, color: "#5A29E4" },
  Linux: { icon: <SiLinux />, color: "#FCC624" },
  Nginx: { icon: <SiNginx />, color: "#009639" },
  PM2: { icon: <SiPm2 />, color: "#2B037A" },
  Hostinger: { icon: <SiHostinger />, color: "#673DE6" },
  "A2 Hosting": { icon: <LuCloud />, color: "#94A3B8" },
  "GoDaddy / cPanel": { icon: <SiGodaddy />, color: "#1BDBDB" },
  Git: { icon: <SiGit />, color: "#F05032" },
  "VS Code": { icon: <SiVisualstudiocode />, color: "#007ACC" },
  Postman: { icon: <SiPostman />, color: "#FF6C37" },
  "Cursor AI": { icon: <LuFileCode2 />, color: "#E2E8F0" },
};

const CAPABILITY_ICONS: ReactNode[] = [
  <LuWorkflow key="ai" />,
  <LuCpu key="llm" />,
  <LuNetwork key="rag" />,
  <LuLayers key="mt" />,
  <LuGauge key="assess" />,
  <LuServer key="server" />,
];

const RAG_PIPELINE_STEPS = [
  { label: "Documents", sub: "Chunk & Parse" },
  { label: "Nomic Embed", sub: "Vectorize" },
  { label: "Qdrant DB", sub: "Semantic Search" },
  { label: "Ollama LLMs", sub: "Qwen · Llama · Mistral" },
];

const TICKER_ITEMS = [
  "React.js",
  "TypeScript",
  "Node.js",
  "Python",
  "PHP (Laravel)",
  "OpenAI API",
  "Ollama (Local LLMs)",
  "Qdrant Vector DB",
  "MySQL",
  "MongoDB",
  "Moodle Architecture",
  "Linux",
  "Nginx",
  "Tailwind CSS",
  "Git",
  "Postman",
];

const Skills = () => {
  const [viewMode, setViewMode] = useState<"bubbles" | "matrix">(() => {
    if (typeof window === "undefined") return "bubbles";
    const isMobileOrTouch =
      window.innerWidth <= 768 ||
      window.matchMedia("(hover: none), (pointer: coarse)").matches;
    return isMobileOrTouch ? "matrix" : "bubbles";
  });
  const [shouldLoadBubbles, setShouldLoadBubbles] = useState(false);
  const [activeDomain, setActiveDomain] = useState<string>("ALL");
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (shouldLoadBubbles || viewMode !== "bubbles") return;
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadBubbles(true);
          observer.disconnect();
        }
      },
      { rootMargin: "350px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoadBubbles, viewMode]);

  const totalSkills = skillCategories.reduce(
    (sum, cat) => sum + cat.skills.length,
    0
  );

  const visibleCategories =
    activeDomain === "ALL"
      ? skillCategories
      : skillCategories.filter((cat) => cat.title === activeDomain);

  const handleCardMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(hover: none), (pointer: coarse)").matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <section
      className="skills-section section-container"
      id="skills"
      ref={sectionRef}
    >
      <div className="skills-top-bar">
        <div className="skills-header">
          <span className="skills-eyebrow">TECHNICAL ARSENAL</span>
          <h2>
            Skills <span>&amp;</span> Stack
          </h2>
        </div>

        <div className="skills-top-actions">
          <div className="skills-metrics" aria-label="Technical stack summary">
            <div className="skills-metric">
              <strong>{skillCategories.length}</strong>
              <span>Domains</span>
            </div>
            <div className="skills-metric-divider" aria-hidden="true" />
            <div className="skills-metric">
              <strong>{totalSkills}+</strong>
              <span>Technologies</span>
            </div>
          </div>

          <button
            type="button"
            className="skills-view-toggle"
            onClick={() =>
              setViewMode((prev) => (prev === "bubbles" ? "matrix" : "bubbles"))
            }
            data-cursor="disable"
          >
            {viewMode === "bubbles" ? <LuLayoutGrid /> : <LuOrbit />}
            <span>
              {viewMode === "bubbles"
                ? "View Skills Matrix"
                : "Back to 3D Bubbles"}
            </span>
          </button>
        </div>
      </div>

      {viewMode === "bubbles" ? (
        <div className="skills-bubbles-stage">
          {shouldLoadBubbles ? (
            <Suspense
              fallback={
                <div className="skills-bubbles-fallback">
                  Loading interactive 3D tech bubbles...
                </div>
              }
            >
              <TechStack
                embedded
                onBubbleClick={() => setViewMode("matrix")}
              />
            </Suspense>
          ) : (
            <div
              className="skills-bubbles-fallback"
              onClick={() => setViewMode("matrix")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setViewMode("matrix");
                }
              }}
            >
              Loading interactive 3D tech bubbles...
            </div>
          )}
        </div>
      ) : (
        <div className="skills-matrix-reveal">
          {/* Interactive Domain Filter Tabs */}
          <div
            className="skills-filter-bar"
            role="tablist"
            aria-label="Filter skills by domain"
            data-cursor="disable"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeDomain === "ALL"}
              className={`skills-filter-pill ${
                activeDomain === "ALL" ? "is-active" : ""
              }`}
              onClick={() => setActiveDomain("ALL")}
            >
              <LuLayers />
              <span>All Domains</span>
              <span className="skills-filter-count">{totalSkills}</span>
            </button>

            {skillCategories.map((cat) => {
              const meta = CATEGORY_META[cat.title];
              const isActive = activeDomain === cat.title;
              return (
                <button
                  key={cat.title}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`skills-filter-pill ${isActive ? "is-active" : ""}`}
                  onClick={() => setActiveDomain(cat.title)}
                >
                  {meta?.icon}
                  <span>{meta?.shortLabel || cat.title}</span>
                  <span className="skills-filter-count">{cat.skills.length}</span>
                </button>
              );
            })}
          </div>

          {/* Asymmetric Spotlight Bento Grid */}
          <div
            className={`skills-bento-grid ${
              activeDomain !== "ALL" ? "is-filtered" : ""
            }`}
          >
            {visibleCategories.map((category) => {
              const meta = CATEGORY_META[category.title] || {
                shortLabel: category.title,
                spanClass: "bento-span-2",
                tagline: "",
                icon: <LuCode2 />,
              };
              const isAI = category.title === "AI, LLMs & RAG";

              return (
                <div
                  className={`skill-bento-card ${
                    activeDomain === "ALL" ? meta.spanClass : "bento-span-6"
                  }`}
                  key={category.title}
                  onMouseMove={handleCardMouseMove}
                  data-cursor="disable"
                >
                  <div className="skill-bento-spotlight" aria-hidden="true" />

                  <div className="skill-bento-head">
                    <div className="skill-bento-title-wrap">
                      <span className="skill-bento-icon" aria-hidden="true">
                        {meta.icon}
                      </span>
                      <div>
                        <h3>{category.title}</h3>
                        {meta.tagline && (
                          <p className="skill-bento-tagline">{meta.tagline}</p>
                        )}
                      </div>
                    </div>
                    <span className="skill-bento-count">
                      {String(category.skills.length).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="skill-chip-grid">
                    {category.skills.map((skill) => {
                      const iconMeta = SKILL_ICONS[skill];
                      return (
                        <div className="skill-chip" key={skill}>
                          <span
                            className="skill-chip-icon"
                            style={{ color: iconMeta?.color || "#cbd5e1" }}
                            aria-hidden="true"
                          >
                            {iconMeta?.icon || <LuCommand />}
                          </span>
                          <span>{skill}</span>
                        </div>
                      );
                    })}
                  </div>

                  {isAI && (
                    <div
                      className="rag-pipeline-strip"
                      aria-label="RAG Inference Pipeline"
                    >
                      <span className="rag-pipeline-label">
                        LIVE AI PIPELINE
                      </span>
                      <div className="rag-pipeline-flow">
                        {RAG_PIPELINE_STEPS.map((step, idx) => (
                          <div className="rag-step-wrap" key={step.label}>
                            <div className="rag-step">
                              <strong>{step.label}</strong>
                              <span>{step.sub}</span>
                            </div>
                            {idx < RAG_PIPELINE_STEPS.length - 1 && (
                              <span
                                className="rag-connector"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Kinetic Tech Stack Ribbon */}
          <div className="skills-ticker-wrap" aria-hidden="true">
            <div className="skills-ticker-track">
              {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => {
                const iconMeta = SKILL_ICONS[item];
                return (
                  <div className="skills-ticker-item" key={`${item}-${idx}`}>
                    <span
                      className="skills-ticker-icon"
                      style={{ color: iconMeta?.color || "#cbd5e1" }}
                    >
                      {iconMeta?.icon || <LuCommand />}
                    </span>
                    <span>{item}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Specialized Engineering Capabilities */}
      <div className="capabilities-block">
        <div className="skills-header">
          <span className="skills-eyebrow">SPECIALIZED ENGINEERING</span>
          <h2>
            Beyond Traditional <span>Development</span>
          </h2>
        </div>

        <div className="capabilities-grid">
          {capabilities.map((cap, index) => (
            <div
              className="capability-card"
              key={cap.title}
              onMouseMove={handleCardMouseMove}
              data-cursor="disable"
            >
              <div className="capability-spotlight" aria-hidden="true" />
              <div className="capability-top">
                <span className="capability-index">0{index + 1}</span>
                <span className="capability-icon" aria-hidden="true">
                  {CAPABILITY_ICONS[index] || <LuCommand />}
                </span>
              </div>
              <h3>{cap.title}</h3>
              <p>{cap.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
