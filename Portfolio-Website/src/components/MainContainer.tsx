import { PropsWithChildren, useEffect, useState } from "react";
import About from "./About";
import Career from "./Career";
import Contact from "./Contact";
import Cursor from "./Cursor";
import Landing from "./Landing";
import Navbar from "./Navbar";
import PortfolioChatbot from "./PortfolioChatbot";
import SocialIcons, { MobileSocialBar } from "./SocialIcons";
import WhatIDo from "./WhatIDo";
import Work from "./Work";
import Skills from "./Skills";
import setSplitText from "./utils/splitText";
import { setAllTimeline } from "./utils/GsapScroll";

const MainContainer = ({ children }: PropsWithChildren) => {
  const [isDesktopView, setIsDesktopView] = useState<boolean>(
    window.innerWidth > 1024
  );

  useEffect(() => {
    let resizeTimer: number | undefined;
    const resizeHandler = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        setSplitText();
        setIsDesktopView(window.innerWidth > 1024);
      }, 150);
    };
    setSplitText();
    window.addEventListener("resize", resizeHandler, { passive: true });
    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", resizeHandler);
    };
  }, []);

  useEffect(() => {
    setAllTimeline();
    import("./utils/initialFX").then((module) => {
      if (module.initialFX) {
        module.initialFX();
      }
    });
  }, []);

  return (
    <div className="container-main">
      <Cursor />
      <Navbar />
      <SocialIcons />
      <PortfolioChatbot />
      {isDesktopView && children}
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <div className="container-main">
            <Landing>{!isDesktopView && children}</Landing>
            <MobileSocialBar />
            <About />
            <WhatIDo />
            <Career />
            <Work />
            <Skills />
            <Contact />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainContainer;
