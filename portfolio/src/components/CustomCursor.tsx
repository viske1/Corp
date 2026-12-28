"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

type CursorKind = "zoom-in" | "zoom-out";

const noop = () => () => {};

// How far the cursor closes the gap to the pointer on each frame: below 1,
// it trails a little behind, which gives it some weight.
const FOLLOW = 0.2;
const SIZE = 56;

// Replaces the pointer over elements marked with data-cursor="zoom-in" (open
// a screen bigger) or "zoom-out" (back to the project): a glassy ring around
// a dark disc with a plus or a minus. It comes in with a fade and a scale up
// and follows the pointer with a slight lag. Mouse only; those elements hide
// the native cursor themselves (pointer-fine:cursor-none).
export function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<CursorKind | null>(null);
  // Last kind shown, kept while the cursor fades out so its icon stays.
  const [shownKind, setShownKind] = useState<CursorKind>("zoom-in");
  // False on the server and while hydrating, true after: the portal needs
  // document.body.
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let active = false;
    let frame = 0;

    const place = () => {
      const el = ref.current;
      if (el) el.style.transform = `translate3d(${pos.x - SIZE / 2}px, ${pos.y - SIZE / 2}px, 0)`;
    };

    const tick = () => {
      pos.x += (target.x - pos.x) * FOLLOW;
      pos.y += (target.y - pos.y) * FOLLOW;
      place();
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      const over = (e.target as Element | null)
        ?.closest?.("[data-cursor]")
        ?.getAttribute("data-cursor") as CursorKind | null | undefined;
      const next = over ?? null;
      // Coming in: start right under the pointer rather than flying over
      // from where it was last seen.
      if (next && !active) {
        pos.x = target.x;
        pos.y = target.y;
        place();
      }
      active = !!next;
      setKind(next);
      if (next) setShownKind(next);
    };
    const onLeave = () => {
      active = false;
      setKind(null);
    };

    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    frame = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[200]"
      style={{ width: SIZE, height: SIZE }}
    >
      <div
        className="relative w-full h-full rounded-full flex items-center justify-center bg-white/[0.06] backdrop-blur-[6px] shadow-[inset_0_0_10px_rgba(255,255,255,0.28)]"
        style={{
          opacity: kind ? 1 : 0,
          scale: kind ? "1" : "0.6",
          transition:
            "opacity 220ms cubic-bezier(0.22, 1, 0.36, 1), scale 320ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div className="w-[38px] h-[38px] rounded-full bg-[#0f0f0f]/90 flex items-center justify-center text-white/30">
          <svg
            viewBox="0 0 16 16"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          >
            <path d="M3 8h10" />
            {shownKind === "zoom-in" && <path d="M8 3v10" />}
          </svg>
        </div>
      </div>
    </div>,
    document.body,
  );
}
