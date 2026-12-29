import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { MdClose, MdMenu } from "react-icons/md";
import HoverLinks from "./HoverLinks";
import { personalInfo } from "../data/portfolioData";
import "./styles/Navbar.css";

gsap.registerPlugin(ScrollSmoother, ScrollTrigger);
export let smoother: ScrollSmoother | undefined;

const NAV_ITEMS = [
  { href: "#about", label: "ABOUT" },
  { href: "#experience", label: "EXPERIENCE" },
  { href: "#work", label: "PROJECTS" },
  { href: "#skills", label: "SKILLS" },
  { href: "#contact", label: "CONTACT" },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const isTouch =
      ScrollTrigger.isTouch ||
      window.matchMedia("(hover: none), (pointer: coarse)").matches;

    if (!isTouch && window.innerWidth > 1024) {
      smoother = ScrollSmoother.create({
        wrapper: "#smooth-wrapper",
        content: "#smooth-content",
        smooth: 1.2,
        speed: 1.3,
        effects: true,
        autoResize: true,
        ignoreMobileResize: true,
      });

      smoother.scrollTop(0);
      smoother.paused(false);
    } else {
      smoother = undefined;
    }

    const onResize = () => {
      if (window.innerWidth >= 900) {
        setMenuOpen(false);
      }
      if (smoother) {
        ScrollSmoother.refresh(true);
      }
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("resize", onResize);
      smoother?.kill();
      smoother = undefined;
    };
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    section: string
  ) => {
    setMenuOpen(false);
    if (smoother && window.innerWidth > 1024) {
      e.preventDefault();
      smoother.scrollTo(section, true, "top top");
    }
  };

  return (
    <>
      <header className={`header ${menuOpen ? "header-menu-open" : ""}`}>
        <a href="/#" className="navbar-title" data-cursor="disable">
          {personalInfo.shortName}
        </a>
        <a
          href={`mailto:${personalInfo.email}`}
          className="navbar-connect"
          data-cursor="disable"
        >
          {personalInfo.email}
        </a>

        <button
          type="button"
          className="navbar-hamburger"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          data-cursor="disable"
        >
          {menuOpen ? <MdClose /> : <MdMenu />}
        </button>

        <nav className={`navbar-nav ${menuOpen ? "is-open" : ""}`} aria-label="Primary">
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  data-href={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                >
                  <HoverLinks text={item.label} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <div className="landing-circle1" aria-hidden="true"></div>
      <div className="landing-circle2" aria-hidden="true"></div>
      <div className="nav-fade" aria-hidden="true"></div>
    </>
  );
};

export default Navbar;
