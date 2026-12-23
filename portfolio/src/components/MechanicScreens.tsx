"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { playSound } from "@/lib/sound";

const smoothEasing = "cubic-bezier(0.22, 1, 0.36, 1)";
const line = "border-neutrallight-300 dark:border-white/[0.08]";
const PHONE_FADE = "linear-gradient(to bottom, #000 45%, transparent 100%)";
// Small screens shown under the main one; past that, a card of dots says
// there are more.
const MAX_THUMBS = 3;

// The screens of a mechanic: the first one big in a phone frame, a few
// small ones under it. Clicking any of them opens the viewer, where the
// arrow keys go through all of them.
export function MechanicScreens({
  screens,
  name,
}: {
  screens: string[];
  name: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [main, ...rest] = screens;
  const thumbs = rest.slice(0, MAX_THUMBS);
  const more = rest.length > MAX_THUMBS;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(0)}
        aria-label={`Agrandir — ${name}`}
        className={`reveal mt-10 w-[240px] sm:w-[280px] rounded-[44px] border-[1.5px] ${line} p-2 cursor-zoom-in transition-[scale] duration-300 hover:scale-[1.01]`}
        style={{ maskImage: PHONE_FADE }}
      >
        <div className="relative aspect-[1287/2796] rounded-[36px] overflow-hidden bg-neutrallight-200 dark:bg-neutraldark-200">
          <Image src={main} alt={name} fill sizes="280px" className="object-cover" />
        </div>
      </button>
      {thumbs.length > 0 && (
        <div className="reveal mt-6 flex gap-2">
          {thumbs.map((src, i) => (
            <Thumb key={src} onClick={() => setOpen(i + 1)} label={`Écran ${i + 2}`}>
              <Image src={src} alt="" fill sizes="56px" className="object-cover" />
            </Thumb>
          ))}
          {more && (
            <Thumb
              onClick={() => setOpen(MAX_THUMBS + 1)}
              label={`${rest.length - MAX_THUMBS} écrans de plus`}
            >
              <span className="absolute inset-0 flex items-center justify-center gap-[3px]">
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    className="w-[5px] h-[5px] rounded-full bg-neutrallight-600 dark:bg-neutraldark-600"
                  />
                ))}
              </span>
            </Thumb>
          )}
        </div>
      )}
      {open !== null && (
        <ScreenViewer
          screens={screens}
          name={name}
          start={open}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}

function Thumb({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="relative w-14 aspect-[1287/2796] rounded-[8px] overflow-hidden border border-neutrallight-300 dark:border-white/[0.12] bg-neutrallight-200 dark:bg-neutraldark-200 cursor-zoom-in transition-[scale,opacity] duration-200 hover:scale-[1.05] active:scale-[0.97]"
    >
      {children}
    </button>
  );
}

// Full-screen view of one screen. Up and down (keys or buttons) go to the
// previous or next screen of the same mechanic, wrapping around; Escape or a
// click outside closes it.
function ScreenViewer({
  screens,
  name,
  start,
  onClose,
}: {
  screens: string[];
  name: string;
  start: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(start);
  // Direction of the last move, for the screen to slide in from it.
  const [dir, setDir] = useState<1 | -1>(1);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => setShown(true)),
    );
    return () => cancelAnimationFrame(id);
  }, []);

  const close = () => {
    setShown(false);
    setTimeout(onClose, 300);
  };

  const go = (d: 1 | -1) => {
    playSound("swap_card_cv");
    setDir(d);
    setIndex((i) => (i + d + screens.length) % screens.length);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        go(-1);
      } else if (e.key === "Escape") {
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screens.length]);

  // No page scroll behind the viewer.
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
    };
  }, []);

  const appear = {
    opacity: shown ? 1 : 0,
    transition: `opacity 300ms ${smoothEasing}`,
  };
  const neighbours = [
    screens[(index + 1) % screens.length],
    screens[(index - 1 + screens.length) % screens.length],
  ];

  return createPortal(
    <div
      role="dialog"
      aria-modal
      aria-label={name}
      className="fixed inset-0 z-[100] flex items-center justify-center"
    >
      <div
        className="absolute inset-0 bg-white/60 dark:bg-black/60 cursor-zoom-out"
        onClick={close}
        style={{
          ...appear,
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
        }}
      />

      <div
        className="relative h-[min(86vh,880px)] aspect-[1287/2796] max-w-[calc(100vw-96px)]"
        style={{
          opacity: shown ? 1 : 0,
          transform: shown ? "scale(1)" : "scale(0.96)",
          transition: `opacity 300ms ${smoothEasing}, transform 500ms ${smoothEasing}`,
        }}
      >
        <div
          key={index}
          className="screen-swap absolute inset-0 rounded-[clamp(24px,5vh,48px)] overflow-hidden bg-neutrallight-200 dark:bg-neutraldark-200 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.5)]"
          style={{ "--swap-from": `${dir * 24}px` } as React.CSSProperties}
        >
          <Image
            src={screens[index]}
            alt={`${name} — écran ${index + 1}`}
            fill
            sizes="420px"
            className="object-cover"
            priority
          />
        </div>
        {/* Next and previous already loading, for an instant swap. */}
        {neighbours.map((src) => (
          <Image
            key={src}
            src={src}
            alt=""
            fill
            sizes="420px"
            loading="eager"
            className="invisible"
          />
        ))}
      </div>

      {screens.length > 1 && (
        <div
          className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 flex flex-col items-center gap-3"
          style={appear}
        >
          <NavButton label="Précédent" icon="arrow_upward" onClick={() => go(-1)} />
          <span className="font-sans font-semibold text-[11px] tabular-nums tracking-[-0.1px] text-neutrallight-700 dark:text-neutraldark-600">
            {index + 1}/{screens.length}
          </span>
          <NavButton label="Suivant" icon="arrow_downward" onClick={() => go(1)} />
        </div>
      )}
    </div>,
    document.body,
  );
}

function NavButton({
  label,
  icon,
  onClick,
}: {
  label: string;
  icon: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex items-center justify-center w-8 h-8 rounded-lg bg-neutrallight-200 dark:bg-buttondark-900/40 backdrop-blur-md cursor-pointer transition-[scale] duration-200 hover:scale-[1.06] active:scale-[0.95]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/CorpIcon/${icon}.svg`} alt="" className="w-4 h-4 custom-icon opacity-60" />
    </button>
  );
}
