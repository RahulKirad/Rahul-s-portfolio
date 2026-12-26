import { FaLinkedinIn, FaWhatsapp } from "react-icons/fa6";
import { MdEmail, MdPhone } from "react-icons/md";
import "./styles/SocialIcons.css";
import { TbNotes } from "react-icons/tb";
import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import HoverLinks from "./HoverLinks";
import ResumeModal from "./ResumeModal";
import { personalInfo } from "../data/portfolioData";

gsap.registerPlugin(ScrollTrigger);

const SocialIcons = () => {
  const [showResume, setShowResume] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 120,
      onEnter: () => setIsScrolled(true),
      onLeaveBack: () => setIsScrolled(false),
    });

    return () => {
      trigger.kill();
    };
  }, []);

  useEffect(() => {
    const social = document.getElementById("social") as HTMLElement | null;
    if (!social) return;

    const cleanups: (() => void)[] = [];

    social.querySelectorAll("span").forEach((item) => {
      const elem = item as HTMLElement;
      const link = elem.querySelector("a") as HTMLElement | null;
      if (!link) return;

      const onMouseMove = (e: MouseEvent) => {
        const rect = elem.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (x < 40 && x > 10 && y < 40 && y > 5) {
          link.style.setProperty("--siLeft", `${x}px`);
          link.style.setProperty("--siTop", `${y}px`);
        } else {
          link.style.setProperty("--siLeft", `${rect.width / 2}px`);
          link.style.setProperty("--siTop", `${rect.height / 2}px`);
        }
      };

      const onMouseLeave = () => {
        const rect = elem.getBoundingClientRect();
        link.style.setProperty("--siLeft", `${rect.width / 2}px`);
        link.style.setProperty("--siTop", `${rect.height / 2}px`);
      };

      elem.addEventListener("mousemove", onMouseMove, { passive: true });
      elem.addEventListener("mouseleave", onMouseLeave);
      cleanups.push(() => {
        elem.removeEventListener("mousemove", onMouseMove);
        elem.removeEventListener("mouseleave", onMouseLeave);
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <>
      <div className="icons-section">
        <div className="social-icons" data-cursor="icons" id="social">
          <span>
            <a
              href={personalInfo.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
            >
              <FaLinkedinIn />
            </a>
          </span>
          <span>
            <a
              href={personalInfo.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
            >
              <FaWhatsapp />
            </a>
          </span>
          <span>
            <a href={`mailto:${personalInfo.email}`} aria-label="Email">
              <MdEmail />
            </a>
          </span>
          <span>
            <a href={personalInfo.phoneHref} aria-label="Phone">
              <MdPhone />
            </a>
          </span>
        </div>
        <button
          type="button"
          className={`resume-button ${
            isScrolled ? "resume-button-vertical" : ""
          }`}
          onClick={() => setShowResume(true)}
          data-cursor="disable"
        >
          <HoverLinks text="RESUME" />
          <span>
            <TbNotes />
          </span>
        </button>
      </div>

      {showResume && <ResumeModal onClose={() => setShowResume(false)} />}
    </>
  );
};

export default SocialIcons;
