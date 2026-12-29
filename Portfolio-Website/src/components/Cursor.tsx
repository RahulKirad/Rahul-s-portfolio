import { useEffect, useRef } from "react";
import "./styles/Cursor.css";

const Cursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(hover: none), (pointer: coarse)").matches
    ) {
      return;
    }

    const cursor = cursorRef.current;
    if (!cursor) return;

    let hover = false;
    let rafId = 0;
    let isMoving = false;
    const mousePos = { x: -100, y: -100 };
    const cursorPos = { x: -100, y: -100 };

    const updateCursor = () => {
      if (hover) {
        isMoving = false;
        return;
      }

      const dx = mousePos.x - cursorPos.x;
      const dy = mousePos.y - cursorPos.y;

      if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) {
        cursorPos.x = mousePos.x;
        cursorPos.y = mousePos.y;
        cursor.style.transform = `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`;
        isMoving = false;
        return;
      }

      cursorPos.x += dx * 0.35;
      cursorPos.y += dy * 0.35;
      cursor.style.transform = `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`;
      rafId = requestAnimationFrame(updateCursor);
    };

    const onMouseMove = (e: MouseEvent) => {
      mousePos.x = e.clientX;
      mousePos.y = e.clientY;
      if (!hover && !isMoving) {
        isMoving = true;
        rafId = requestAnimationFrame(updateCursor);
      }
    };

    document.addEventListener("mousemove", onMouseMove, { passive: true });

    const cleanups: (() => void)[] = [];
    document.querySelectorAll("[data-cursor]").forEach((item) => {
      const element = item as HTMLElement;

      const onMouseOver = (e: MouseEvent) => {
        const target = e.currentTarget as HTMLElement;
        const rect = target.getBoundingClientRect();

        if (element.dataset.cursor === "icons") {
          cursor.classList.add("cursor-icons");
          cursorPos.x = rect.left;
          cursorPos.y = rect.top;
          cursor.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
          cursor.style.setProperty("--cursorH", `${rect.height}px`);
          hover = true;
        }
        if (element.dataset.cursor === "disable") {
          cursor.classList.add("cursor-disable");
        }
      };

      const onMouseOut = () => {
        cursor.classList.remove("cursor-disable", "cursor-icons");
        hover = false;
        if (!isMoving) {
          isMoving = true;
          rafId = requestAnimationFrame(updateCursor);
        }
      };

      element.addEventListener("mouseover", onMouseOver);
      element.addEventListener("mouseout", onMouseOut);
      cleanups.push(() => {
        element.removeEventListener("mouseover", onMouseOver);
        element.removeEventListener("mouseout", onMouseOut);
      });
    });

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("mousemove", onMouseMove);
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return <div className="cursor-main" ref={cursorRef}></div>;
};

export default Cursor;
