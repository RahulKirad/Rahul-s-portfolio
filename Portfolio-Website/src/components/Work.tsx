import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./styles/Work.css";
import { MdArrowOutward, MdClose } from "react-icons/md";
import { ProjectItem, projects } from "../data/portfolioData";

gsap.registerPlugin(ScrollTrigger);

const Work = () => {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      const sparkTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 60%",
          toggleActions: "play none none reverse",
        },
      });

      sparkTl
        .fromTo(
          ".work-spark-core",
          { autoAlpha: 0, scale: 0.15 },
          { autoAlpha: 1, scale: 2.1, duration: 0.22, ease: "power4.out" },
          0
        )
        .to(
          ".work-spark-core",
          { autoAlpha: 0.35, scale: 0.55, duration: 0.55, ease: "power2.out" },
          0.22
        )
        .fromTo(
          ".work-spark-ring",
          { autoAlpha: 0.95, scale: 0.15 },
          { autoAlpha: 0, scale: 4.2, duration: 0.75, ease: "power3.out" },
          0.02
        )
        .fromTo(
          ".work-spark-ray",
          { autoAlpha: 1, scaleX: 0.1 },
          {
            autoAlpha: 0,
            scaleX: 1.5,
            duration: 0.55,
            ease: "power3.out",
            stagger: 0.02,
          },
          0.02
        )
        .fromTo(
          ".work-spark-flash",
          { autoAlpha: 0, scale: 0.82 },
          { autoAlpha: 1, scale: 1.05, duration: 0.3, ease: "power3.out" },
          0.04
        )
        .to(
          ".work-spark-flash",
          { autoAlpha: 0.18, scale: 1, duration: 0.9, ease: "power2.out" },
          0.34
        )
        .fromTo(
          ".work-header-row",
          { autoAlpha: 0, y: 28 },
          { autoAlpha: 1, y: 0, duration: 0.55, ease: "power3.out" },
          0.14
        )
        .fromTo(
          ".work-box",
          { autoAlpha: 0, y: 38, scale: 0.96 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            ease: "power3.out",
            stagger: 0.08,
          },
          0.2
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <section className="work-section" id="work" ref={sectionRef}>
        <div className="work-spark-layer" aria-hidden="true">
          <div className="work-spark-flash" />
          <div className="work-spark-origin">
            <span className="work-spark-core" />
            <span className="work-spark-ring" />
            <span className="work-spark-ray work-spark-ray-1" />
            <span className="work-spark-ray work-spark-ray-2" />
            <span className="work-spark-ray work-spark-ray-3" />
            <span className="work-spark-ray work-spark-ray-4" />
            <span className="work-spark-ray work-spark-ray-5" />
            <span className="work-spark-ray work-spark-ray-6" />
          </div>
        </div>
        <div className="work-container">
          <div className="work-header-row">
            <h2>
              Featured <span>Projects</span>
            </h2>
          </div>

          <div className="work-grid">
            {projects.map((project) => (
              <article className="work-box" key={project.id}>
                {/* Topic-themed visual cover card */}
                <div
                  className="work-visual-card"
                  style={
                    { "--card-accent": project.accent } as React.CSSProperties
                  }
                  onClick={() => setSelectedProject(project)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                  data-cursor="disable"
                >
                  <img
                    src={project.image}
                    alt={`${project.name} — ${project.category}`}
                    className="work-visual-img"
                    loading="lazy"
                    draggable={false}
                  />
                  <div className="work-visual-scrim" aria-hidden="true" />
                  <div className="work-visual-badge">{project.visualTag}</div>
                  <div className="work-visual-footer">
                    <span className="work-visual-title">{project.name}</span>
                    <span className="work-visual-arrow">
                      <MdArrowOutward />
                    </span>
                  </div>
                </div>

                <div className="work-info">
                  <div className="work-title">
                    <h3>{project.number}</h3>
                    <div>
                      <h4>{project.name}</h4>
                      <p>{project.category}</p>
                    </div>
                  </div>
                  <p className="work-desc">{project.shortDescription}</p>
                  <div className="work-stack-pills">
                    {project.techStack.slice(0, 5).map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                  <div className="work-actions">
                    <button
                      type="button"
                      className="work-detail-btn"
                      onClick={() => setSelectedProject(project)}
                      data-cursor="disable"
                    >
                      View Details
                    </button>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="work-live-btn"
                        data-cursor="disable"
                      >
                        Live App <MdArrowOutward />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="work-spacer" aria-hidden="true" />

      {selectedProject && (
        <div
          className="project-modal-overlay"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.name}
        >
          <div
            className="project-modal"
            onClick={(e) => e.stopPropagation()}
            data-cursor="disable"
          >
            <button
              type="button"
              className="project-modal-close"
              onClick={() => setSelectedProject(null)}
              aria-label="Close project details"
            >
              <MdClose />
            </button>
            <div className="project-modal-banner">
              <img
                src={selectedProject.image}
                alt={`${selectedProject.name} preview`}
              />
            </div>
            <span className="project-modal-category">
              {selectedProject.number} · {selectedProject.category}
            </span>
            <h3>{selectedProject.name}</h3>
            <p className="project-modal-desc">{selectedProject.description}</p>

            <h4>Key Features</h4>
            <ul className="project-modal-features">
              {selectedProject.features.map((feat, idx) => (
                <li key={idx}>{feat}</li>
              ))}
            </ul>

            <h4>Technology Stack</h4>
            <div className="work-stack-pills">
              {selectedProject.techStack.map((tech) => (
                <span key={tech}>{tech}</span>
              ))}
            </div>

            {selectedProject.liveUrl && (
              <div className="project-modal-actions">
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="work-live-btn"
                >
                  Visit Live Project <MdArrowOutward />
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Work;
