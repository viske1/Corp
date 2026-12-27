"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { playSound } from "@/lib/sound";

const smoothEasing = "cubic-bezier(0.22, 1, 0.36, 1)";
// Small screens shown next to the main one; past that, a card of dots says
// there are more.
const MAX_THUMBS = 3;

// Grain laid over the card's image.
const NOISE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

// Frosted container holding the screens: light fill, soft white inner
// shadow and a blur of what's behind.
const GLASS =
  "bg-white/[0.26] shadow-[inset_0_0_2.9px_rgba(255,255,255,0.3)] backdrop-blur-[4px]";

// One mechanic in a card on the project's image: its main screen big, with
// a drop shadow, on one side; on the other its title and text, and the
// other screens at the bottom, against the big one. Clicking any screen
// opens the viewer, where the arrow keys go through all of them.
export function MechanicCard({
  title,
  body,
  screens,
  background,
  reverse = false,
}: {
  title: string;
  body?: string;
  screens: string[];
  // The project's image, as the card's background.
  background: string;
  // Big screen on the right instead of the left.
  reverse?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [main, ...rest] = screens;
  const thumbs = rest.slice(0, MAX_THUMBS);
  const more = rest.length > MAX_THUMBS;
  // The card has no colour of its own: its image is masked, showing most on
  // the screen's side and fading out progressively, with a radial hole in
  // the text's corner, so the page itself shows through there.
  const textSide = reverse ? "left" : "right";
  const mask = `linear-gradient(to top ${textSide}, #000 0%, rgb(0 0 0 / 0.6) 35%, rgb(0 0 0 / 0.2) 65%, transparent 90%), radial-gradient(ellipse 85% 110% at top ${textSide}, transparent 0%, rgb(0 0 0 / 0.3) 45%, #000 100%)`;

  return (
    <div className="reveal relative isolate overflow-hidden rounded-[40px] sm:rounded-[56px]">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          maskImage: mask,
          WebkitMaskImage: mask,
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }}
      >
        {/* Enlarged so the blur doesn't darken the edges. */}
        <Image
          src={background}
          alt=""
          fill
          sizes="1104px"
          className="object-cover saturate-[0.7] blur-[2px] scale-105"
        />
        {/* Grain, inside the mask so it fades out with the image. */}
        <div
          className="absolute inset-0 opacity-[0.35] mix-blend-overlay"
          style={{ backgroundImage: NOISE, backgroundSize: "200px" }}
        />
      </div>

      <div
        className={`flex flex-col gap-10 p-8 sm:p-12 lg:h-[640px] lg:p-14 lg:gap-8 ${
          reverse ? "lg:flex-row-reverse" : "lg:flex-row"
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen(0)}
          aria-label={`Agrandir — ${title}`}
          className={`group order-2 lg:order-none self-center lg:self-auto shrink-0 h-[460px] lg:h-full relative cursor-zoom-in p-3 rounded-[44px] ${GLASS}`}
        >
          <span className="relative block h-full aspect-[1287/2796] rounded-[32px] overflow-hidden shadow-[0_24px_48px_-16px_rgba(0,0,0,0.5)] transition-[opacity,scale] duration-300 group-hover:opacity-85 group-hover:scale-[0.99]">
            <Image src={main} alt={title} fill sizes="260px" className="object-cover" />
          </span>
          {/* Outer ring, drawn on hover: a thin border fading from white to
              grey, coming in with a blur, a fade and a slight scale up. */}
          <span
            aria-hidden
            className="pointer-events-none absolute -inset-3 rounded-[56px] p-px opacity-0 scale-[0.96] blur-[4px] transition-[opacity,scale,filter] duration-300 group-hover:opacity-100 group-hover:scale-100 group-hover:blur-none"
            style={{
              background:
                "linear-gradient(to bottom, rgb(255 255 255 / 0.12), rgb(153 153 153 / 0.12))",
              mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
              WebkitMask:
                "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
              maskComposite: "exclude",
              WebkitMaskComposite: "xor",
            }}
          />
        </button>

        <div
          className={`contents lg:flex flex-1 flex-col justify-between ${
            reverse ? "lg:items-end" : "lg:items-start"
          }`}
        >
          <div
            className={`order-1 lg:order-none max-w-[480px] flex flex-col gap-4 lg:pt-6 ${
              reverse ? "lg:mr-16" : "lg:ml-16"
            }`}
          >
            <h3 className="text-[28px] sm:text-[34px] leading-[1.1] font-semibold tracking-[-0.8px] text-neutrallight-900 dark:text-white">
              {title}
            </h3>
            {body && (
              <p className="font-sans font-medium text-[15px] sm:text-[16px] leading-[1.55] tracking-[-0.2px] text-neutrallight-700 dark:text-white/60">
                {body}
              </p>
            )}
          </div>

          {thumbs.length > 0 && (
            <div className={`order-3 lg:order-none self-center lg:self-auto flex gap-4 p-5 rounded-[31px] ${GLASS}`}>
              {thumbs.map((src, i) => (
                <Thumb key={src} onClick={() => setOpen(i + 1)} label={`Écran ${i + 2}`}>
                  <Image src={src} alt="" fill sizes="72px" className="object-cover" />
                </Thumb>
              ))}
              {more && (
                <Thumb
                  flat
                  onClick={() => setOpen(MAX_THUMBS + 1)}
                  label={`${rest.length - MAX_THUMBS} écrans de plus`}
                >
                  <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-white/45">
                    <svg
                      viewBox="0 0 24 24"
                      width="22"
                      height="22"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </Thumb>
              )}
            </div>
          )}
        </div>
      </div>

      {open !== null && (
        <ScreenViewer
          screens={screens}
          name={title}
          start={open}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}

function Thumb({
  children,
  onClick,
  label,
  flat = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  // No drop shadow (the "more screens" card).
  flat?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`relative w-[60px] sm:w-[72px] aspect-[1287/2796] rounded-[11px] overflow-hidden bg-white/5 cursor-zoom-in transition-[opacity,scale] duration-200 hover:opacity-85 hover:scale-[0.97] ${
        flat ? "" : "shadow-[0_10px_24px_-6px_rgba(0,0,0,0.55),0_2px_6px_rgba(0,0,0,0.25)]"
      }`}
    >
      {children}
    </button>
  );
}

// Blur layers following the wipe's edge: how blurry, and how far (in % of
// the mask, either side of the edge's middle) each one reaches.
const WIPE_BLUR = [
  { blur: 3, band: 20 },
  { blur: 8, band: 13 },
  { blur: 16, band: 7 },
];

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
  // The screen shown, and the one it replaces while the wipe plays (none
  // on opening); `swap` counts the moves, to restart the wipe on each.
  const [{ index, leaving, swap }, setView] = useState<{
    index: number;
    leaving: number | null;
    swap: number;
  }>({ index: start, leaving: null, swap: 0 });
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
    setView((v) => ({
      index: (v.index + d + screens.length) % screens.length,
      leaving: v.index,
      swap: v.swap + 1,
    }));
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
        {/* Each move wipes the screen downwards: the old one is masked away
            from the top while the new one is unveiled from the top just
            behind it, the frame showing for a moment in between, like a veil
            passing over. */}
        <div className="absolute inset-0 rounded-[clamp(24px,5vh,48px)] overflow-hidden bg-neutrallight-200 dark:bg-neutraldark-200 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.5)]">
          {leaving !== null && (
            <div
              key={`out-${swap}`}
              className="screen-wipe-out absolute inset-0"
            >
              <Image
                src={screens[leaving]}
                alt=""
                fill
                sizes="420px"
                className="object-cover"
              />
            </div>
          )}
          <div
            key={`in-${swap}`}
            className={`absolute inset-0 ${swap > 0 ? "screen-wipe-in" : ""}`}
            // The new screen is the last to finish: the old one goes then.
            onAnimationEnd={(e) => {
              if (e.target !== e.currentTarget) return;
              setView((v) => (v.swap === swap ? { ...v, leaving: null } : v));
            }}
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
          {/* Progressive blur travelling with the edge, between the old and
              the new screen: stacked bands, the blurrier the narrower,
              centred on it. */}
          {leaving !== null &&
            WIPE_BLUR.map(({ blur, band }) => (
              <div
                key={`blur-${swap}-${blur}`}
                aria-hidden
                className="screen-wipe-blur absolute inset-x-0 top-0"
                style={{
                  backdropFilter: `blur(${blur}px)`,
                  WebkitBackdropFilter: `blur(${blur}px)`,
                  maskImage: `linear-gradient(168deg, transparent ${50 - band}%, #000 50%, transparent ${50 + band}%)`,
                }}
              />
            ))}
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
