"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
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

// Screens are phone captures (portrait) or desktop ones (landscape).
export type ScreenFormat = "portrait" | "landscape";
const ASPECT: Record<ScreenFormat, string> = {
  portrait: "aspect-[1287/2796]",
  landscape: "aspect-[3456/1914]",
};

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
  format = "portrait",
}: {
  title: string;
  body?: string;
  screens: string[];
  // The project's image, as the card's background.
  background: string;
  // Big screen on the right instead of the left.
  reverse?: boolean;
  format?: ScreenFormat;
}) {
  const landscape = format === "landscape";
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
        // A phone screen takes the card's full height; a desktop one, half
        // its width, centred in a lower card.
        className={`flex flex-col gap-10 p-8 sm:p-12 lg:p-14 lg:gap-8 ${
          landscape ? "lg:h-[520px]" : "lg:h-[640px]"
        } ${reverse ? "lg:flex-row-reverse" : "lg:flex-row"}`}
      >
        <button
          type="button"
          onClick={() => setOpen(0)}
          aria-label={`Agrandir — ${title}`}
          data-cursor="zoom-in"
          className={`group order-2 lg:order-none shrink-0 relative cursor-zoom-in pointer-fine:cursor-none p-3 ${GLASS} ${
            landscape
              ? "w-full lg:w-1/2 self-center rounded-[28px]"
              : "h-[460px] lg:h-full self-center lg:self-auto rounded-[44px]"
          }`}
        >
          <span
            className={`relative block overflow-hidden shadow-[0_24px_48px_-16px_rgba(0,0,0,0.5)] transition-[opacity,scale] duration-300 group-hover:opacity-85 group-hover:scale-[0.99] ${ASPECT[format]} ${
              landscape ? "w-full rounded-[16px]" : "h-full rounded-[32px]"
            }`}
          >
            <Image
              src={main}
              alt={title}
              fill
              sizes={landscape ? "(max-width: 1024px) 100vw, 480px" : "260px"}
              className="object-cover"
            />
          </span>
          {/* Outer ring, drawn on hover: a thin border fading from white to
              grey, coming in with a blur, a fade and a slight scale up. */}
          <span
            aria-hidden
            className={`pointer-events-none absolute -inset-3 ${landscape ? "rounded-[40px]" : "rounded-[56px]"} p-px opacity-0 scale-[0.96] blur-[4px] transition-[opacity,scale,filter] duration-300 group-hover:opacity-100 group-hover:scale-100 group-hover:blur-none`}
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
                <Thumb
                  key={src}
                  format={format}
                  onClick={() => setOpen(i + 1)}
                  label={`Écran ${i + 2}`}
                >
                  <Image src={src} alt="" fill sizes="88px" className="object-cover" />
                </Thumb>
              ))}
              {more && (
                <Thumb
                  flat
                  format={format}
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
          format={format}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}

// Every screen of the project in a grid; clicking one opens the viewer,
// where the arrow keys go through all of them.
export function ScreensGrid({
  screens,
  name,
  format = "portrait",
}: {
  screens: string[];
  name: string;
  format?: ScreenFormat;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const landscape = format === "landscape";

  return (
    <>
      <div
        className={`mt-12 sm:mt-16 grid gap-3 ${
          landscape ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-4"
        }`}
      >
        {screens.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`Agrandir l'écran ${name} ${i + 1}`}
            data-cursor="zoom-in"
            className={`reveal relative ${ASPECT[format]} ${landscape ? "rounded-lg" : "rounded-xl"} overflow-hidden bg-neutrallight-200 dark:bg-neutraldark-200 cursor-zoom-in pointer-fine:cursor-none transition-[opacity,scale] duration-200 hover:opacity-85 hover:scale-[0.98]`}
          >
            <Image
              src={src}
              alt={`Écran ${name} ${i + 1}`}
              fill
              className="object-cover"
              sizes={
                landscape
                  ? "(max-width: 640px) 100vw, 450px"
                  : "(max-width: 640px) 50vw, 220px"
              }
            />
          </button>
        ))}
      </div>
      {open !== null && (
        <ScreenViewer
          screens={screens}
          name={name}
          start={open}
          format={format}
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
  flat = false,
  format,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  // No drop shadow (the "more screens" card).
  flat?: boolean;
  format: ScreenFormat;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      data-cursor="zoom-in"
      className={`relative ${ASPECT[format]} ${
        format === "landscape" ? "w-[64px] sm:w-[84px]" : "w-[60px] sm:w-[72px]"
      } rounded-[11px] overflow-hidden bg-white/5 cursor-zoom-in pointer-fine:cursor-none transition-[opacity,scale] duration-200 hover:opacity-85 hover:scale-[0.97] ${
        flat ? "" : "shadow-[0_10px_24px_-6px_rgba(0,0,0,0.55),0_2px_6px_rgba(0,0,0,0.25)]"
      }`}
    >
      {children}
    </button>
  );
}

// Gap between the wipes of the three screens.
const WIPE_STAGGER = 70;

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
  format,
  onClose,
}: {
  screens: string[];
  name: string;
  start: number;
  format: ScreenFormat;
  onClose: () => void;
}) {
  const landscape = format === "landscape";
  // One size for every copy of a screen (main, sides, preloads), so each is
  // fetched only once.
  const imageSizes = landscape ? "(max-width: 1440px) 90vw, 1280px" : "420px";
  // The screen shown, and the one it replaces while the wipes play (none
  // on opening); `swap` counts the moves, to restart the wipes on each, and
  // `dir` is the way of the last one.
  const [{ index, leaving, swap, dir }, setView] = useState<{
    index: number;
    leaving: number | null;
    swap: number;
    dir: 1 | -1;
  }>({ index: start, leaving: null, swap: 0, dir: 1 });

  // The old screens go once the main screen's new one is fully unveiled:
  // it ends after every old screen has been wiped away (sides included).
  const wipeDone = () =>
    setView((v) => (v.swap === swap ? { ...v, leaving: null } : v));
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

  // Up stops at the first screen (there's nothing before it); down from the
  // last one goes back to the start.
  const indexRef = useRef(index);
  indexRef.current = index;
  const go = (d: 1 | -1) => {
    if (d === -1 && indexRef.current === 0) return;
    playSound("swap_card_cv");
    setView((v) => ({
      index: (v.index + d + screens.length) % screens.length,
      leaving: v.index,
      swap: v.swap + 1,
      dir: d,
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
  // Screens two steps away either way, already loading so that the next
  // move (main screen and both sides) has them at hand.
  const nearby = [-2, 2]
    .map((o) => index + o)
    .filter((i) => i >= 0 && i < screens.length)
    .map((i) => screens[i]);

  // The wipes run across the three screens towards where we're going (next:
  // right, middle, left; previous: left, middle, right), a few ms apart.
  const order = dir === 1 ? ["right", "main", "left"] : ["left", "main", "right"];
  const wipeDelay = (slot: string) =>
    ({ "--wipe-delay": `${order.indexOf(slot) * WIPE_STAGGER}ms` }) as React.CSSProperties;

  // What each side shows around a given screen: the one before it (nothing
  // before the first), the one after it, or past the last a card to go back
  // to the start.
  const screenLayer = (i: number, alt?: string): Layer => ({
    key: screens[i],
    node: <ScreenImage src={screens[i]} alt={alt} sizes={imageSizes} />,
  });
  const leftOf = (i: number): Layer => (i > 0 ? screenLayer(i - 1) : null);
  const rightOf = (i: number): Layer =>
    i < screens.length - 1
      ? screenLayer(i + 1)
      : { key: "back", node: <BackToStart /> };

  return createPortal(
    <div
      role="dialog"
      aria-modal
      aria-label={name}
      className="fixed inset-0 z-[100] flex items-center justify-center"
    >
      <div
        // Fully opaque: nothing of the page shows behind the screens.
        data-cursor="zoom-out"
        className="absolute inset-0 bg-white dark:bg-black cursor-zoom-out pointer-fine:cursor-none"
        onClick={close}
        style={appear}
      />

      <div
        // A phone screen is sized by the window's height; a desktop one by
        // its width, as long as it fits the height too.
        className={`relative ${ASPECT[format]} ${
          landscape ? "" : "h-[calc(min(86vh,880px)-80px)] max-w-[calc(100vw-96px)]"
        }`}
        style={{
          ...(landscape && {
            width: "min(calc(100vw - 160px), 1280px, calc((100vh - 200px) * 1.806))",
          }),
          ...wipeDelay("main"),
          opacity: shown ? 1 : 0,
          transform: shown ? "scale(1)" : "scale(0.96)",
          transition: `opacity 300ms ${smoothEasing}, transform 500ms ${smoothEasing}`,
        }}
      >
        {/* The screens on either side change with the same wipe as the main
            one, tilted the other way and without its blur. Phone screens
            only: a desktop one leaves no room beside it. */}
        {!landscape && screens.length > 1 && (leftOf(index) || (leaving !== null && leftOf(leaving))) && (
          <SidePreview
            side="left"
            onClick={index > 0 ? () => go(-1) : undefined}
            label="Écran précédent"
            style={wipeDelay("left")}
          >
            <WipeLayers
              swap={swap}
              before={leaving !== null ? leftOf(leaving) : null}
              after={leftOf(index)}
              tilt="mirror"
            />
          </SidePreview>
        )}
        {!landscape && screens.length > 1 && (
          <SidePreview
            side="right"
            onClick={() => go(1)}
            label={index < screens.length - 1 ? "Écran suivant" : "Revenir au début"}
            style={wipeDelay("right")}
          >
            <WipeLayers
              swap={swap}
              before={leaving !== null ? rightOf(leaving) : null}
              after={rightOf(index)}
              tilt="mirror"
            />
          </SidePreview>
        )}

        {/* Where we are, story style: one bar per screen, the ones seen
            full, the current one filling up, the next ones faint. Each bar
            is at most 20px wide and they shrink when there are too many
            to fit the screen's width. */}
        {screens.length > 1 && (
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-full mb-5 flex justify-center gap-1.5"
          >
            {screens.map((src, i) => (
              <span
                key={src}
                className="relative flex-1 min-w-0 max-w-5 h-1 rounded-full overflow-hidden bg-black/15 dark:bg-white/20"
              >
                {i <= index && (
                  <span
                    key={i === index ? `now-${swap}` : "seen"}
                    className={`absolute inset-0 rounded-full bg-neutrallight-900 dark:bg-white origin-left ${
                      i === index ? "story-fill" : ""
                    }`}
                  />
                )}
              </span>
            ))}
          </div>
        )}

        {/* Each move wipes the screen downwards: the old one is masked away
            from the top while the new one is unveiled from the top just
            behind it, the frame showing for a moment in between, like a veil
            passing over. */}
        {/* Cut by a clip-path rather than overflow alone: Chrome lets the
            tall blur bands' backdrop filter spill out of a rounded overflow
            clip (over the side screens, below the frame). The clip-path
            also keeps what they blur to the screens in this frame. */}
        <div
          className="absolute inset-0 overflow-hidden bg-neutrallight-200 dark:bg-neutraldark-200"
          style={{ clipPath: `inset(0 round ${landscape ? "16px" : "clamp(24px, 5vh, 48px)"})` }}
        >
          <WipeLayers
            swap={swap}
            before={leaving !== null ? screenLayer(leaving) : null}
            after={screenLayer(index, `${name} — écran ${index + 1}`)}
            onDone={wipeDone}
          />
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
        {nearby.map((src) => (
          <Image
            key={src}
            src={src}
            alt=""
            fill
            sizes={imageSizes}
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

// Fade of the side screens: visible at the top, dying out towards the
// bottom and its corners.
const SIDE_FADE =
  "radial-gradient(130% 100% at 50% 0%, #000 30%, rgb(0 0 0 / 0.5) 60%, transparent 90%)";

// A smaller, faded screen beside the main one, sitting on the same bottom
// line. Only on wide screens, where there's room for it.
function SidePreview({
  side,
  onClick,
  label,
  style,
  children,
}: {
  side: "left" | "right";
  // None while the side is only wiping its old screen away.
  onClick?: () => void;
  label: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      aria-label={label}
      className={`hidden lg:block absolute bottom-0 h-3/4 aspect-[1287/2796] rounded-[clamp(18px,4vh,36px)] overflow-hidden opacity-40 cursor-pointer disabled:cursor-default transition-opacity duration-300 enabled:hover:opacity-60 ${
        side === "left" ? "right-full mr-16" : "left-full ml-16"
      }`}
      style={{ ...style, maskImage: SIDE_FADE, WebkitMaskImage: SIDE_FADE }}
    >
      {children}
    </button>
  );
}

type Layer = { key: string; node: React.ReactNode } | null;

// A screen and the one it replaces, the old one wiped away and the new one
// unveiled behind it (on opening, the new one simply shows). The wipe starts
// after the --wipe-delay set on an ancestor. Layers are keyed by what they
// show, so the screen on display is the very element that then leaves (its
// class, and so its animation, changing): a freshly mounted copy would be
// blank for a few frames, the time to draw its image.
function WipeLayers({
  swap,
  before,
  after,
  tilt = "main",
  onDone,
}: {
  swap: number;
  before: Layer;
  after: Layer;
  // The side screens' veil leans the other way.
  tilt?: "main" | "mirror";
  // Called when the new screen is fully unveiled.
  onDone?: () => void;
}) {
  const mirror = tilt === "mirror" ? "screen-wipe-mirror" : "";
  return (
    <>
      {before && before.key !== after?.key && (
        <div key={before.key} className={`screen-wipe-out absolute inset-0 ${mirror}`}>
          {before.node}
        </div>
      )}
      {after && (
        <div
          key={after.key}
          className={`absolute inset-0 ${swap > 0 ? `screen-wipe-in ${mirror}` : ""}`}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget && e.animationName === "screenWipeIn") onDone?.();
          }}
        >
          {after.node}
        </div>
      )}
    </>
  );
}

function ScreenImage({
  src,
  alt = "",
  sizes,
}: {
  src: string;
  alt?: string;
  sizes: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading="eager"
      className="object-cover"
    />
  );
}

// Shown on the right of the last screen: going on starts over.
function BackToStart() {
  return (
    <span className="absolute inset-0 flex items-center justify-center bg-neutrallight-300 dark:bg-neutraldark-300 text-neutrallight-900 dark:text-white">
      <svg
        viewBox="0 0 24 24"
        width="44"
        height="44"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M9 14 4 9l5-5" />
        <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
      </svg>
    </span>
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
