import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  MdArrowOutward,
  MdClose,
  MdDarkMode,
  MdDownload,
  MdEmail,
  MdLightMode,
  MdLocationOn,
  MdPhone,
} from "react-icons/md";
import { FaLinkedinIn } from "react-icons/fa6";
import {
  education,
  experiences,
  personalInfo,
  skillCategories,
} from "../data/portfolioData";
import { smoother } from "./Navbar";
import "./styles/ResumeModal.css";

const RESUME_PDF_URL = "/Rahul_Ashok_Kirad_Resume.pdf";
const RESUME_DOWNLOAD_NAME = "Rahul_Ashok_Kirad_Resume.pdf";

const specialFeatures = [
  "Integration of AI-powered services and features",
  "Personalized curriculum-based AI platform",
  "Rasch Model-based scoring in the assessment application",
];

interface ResumeModalProps {
  onClose: () => void;
}

const ResumeModal = ({ onClose }: ResumeModalProps) => {
  const [isLightMode, setIsLightMode] = useState(false);

  useEffect(() => {
    smoother?.paused(true);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      smoother?.paused(false);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return createPortal(
    <div
      className="rv-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Rahul Ashok Kirad Resume"
    >
      <div
        className={`rv-sheet ${isLightMode ? "rv-light" : ""}`}
        onClick={(e) => e.stopPropagation()}
        data-cursor="disable"
      >
        <div className="rv-glow" aria-hidden="true" />

        {/* Sticky Top Action Bar */}
        <header className="rv-topbar">
          <div className="rv-brand">
            <span className="rv-dot" />
            <span>RESUME · SINGLE-PAGE VIEW</span>
          </div>
          <div className="rv-actions">
            <button
              type="button"
              className="rv-theme-btn"
              onClick={() => setIsLightMode((prev) => !prev)}
              aria-label={
                isLightMode ? "Switch to dark mode" : "Switch to light mode"
              }
            >
              {isLightMode ? <MdDarkMode /> : <MdLightMode />}
              <span>{isLightMode ? "Dark" : "Light"}</span>
            </button>
            <a
              href={RESUME_PDF_URL}
              download={RESUME_DOWNLOAD_NAME}
              className="rv-download-btn"
            >
              <MdDownload /> Download PDF
            </a>
            <button
              type="button"
              className="rv-close-btn"
              onClick={onClose}
              aria-label="Close resume"
            >
              <MdClose />
            </button>
          </div>
        </header>

        {/* Scrollable Single-Page Resume Canvas */}
        <div className="rv-scroll-body">
          <div className="rv-page">
            {/* Resume Identity Header */}
            <div className="rv-hero rv-anim" style={{ animationDelay: "0.05s" }}>
              <div>
                <h1>{personalInfo.name}</h1>
                <p className="rv-role">{personalInfo.title}</p>
              </div>
              <div className="rv-contact-row">
                <a href={personalInfo.phoneHref}>
                  <MdPhone /> {personalInfo.phone}
                </a>
                <a href={`mailto:${personalInfo.email}`}>
                  <MdEmail /> {personalInfo.email}
                </a>
                <a
                  href={personalInfo.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FaLinkedinIn /> linkedin.com/in/rahul-kirad
                </a>
                <span>
                  <MdLocationOn /> Pune, Maharashtra
                </span>
              </div>
            </div>

            {/* Two-Column Resume Body */}
            <div className="rv-columns">
              {/* Left Column: Summary + Experience */}
              <div className="rv-col-main">
                <section
                  className="rv-section rv-anim"
                  style={{ animationDelay: "0.12s" }}
                >
                  <h2 className="rv-heading">Summary</h2>
                  <p className="rv-summary">
                    Full Stack Developer and AI engineer with nearly 3 years of
                    experience delivering software, AI integration and web
                    solutions. Builds scalable applications with React.js,
                    Node.js, PHP and Python, with strong skills in APIs and
                    database management. Computer Science postgraduate (CGPA{" "}
                    {education.cgpa}) specializing in Generative AI.
                  </p>
                </section>

                <section
                  className="rv-section rv-anim"
                  style={{ animationDelay: "0.18s" }}
                >
                  <h2 className="rv-heading">Experience</h2>
                  <div className="rv-exp-list">
                    {experiences.map((exp) => (
                      <article className="rv-exp-item" key={exp.company}>
                        <div className="rv-exp-head">
                          <div>
                            <h3>{exp.role}</h3>
                            <span className="rv-company">{exp.company}</span>
                          </div>
                          <span className="rv-date">{exp.duration}</span>
                        </div>
                        <ul className="rv-bullets">
                          {exp.highlights.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                        {exp.links && exp.links.length > 0 && (
                          <div className="rv-links">
                            {exp.links.map((link) => (
                              <a
                                key={link.url}
                                href={link.url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {link.label} <MdArrowOutward />
                              </a>
                            ))}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </section>
              </div>

              {/* Right Column: Skills + Education + Special Features */}
              <aside className="rv-col-side">
                <section
                  className="rv-section rv-anim"
                  style={{ animationDelay: "0.16s" }}
                >
                  <h2 className="rv-heading">Skills</h2>
                  <div className="rv-skill-groups">
                    {skillCategories.map((cat) => (
                      <div className="rv-skill-group" key={cat.title}>
                        <h4>{cat.title}</h4>
                        <div className="rv-pills">
                          {cat.skills.map((skill) => (
                            <span key={skill}>{skill}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section
                  className="rv-section rv-anim"
                  style={{ animationDelay: "0.24s" }}
                >
                  <h2 className="rv-heading">Education</h2>
                  <div className="rv-edu-card">
                    <h3>{education.degree}</h3>
                    <p className="rv-company">{education.university}</p>
                    <p className="rv-edu-meta">
                      {education.duration} · CGPA: {education.cgpa} (
                      {education.grade})
                    </p>
                  </div>
                </section>

                <section
                  className="rv-section rv-anim"
                  style={{ animationDelay: "0.3s" }}
                >
                  <h2 className="rv-heading">Special Features</h2>
                  <ul className="rv-bullets">
                    {specialFeatures.map((feat) => (
                      <li key={feat}>{feat}</li>
                    ))}
                  </ul>
                </section>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ResumeModal;
