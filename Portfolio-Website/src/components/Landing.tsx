import { PropsWithChildren, useEffect, useRef, useState } from "react";
import { personalInfo } from "../data/portfolioData";
import "./styles/Landing.css";

const FIRST_NAME = personalInfo.firstName;
const LAST_NAME = personalInfo.lastName;
const TOTAL_CHARS = FIRST_NAME.length + LAST_NAME.length;

// Organic keystroke milestones across 2 full video loops (0 -> 1):
// Loop 1 (0.00 - 0.50) types FIRST_NAME, Loop 2 (0.50 - 0.96) types LAST_NAME.
const CHAR_THRESHOLDS = [
  0.07, 0.16, 0.25, 0.35, 0.45, // R A H U L (Loop 1)
  0.55, 0.65, 0.74, 0.84, 0.94, // K I R A D (Loop 2)
];

const Landing = ({ children }: PropsWithChildren) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [typedCount, setTypedCount] = useState<number>(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? TOTAL_CHARS
      : 0
  );

  const isComplete = typedCount >= TOTAL_CHARS;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isComplete) return;

    const video = videoRef.current;
    if (!video) return;

    let completedLoops = 0;
    let prevTime = 0;
    let rafId = 0;
    let fallbackInterval: number | undefined;
    let isDone = false;

    const updateTyping = () => {
      if (isDone) return;

      const duration = video.duration;
      if (Number.isFinite(duration) && duration > 0) {
        const currentTime = video.currentTime;

        // Detect loop wrap-around (currentTime jumped back near 0)
        if (prevTime > duration * 0.65 && currentTime < prevTime - duration * 0.4) {
          completedLoops += 1;
        }
        prevTime = currentTime;

        if (completedLoops >= 2) {
          isDone = true;
          setTypedCount(TOTAL_CHARS);
          return;
        }

        const totalProgress = Math.min(
          1,
          (completedLoops * duration + currentTime) / (duration * 2)
        );

        let count = 0;
        for (let i = 0; i < TOTAL_CHARS; i++) {
          const threshold =
            CHAR_THRESHOLDS[i] ?? ((i + 1) / TOTAL_CHARS) * 0.95;
          if (totalProgress >= threshold) {
            count = i + 1;
          }
        }

        setTypedCount((prev) => (count > prev ? count : prev));

        if (count >= TOTAL_CHARS) {
          isDone = true;
          return;
        }
      }

      rafId = window.requestAnimationFrame(updateTyping);
    };

    rafId = window.requestAnimationFrame(updateTyping);

    // Fallback in case autoplay is blocked by browser policies
    const fallbackTimer = window.setTimeout(() => {
      if (!isDone && video.paused && video.currentTime === 0) {
        let step = 0;
        fallbackInterval = window.setInterval(() => {
          step += 1;
          setTypedCount((prev) => Math.max(prev, step));
          if (step >= TOTAL_CHARS) {
            isDone = true;
            if (fallbackInterval !== undefined) {
              window.clearInterval(fallbackInterval);
            }
          }
        }, 280);
      }
    }, 2200);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(fallbackTimer);
      if (fallbackInterval !== undefined) {
        window.clearInterval(fallbackInterval);
      }
    };
  }, [isComplete]);

  const firstTyped = Math.min(typedCount, FIRST_NAME.length);
  const lastTyped = Math.max(0, typedCount - FIRST_NAME.length);
  const caretOnFirstLine = !isComplete && typedCount < FIRST_NAME.length;
  const caretOnSecondLine = !isComplete && typedCount >= FIRST_NAME.length;

  return (
    <>
      <div className="landing-section" id="landingDiv">
        <div className="landing-video">
          <video
            ref={videoRef}
            src="/videos/man-typing-banner.mp4"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
          />
        </div>
        <div className="landing-container">
          <div className="landing-intro">
            <h2>Hello! I'm</h2>
            <h1
              className="landing-name-typed"
              aria-label={`${FIRST_NAME} ${LAST_NAME}`}
            >
              <span className="landing-name-line">
                {FIRST_NAME.slice(0, firstTyped)
                  .split("")
                  .map((char, idx) => (
                    <span className="typed-char" key={`f-${idx}`}>
                      {char}
                    </span>
                  ))}
                {caretOnFirstLine && (
                  <span className="typing-caret" aria-hidden="true" />
                )}
                <span className="typing-ghost" aria-hidden="true">
                  {FIRST_NAME.slice(firstTyped)}
                </span>
              </span>
              <span className="landing-name-line landing-last-name">
                {LAST_NAME.slice(0, lastTyped)
                  .split("")
                  .map((char, idx) => (
                    <span className="typed-char" key={`l-${idx}`}>
                      {char}
                    </span>
                  ))}
                {caretOnSecondLine && (
                  <span className="typing-caret" aria-hidden="true" />
                )}
                <span className="typing-ghost" aria-hidden="true">
                  {LAST_NAME.slice(lastTyped)}
                </span>
              </span>
            </h1>
            <p className="landing-intro-bio">
              3 years of experience building scalable full-stack web apps,
              multi-tenant EdTech platforms, and production LLM &amp; RAG
              systems.
            </p>
          </div>
          <div className="landing-info">
            <h3>Full-Stack &</h3>
            <h2 className="landing-info-h2">
              <div className="landing-h2-1">AI Engineer</div>
              <div className="landing-h2-2">Developer</div>
            </h2>
            <h2>
              <div className="landing-h2-info">Developer</div>
              <div className="landing-h2-info-1">AI Engineer</div>
            </h2>
          </div>
        </div>
        {children}
        <div className="landing-wave" aria-hidden="true">
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient
                id="landingWaveBack"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="rgba(127, 64, 255, 0.16)" />
                <stop offset="55%" stopColor="rgba(84, 34, 168, 0.07)" />
                <stop offset="100%" stopColor="#0b080c" stopOpacity="0" />
              </linearGradient>
              <linearGradient
                id="landingWaveMid"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="rgba(194, 164, 255, 0.12)" />
                <stop offset="45%" stopColor="rgba(34, 20, 52, 0.55)" />
                <stop offset="100%" stopColor="#0b080c" stopOpacity="1" />
              </linearGradient>
              <linearGradient
                id="landingWaveFront"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="rgba(26, 17, 38, 0.78)" />
                <stop offset="48%" stopColor="rgba(15, 10, 20, 0.94)" />
                <stop offset="85%" stopColor="#0b080c" stopOpacity="1" />
                <stop offset="100%" stopColor="#0b080c" stopOpacity="1" />
              </linearGradient>
              <linearGradient
                id="landingWaveSheen"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="rgba(194, 164, 255, 0)" />
                <stop offset="30%" stopColor="rgba(194, 164, 255, 0.2)" />
                <stop offset="50%" stopColor="rgba(194, 164, 255, 0.28)" />
                <stop offset="70%" stopColor="rgba(194, 164, 255, 0.2)" />
                <stop offset="100%" stopColor="rgba(194, 164, 255, 0)" />
              </linearGradient>
            </defs>
            <path
              className="landing-wave-back"
              d="M0,78 C240,132 480,18 720,70 C960,122 1200,26 1440,68 L1440,160 L0,160 Z"
              fill="url(#landingWaveBack)"
            />
            <path
              className="landing-wave-mid"
              d="M0,92 C280,34 520,136 780,82 C1040,28 1260,118 1440,74 L1440,160 L0,160 Z"
              fill="url(#landingWaveMid)"
            />
            <path
              className="landing-wave-front"
              d="M0,104 C260,54 510,144 770,96 C1030,48 1250,126 1440,86 L1440,160 L0,160 Z"
              fill="url(#landingWaveFront)"
            />
            <path
              className="landing-wave-sheen"
              d="M0,104 C260,54 510,144 770,96 C1030,48 1250,126 1440,86"
              fill="none"
              stroke="url(#landingWaveSheen)"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      </div>
    </>
  );
};

export default Landing;
