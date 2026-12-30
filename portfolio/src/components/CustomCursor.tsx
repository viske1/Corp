"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { playSound } from "@/lib/sound";

// What the cursor shows: the usual arrow, a hand over what can be clicked,
// or a round badge over what zooms a screen in or out.
type CursorKind = "arrow" | "pointer" | "zoom-in" | "zoom-out";
type ZoomKind = "zoom-in" | "zoom-out";

const noop = () => () => {};

// How far the zoom badge closes the gap to the pointer on each frame: below
// 1, it trails a little behind, which gives it some weight. The arrow and
// the hand stay right on the pointer.
const FOLLOW = 0.2;
const BADGE = 56;
const ARROW = 24;

// Clickable things get the hand, as the system cursor would (including the
// elements styled with Tailwind's cursor-pointer, the system cursor being
// hidden everywhere now).
const CLICKABLE =
  'a[href], button:not(:disabled), [role="button"], summary, label[for], select, .cursor-pointer:not(:disabled)';

const ease = "cubic-bezier(0.22, 1, 0.36, 1)";

// Replaces the system cursor on the project pages, so that going from one
// look to another can be animated (the system cursor can only be swapped,
// not faded): an arrow, a hand over links and buttons, and over elements
// marked data-cursor="zoom-in" / "zoom-out" a glassy ring around a dark disc
// with a plus or a minus. Each comes in with a fade and a scale up. Mouse
// only: on touch nothing changes.
export function CustomCursor() {
  const arrowRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<CursorKind | null>(null);
  // Last zoom badge shown, kept while it fades out so its icon stays.
  const [zoom, setZoom] = useState<ZoomKind>("zoom-in");
  const [enabled, setEnabled] = useState(false);
  // False on the server and while hydrating, true after: the portal needs
  // document.body.
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const follow = still ? 1 : FOLLOW;

    const root = document.documentElement;
    root.classList.add("custom-cursor");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- set once the platform is known
    setEnabled(true);

    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let zooming = false;
    let shownZoom: CursorKind | null = null;
    let frame = 0;

    const placeBadge = () => {
      const el = badgeRef.current;
      if (el)
        el.style.transform = `translate3d(${pos.x - BADGE / 2}px, ${pos.y - BADGE / 2}px, 0)`;
    };

    const tick = () => {
      pos.x += (target.x - pos.x) * follow;
      pos.y += (target.y - pos.y) * follow;
      placeBadge();
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      // The arrow is moved right away, not on the next frame, to keep up
      // with the pointer as closely as possible.
      const arrow = arrowRef.current;
      if (arrow) arrow.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      update(e.target as Element | null);
    };

    // What's under the pointer can change without it moving (a click or a
    // key opening or closing the viewer): look again once the page has
    // updated, as long as the pointer is over the page.
    let seen = false;
    const recheck = () =>
      setTimeout(() => {
        if (seen) update(document.elementFromPoint(target.x, target.y));
      }, 60);

    const update = (el: Element | null) => {
      seen = true;
      const over = el?.closest?.("[data-cursor]")?.getAttribute("data-cursor") as
        | ZoomKind
        | null
        | undefined;
      const next: CursorKind = over ?? (el?.closest?.(CLICKABLE) ? "pointer" : "arrow");
      const nextZooming = next === "zoom-in" || next === "zoom-out";
      // The badge comes in right under the pointer rather than flying over
      // from where it was last seen.
      if (nextZooming && !zooming) {
        pos.x = target.x;
        pos.y = target.y;
        placeBadge();
      }
      // A sound each time the badge shows up, or turns from + to − (or back).
      if (nextZooming && next !== shownZoom) playSound("hover_zoom_dezoom");
      shownZoom = nextZooming ? next : null;
      zooming = nextZooming;
      setKind(next);
      if (nextZooming) setZoom(next);
    };
    // Out of the window the system cursor takes over.
    const onLeave = () => {
      zooming = false;
      shownZoom = null;
      seen = false;
      setKind(null);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("click", recheck);
    window.addEventListener("keyup", recheck);
    root.addEventListener("pointerleave", onLeave);
    frame = requestAnimationFrame(tick);
    return () => {
      root.classList.remove("custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("click", recheck);
      window.removeEventListener("keyup", recheck);
      root.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  if (!mounted || !enabled) return null;

  const zooming = kind === "zoom-in" || kind === "zoom-out";
  const appear = (on: boolean, from: number) => ({
    opacity: on ? 1 : 0,
    scale: on ? "1" : String(from),
    transition: `opacity 220ms ${ease}, scale 320ms ${ease}`,
  });

  return createPortal(
    <>
      {/* The system cursor is hidden while this one is in charge. */}
      <style>{`html.custom-cursor, html.custom-cursor * { cursor: none !important; }
@media (prefers-reduced-motion: reduce) { .custom-cursor-layer * { transition: none !important; } }`}</style>

      <div className="custom-cursor-layer pointer-events-none fixed inset-0 z-[200]" aria-hidden>
        {/* Arrow and hand, their tip on the pointer. */}
        <div ref={arrowRef} className="absolute left-0 top-0">
          <div className="relative" style={{ width: ARROW, height: ARROW }}>
            <div
              className="absolute"
              style={{
                ...appear(kind === "arrow", 0.6),
                left: -5,
                top: -2,
                transformOrigin: "5px 2px",
              }}
            >
              <ArrowIcon />
            </div>
            <div
              className="absolute"
              style={{
                ...appear(kind === "pointer", 0.6),
                left: -10,
                top: -2,
                transformOrigin: "10px 2px",
              }}
            >
              <HandIcon />
            </div>
          </div>
        </div>

        {/* Zoom badge, trailing a little behind. */}
        <div ref={badgeRef} className="absolute left-0 top-0" style={{ width: BADGE, height: BADGE }}>
          <div
            className="relative w-full h-full rounded-full flex items-center justify-center backdrop-blur-[6px]"
            style={{
              ...appear(zooming, 0.6),
              // Clear from the dark disc's edge, white towards the outside:
              // a soft inner shadow around the ring.
              backgroundImage:
                "radial-gradient(circle closest-side, rgb(255 255 255 / 0) 68%, rgb(255 255 255 / 0.35) 100%)",
            }}
          >
            <div className="w-[38px] h-[38px] rounded-full bg-[#0f0f0f]/90 flex items-center justify-center text-[#444444]">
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
                {zoom === "zoom-in" && <path d="M8 3v10" />}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}

// The usual arrow: black, outlined in white, tip at (5, 2).
function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width={ARROW}
      height={ARROW}
      className="drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.35)]"
    >
      <path
        d="M5 2v17.2l4.2-3.9 2.8 6.3 2.9-1.3-2.7-6.1 5.8-.2Z"
        fill="#000"
        stroke="#fff"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Pointing hand: white, outlined in black, fingertip at (10, 2).
function HandIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width={ARROW}
      height={ARROW}
      className="drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.35)]"
    >
      <path
        d="M8.5 3.5a1.5 1.5 0 0 1 3 0V10h.4V8.6a1.5 1.5 0 0 1 3 0V10h.4V9.4a1.5 1.5 0 0 1 3 0V11h.2a1.5 1.5 0 0 1 3 .2v3.6c0 3.7-2.7 6.7-6.4 6.7h-1.2c-2.1 0-4-1.1-5.1-2.8l-3.1-4.9a1.5 1.5 0 0 1 2.4-1.8l1.3 1.6Z"
        fill="#fff"
        stroke="#000"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}
