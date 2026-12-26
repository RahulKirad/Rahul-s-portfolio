import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { aboutHighlights, education, personalInfo } from "../data/portfolioData";
import "./styles/About.css";

gsap.registerPlugin(ScrollTrigger);

const About = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.65,
            ease: "power3.out",
            scrollTrigger: {
              trigger: headerRef.current,
              start: "top 92%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      if (contentRef.current) {
        const contentTl = gsap.timeline({
          scrollTrigger: {
            trigger: contentRef.current,
            start: "top 72%",
            toggleActions: "play none none reverse",
          },
        });

        contentTl
          .fromTo(
            ".about-para",
            { autoAlpha: 0, y: 36 },
            { autoAlpha: 1, y: 0, duration: 0.65, ease: "power3.out" }
          )
          .fromTo(
            [".about-bio", ".about-meta-pills"],
            { autoAlpha: 0, y: 28 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.6,
              ease: "power3.out",
              stagger: 0.1,
            },
            "-=0.4"
          )
          .fromTo(
            ".about-card",
            { autoAlpha: 0, y: 32 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.6,
              ease: "power3.out",
              stagger: 0.08,
            },
            "-=0.45"
          );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="about-section" id="about" ref={sectionRef}>
      <div className="about-header" ref={headerRef}>
        <h3 className="about-title">A Little About Me</h3>
      </div>

      <div className="about-grid" ref={contentRef}>
        <div className="about-me">
          <p className="about-para">
            Engineering ideas into intelligent, scalable digital products.
          </p>
          <p className="about-bio">
            I&apos;m a Computer Science postgraduate ({education.cgpa} CGPA) and
            Full-Stack Developer &amp; AI Engineer with {personalInfo.experience}{" "}
            of experience building enterprise multi-tenant LMS platforms, online
            assessment systems, AI-powered curriculum tools, and local LLM / RAG
            architectures.
          </p>
          <div className="about-meta-pills">
            <span>{personalInfo.experience} Experience</span>
            <span>{personalInfo.location}</span>
            <span>M.Sc. Computer Science · {education.cgpa}</span>
          </div>
        </div>

        <div className="about-highlights">
          {aboutHighlights.map((item) => (
            <div className="about-card" key={item.title}>
              <h4>{item.title}</h4>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default About;
