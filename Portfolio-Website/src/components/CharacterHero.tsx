import { RefObject, useEffect, useRef, useState } from "react";
import "./styles/CharacterHero.css";

const FRAME_COUNT = 24;
const CENTER_FRAME = 12; // frame_012 = exact facing-camera pose
const FRAME_WIDTH = 1200;
const FRAME_HEIGHT = 676;
const MEDIA_ASPECT = FRAME_WIDTH / FRAME_HEIGHT;

// Measured horizontal center of the character's face in the 1200x676 frames
const FACE_X_RATIO = 0.503;

const IDLE_TIMEOUT_MS = 2000;
const SMOOTH_SPEED = 12; // Frame-rate independent exponential smoothing

type DecodedFrame = ImageBitmap | HTMLImageElement;

const frameUrl = (index: number) =>
  `/videos/look-frames/frame_${String(index).padStart(3, "0")}.webp`;

interface CharacterHeroProps {
  heroRef: RefObject<HTMLElement>;
  videoRef?: RefObject<HTMLVideoElement>;
}

const CharacterHero = ({
  heroRef,
  videoRef: externalVideoRef,
}: CharacterHeroProps) => {
  const internalVideoRef = useRef<HTMLVideoElement | null>(null);
  const videoRef = externalVideoRef ?? internalVideoRef;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const [framesLoaded, setFramesLoaded] = useState(false);
  const [showCanvas, setShowCanvas] = useState(false);

  const framesRef = useRef<DecodedFrame[]>([]);
  const isVisibleRef = useRef(true);
  const isActiveRef = useRef(false);
  const returningToCenterRef = useRef(false);
  const targetFrameRef = useRef(CENTER_FRAME);
  const currentFrameRef = useRef(CENTER_FRAME);
  const drawnFrameRef = useRef(-1);
  const lastTimeRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const layoutMetricsRef = useRef({
    faceX: 0,
    heroLeft: 0,
    heroRight: 1,
    centerZoneHalfWidth: 100,
  });

  // Track media query changes for reduced motion
  useEffect(() => {
    if (typeof window === "undefined") return;

    const rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handleRmChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    rmQuery.addEventListener("change", handleRmChange);

    return () => {
      rmQuery.removeEventListener("change", handleRmChange);
    };
  }, []);

  const canInteract = !prefersReducedMotion;

  // Preload and pre-decode all 24 horizontal look frames on desktop non-reduced-motion
  useEffect(() => {
    const releaseBitmaps = (list: DecodedFrame[]) => {
      list.forEach((f) => {
        if (typeof ImageBitmap !== "undefined" && f instanceof ImageBitmap) {
          f.close();
        }
      });
    };

    if (!canInteract) {
      setFramesLoaded(false);
      setShowCanvas(false);
      releaseBitmaps(framesRef.current);
      framesRef.current = [];
      return;
    }

    let cancelled = false;
    const loaded: DecodedFrame[] = new Array(FRAME_COUNT);
    let remaining = FRAME_COUNT;

    const markDone = () => {
      remaining -= 1;
      if (remaining === 0 && !cancelled) {
        releaseBitmaps(framesRef.current);
        framesRef.current = loaded;
        setFramesLoaded(true);
      }
    };

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        if (typeof createImageBitmap === "function") {
          createImageBitmap(img)
            .then((bitmap) => {
              if (cancelled) {
                bitmap.close();
                return;
              }
              loaded[i] = bitmap;
              markDone();
            })
            .catch(() => {
              if (cancelled) return;
              loaded[i] = img;
              markDone();
            });
        } else {
          loaded[i] = img;
          markDone();
        }
      };
      img.onerror = () => {
        if (cancelled) return;
        markDone();
      };
      img.src = frameUrl(i);
    }

    return () => {
      cancelled = true;
      releaseBitmaps(loaded);
    };
  }, [canInteract]);

  // Pause video and stop animation loop when hero is off-screen
  useEffect(() => {
    const targetEl = heroRef.current ?? stageRef.current;
    if (!targetEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        isVisibleRef.current = visible;

        const video = videoRef.current;
        if (video && !prefersReducedMotion) {
          if (visible) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        }

        if (!visible && rafIdRef.current !== null) {
          window.cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(targetEl);
    return () => observer.disconnect();
  }, [heroRef, videoRef, prefersReducedMotion]);

  // Horizontal left-center-right look tracking
  useEffect(() => {
    if (!canInteract || !framesLoaded) return;

    const heroEl = heroRef.current;
    const stageEl = stageRef.current;
    const canvas = canvasRef.current;
    if (!heroEl || !stageEl || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    canvas.width = FRAME_WIDTH;
    canvas.height = FRAME_HEIGHT;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const drawFrame = (index: number) => {
      const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, index));
      if (drawnFrameRef.current === clamped) return;
      const frame = framesRef.current[clamped];
      if (!frame) return;
      ctx.drawImage(frame, 0, 0, FRAME_WIDTH, FRAME_HEIGHT);
      drawnFrameRef.current = clamped;
    };

    const updateLayoutMetrics = () => {
      const stageRect = stageEl.getBoundingClientRect();
      const heroRect = heroEl.getBoundingClientRect();
      if (stageRect.width <= 0 || stageRect.height <= 0) return;

      // Exact rendered content box for object-fit: contain
      const boxAspect = stageRect.width / stageRect.height;
      let renderW = stageRect.width;
      let offsetX = 0;

      if (boxAspect > MEDIA_ASPECT) {
        renderW = stageRect.height * MEDIA_ASPECT;
        offsetX = (stageRect.width - renderW) / 2;
      }

      layoutMetricsRef.current = {
        faceX: stageRect.left + offsetX + renderW * FACE_X_RATIO,
        heroLeft: heroRect.left,
        heroRight: heroRect.right,
        centerZoneHalfWidth: Math.max(85, renderW * 0.14),
      };
    };

    const stopLoop = () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };

    const clearIdleTimer = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };

    const tick = (now: number) => {
      if (!isVisibleRef.current || !isActiveRef.current) {
        rafIdRef.current = null;
        return;
      }

      const dt =
        lastTimeRef.current > 0
          ? Math.min(0.05, (now - lastTimeRef.current) / 1000)
          : 1 / 60;
      lastTimeRef.current = now;

      const target = targetFrameRef.current;
      const current = currentFrameRef.current;
      const diff = target - current; // Linear interpolation — never wraps

      const alpha = 1 - Math.exp(-SMOOTH_SPEED * dt);

      if (Math.abs(diff) < 0.08) {
        currentFrameRef.current = target;
        drawFrame(Math.round(target));
        rafIdRef.current = null;

        if (returningToCenterRef.current) {
          returningToCenterRef.current = false;
          isActiveRef.current = false;
          setShowCanvas(false);
        }
        return;
      }

      currentFrameRef.current = Math.max(
        0,
        Math.min(FRAME_COUNT - 1, current + diff * alpha)
      );
      drawFrame(Math.round(currentFrameRef.current));
      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafIdRef.current === null && isVisibleRef.current) {
        lastTimeRef.current = performance.now();
        rafIdRef.current = window.requestAnimationFrame(tick);
      }
    };

    const beginReturnToIdle = () => {
      clearIdleTimer();
      if (!isActiveRef.current) return;
      returningToCenterRef.current = true;
      targetFrameRef.current = CENTER_FRAME;
      startLoop();
    };

    const handleHorizontalPointer = (clientX: number) => {
      if (!isVisibleRef.current) return;

      const { faceX, heroLeft, heroRight, centerZoneHalfWidth } =
        layoutMetricsRef.current;
      const dx = clientX - faceX;

      // When pointer/touch is in the center zone, ease back to center and use blink.mp4 completely
      if (Math.abs(dx) <= centerZoneHalfWidth) {
        beginReturnToIdle();
        return;
      }

      // Map horizontal position outside the center zone:
      // far left -> 0, edge of center zone -> CENTER_FRAME, far right -> FRAME_COUNT - 1
      let nextTarget = CENTER_FRAME;
      if (dx < 0) {
        const leftEdge = faceX - centerZoneHalfWidth;
        const leftSpan = Math.max(1, leftEdge - heroLeft);
        const t = Math.max(0, Math.min(1, (leftEdge - clientX) / leftSpan));
        nextTarget = CENTER_FRAME * (1 - t);
      } else {
        const rightEdge = faceX + centerZoneHalfWidth;
        const rightSpan = Math.max(1, heroRight - rightEdge);
        const t = Math.max(0, Math.min(1, (clientX - rightEdge) / rightSpan));
        nextTarget = CENTER_FRAME + t * (FRAME_COUNT - 1 - CENTER_FRAME);
      }

      returningToCenterRef.current = false;
      targetFrameRef.current = nextTarget;

      if (!isActiveRef.current) {
        // Start easing from center so crossfade from facing-camera blink.mp4 is seamless
        currentFrameRef.current = CENTER_FRAME;
        drawFrame(CENTER_FRAME);
        isActiveRef.current = true;
        setShowCanvas(true);
      }

      startLoop();

      clearIdleTimer();
      idleTimerRef.current = window.setTimeout(beginReturnToIdle, IDLE_TIMEOUT_MS);
    };

    const handleMouseMove = (e: MouseEvent) => {
      handleHorizontalPointer(e.clientX);
    };

    const handleTouchMoveOrStart = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      handleHorizontalPointer(e.touches[0].clientX);
    };

    const handleTouchEnd = () => {
      clearIdleTimer();
      idleTimerRef.current = window.setTimeout(beginReturnToIdle, IDLE_TIMEOUT_MS);
    };

    const handleMouseLeave = () => {
      beginReturnToIdle();
    };

    updateLayoutMetrics();
    drawFrame(CENTER_FRAME);

    const resizeObserver = new ResizeObserver(updateLayoutMetrics);
    resizeObserver.observe(stageEl);
    resizeObserver.observe(heroEl);

    heroEl.addEventListener("mousemove", handleMouseMove, { passive: true });
    heroEl.addEventListener("mouseleave", handleMouseLeave);
    heroEl.addEventListener("touchstart", handleTouchMoveOrStart, { passive: true });
    heroEl.addEventListener("touchmove", handleTouchMoveOrStart, { passive: true });
    heroEl.addEventListener("touchend", handleTouchEnd, { passive: true });
    heroEl.addEventListener("touchcancel", handleTouchEnd, { passive: true });
    window.addEventListener("resize", updateLayoutMetrics, { passive: true });
    window.addEventListener("scroll", updateLayoutMetrics, { passive: true });

    return () => {
      clearIdleTimer();
      stopLoop();
      returningToCenterRef.current = false;
      isActiveRef.current = false;
      resizeObserver.disconnect();
      heroEl.removeEventListener("mousemove", handleMouseMove);
      heroEl.removeEventListener("mouseleave", handleMouseLeave);
      heroEl.removeEventListener("touchstart", handleTouchMoveOrStart);
      heroEl.removeEventListener("touchmove", handleTouchMoveOrStart);
      heroEl.removeEventListener("touchend", handleTouchEnd);
      heroEl.removeEventListener("touchcancel", handleTouchEnd);
      window.removeEventListener("resize", updateLayoutMetrics);
      window.removeEventListener("scroll", updateLayoutMetrics);
    };
  }, [canInteract, framesLoaded, heroRef]);

  return (
    <div className="character-hero" aria-hidden="true">
      <div className="character-hero-stage" ref={stageRef}>
        {prefersReducedMotion ? (
          <img
            src="/videos/blink-poster.webp"
            alt=""
            className="character-hero-media character-hero-still"
            draggable={false}
          />
        ) : (
          <>
            <video
              ref={videoRef}
              src="/videos/blink.mp4"
              poster="/videos/blink-poster.webp"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              className={`character-hero-media character-hero-video ${
                showCanvas ? "is-hidden" : ""
              }`}
            />
            {canInteract && (
              <canvas
                ref={canvasRef}
                className={`character-hero-media character-hero-canvas ${
                  showCanvas ? "is-visible" : ""
                }`}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CharacterHero;
