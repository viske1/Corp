"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { PROJECT_CONTENT } from "@/lib/projectContent";
import { TransitionLink } from "./PageTransition";

type ProjectCardProps = {
  name: string;
  description: string;
  // Short line shown under the name in the reading mode.
  tagline?: string;
  // Suffix of the assets in /public/img: bg_app_<slug>.jpg, img_icon_<slug>.png
  slug: string;
  href?: string;
};

// Same curve as the DropdownInterface mask wipe (--wipe-easing).
const easing = "ease-[cubic-bezier(0.28,0.49,0.02,1.01)]";
const EASING = "cubic-bezier(0.28, 0.49, 0.02, 1.01)";

// Reading mode: after hovering this long, the card grows and shows the
// project's written content; the text then starts scrolling on its own
// after the same delay, slowly, until the reader scrolls it themselves.
const READ_DELAY = 5000;
const AUTOSCROLL_DELAY = 5000;
const AUTOSCROLL_SPEED = 18; // px per second
const READING_HEIGHT = 440;

// Hover: the text rises 12px while the actions, tucked right under it,
// drop 12px — fading and unblurring one after the other (the second 100ms
// later), with no delay on the way out so they leave together. On top of
// that, the whole group shifts up 20px — half of what it gains below the
// text (24px gap + 40px buttons, minus the text's own 12px rise) — so it
// stays centred in the card.
const textRise = `transition-transform duration-500 ${easing} group-hover:-translate-y-8 group-focus-within:-translate-y-8`;
const actionsShift = `transition-transform duration-500 ${easing} group-hover:-translate-y-5 group-focus-within:-translate-y-5`;

const actionReveal = `
  opacity-0 translate-y-0 blur-[4px]
  group-hover:opacity-100 group-hover:translate-y-3 group-hover:blur-none
  group-focus-within:opacity-100 group-focus-within:translate-y-3 group-focus-within:blur-none
  transition-[opacity,translate,filter] duration-500 ${easing}
`;

// Reading mode only makes sense with a pointer that hovers and enough room
// for the two columns.
const READING_QUERY = "(hover: hover) and (min-width: 1024px)";
const subscribeReading = (onChange: () => void) => {
  const mq = window.matchMedia(READING_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const canReadNow = () => window.matchMedia(READING_QUERY).matches;

function LectureButton({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={`Lecture — ${name}`}
      className={`${className} inline-flex items-center justify-center w-8 h-8 rounded-full bg-white cursor-pointer`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/CorpIcon/lecture.svg"
        alt=""
        className="w-4 h-4 [filter:brightness(0)]"
      />
    </button>
  );
}

function DiscoverLink({
  href,
  className = "",
}: {
  href: string;
  className?: string;
}) {
  return (
    <TransitionLink
      href={href}
      className={`${className} inline-flex items-center gap-2 h-8 pl-3 pr-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-white text-[13px] font-semibold tracking-[-0.2px] whitespace-nowrap`}
    >
      Découvrir
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/CorpIcon/arrow_upward_alt.svg"
        alt=""
        className="w-4 h-4 [filter:brightness(0)_invert(1)]"
      />
    </TransitionLink>
  );
}

// Full-width horizontal project card: title + description on the left, app
// icon on the right. Background = radial gradient + app texture at 25%, with
// an inner shadow and a black fade over the bottom half. On hover the text
// rises and two actions appear beneath it; after a long hover the card turns
// into a reading view of the project.
export function ProjectCard({
  name,
  description,
  tagline,
  slug,
  href,
}: ProjectCardProps) {
  const sections = PROJECT_CONTENT[slug] ?? [];
  const canRead =
    useSyncExternalStore(subscribeReading, canReadNow, () => false) &&
    sections.length > 0;
  const [reading, setReading] = useState(false);
  const readTimer = useRef<number | null>(null);

  // The base layout's own height, so the card can animate between it and
  // the reading height (height can't transition from `auto`).
  const baseRef = useRef<HTMLDivElement>(null);
  const [baseHeight, setBaseHeight] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = baseRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setBaseHeight(entry.borderBoxSize[0].blockSize),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const clearReadTimer = () => {
    if (readTimer.current !== null) window.clearTimeout(readTimer.current);
    readTimer.current = null;
  };

  const handleEnter = () => {
    if (!canRead) return;
    clearReadTimer();
    readTimer.current = window.setTimeout(() => setReading(true), READ_DELAY);
  };

  const handleLeave = () => {
    clearReadTimer();
    setReading(false);
  };

  useEffect(() => clearReadTimer, []);

  // Auto-scroll of the reading column, stopped for good by any manual input.
  const scrollerRef = useRef<HTMLDivElement>(null);
  const autoStopped = useRef(false);
  const stopAutoScroll = useCallback(() => {
    autoStopped.current = true;
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    if (!reading) {
      // Back to the top once the reading view has faded out.
      const reset = window.setTimeout(() => {
        el.scrollTop = 0;
        autoStopped.current = false;
      }, 500);
      return () => window.clearTimeout(reset);
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let last = 0;
    let position = el.scrollTop;
    const step = (now: number) => {
      if (autoStopped.current) return;
      if (last) position += ((now - last) / 1000) * AUTOSCROLL_SPEED;
      last = now;
      el.scrollTop = position;
      if (position < el.scrollHeight - el.clientHeight) {
        frame = requestAnimationFrame(step);
      }
    };
    const start = window.setTimeout(() => {
      frame = requestAnimationFrame(step);
    }, AUTOSCROLL_DELAY);

    return () => {
      window.clearTimeout(start);
      cancelAnimationFrame(frame);
    };
  }, [reading]);

  return (
    <div
      className="group relative isolate overflow-hidden rounded-[40px] sm:rounded-[52px] lg:-mx-20 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.5)]"
      data-reading={reading}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      style={{
        background:
          "radial-gradient(circle at center, #141414 0%, #000000 100%)",
        height: reading ? READING_HEIGHT : (baseHeight ?? undefined),
        transition: `height 700ms ${EASING}`,
      }}
    >
      <Image
        src={`/img/bg_app_${slug}.jpg`}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 832px"
        className="-z-10 object-cover opacity-25 transition-transform duration-700 group-hover:scale-105"
      />

      {/* Background layers, all under the content: inner shadow, a black
          fade over the bottom half and, in reading mode, a right-to-left
          fade over the whole card behind the text column. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_4px_60px_0_rgba(0,0,0,0.45)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
        style={{
          background:
            "linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          background:
            "linear-gradient(to left, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 100%)",
          opacity: reading ? 1 : 0,
        }}
      />

      {/* The whole card opens the project; the actions sit above this link. */}
      {href && (
        <TransitionLink
          href={href}
          aria-label={`Voir le projet ${name}`}
          className="absolute inset-0 z-10 rounded-[inherit]"
        />
      )}

      {/* Base layout. It stays in the flow (and gives the card its height)
          but fades out in reading mode. */}
      <div
        ref={baseRef}
        aria-hidden={reading}
        className={`flex items-center justify-between gap-20 sm:gap-20 p-8 sm:p-12 lg:px-20 transition-[opacity,filter] duration-300 ${
          reading ? "opacity-0 blur-[6px] pointer-events-none" : "opacity-100"
        }`}
      >
        {/* Text and actions are siblings rather than nested, so the actions
            can sit above the card link. This wrapper creates no stacking
            context. */}
        <div className="relative min-w-0">
          <div
            className={`relative flex flex-col gap-2 pointer-events-none ${textRise}`}
          >
            <h3 className="text-white text-[32px] leading-[1.1] font-semibold tracking-[-1px]">
              {name}
            </h3>
            <p className="text-white/60 text-[14px] leading-[1.45] font-medium tracking-[-0.3px]">
              {description}
            </p>
          </div>

          <div
            className={`absolute left-0 top-full z-40 flex items-center gap-2 ${actionsShift}`}
          >
            <LectureButton name={name} className={actionReveal} />
            {href && (
              <DiscoverLink
                href={href}
                className={`${actionReveal} group-hover:delay-100 group-focus-within:delay-100`}
              />
            )}
          </div>
        </div>

        <Image
          src={`/img/img_icon_${slug}.png`}
          alt={`Icône ${name}`}
          width={128}
          height={128}
          className="relative pointer-events-none shrink-0 w-20 h-20 sm:w-32 sm:h-32 drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)]"
        />
      </div>

      {/* Reading mode: identity and actions on the left third, the project's
          written content on the right, readable and scrollable. */}
      {canRead && (
        <div
          aria-hidden={!reading}
          className={`absolute inset-0 z-20 grid grid-cols-[1fr_2fr] gap-12 px-12 transition-[opacity,filter] duration-500 ${
            reading
              ? "opacity-100 blur-none delay-200"
              : "opacity-0 blur-[6px] pointer-events-none"
          }`}
        >
          <div className="flex flex-col justify-center gap-6 min-w-0">
            <Image
              src={`/img/img_icon_${slug}.png`}
              alt=""
              width={88}
              height={88}
              className="w-[88px] h-[88px] drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)]"
            />
            <div className="flex flex-col gap-2">
              <h3 className="text-white text-[32px] leading-[1.1] font-semibold tracking-[-1px]">
                {name}
              </h3>
              {(tagline ?? description) && (
                <p className="text-white/60 text-[14px] leading-[1.45] font-medium tracking-[-0.3px]">
                  {tagline ?? description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <LectureButton name={name} />
              {href && <DiscoverLink href={href} />}
            </div>
          </div>

          <div
            ref={scrollerRef}
            tabIndex={reading ? 0 : -1}
            onWheel={stopAutoScroll}
            onTouchStart={stopAutoScroll}
            onPointerDown={stopAutoScroll}
            onKeyDown={stopAutoScroll}
            className="h-full overflow-y-auto overscroll-y-contain py-12 pr-4 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_bottom,transparent,#000_48px,#000_calc(100%-64px),transparent)]"
          >
            <div className="flex flex-col gap-10">
              {sections.map((s) => (
                <section key={s.id} className="flex flex-col gap-4">
                  <h4 className="text-white text-[20px] font-medium tracking-[-0.5px]">
                    {s.title}
                  </h4>
                  {s.body && (
                    <p className="text-white/60 text-[15px] leading-[1.6] font-medium tracking-[-0.3px]">
                      {s.body}
                    </p>
                  )}
                  {s.points?.map((p) => (
                    <div key={p.title} className="flex flex-col gap-1.5">
                      <h5 className="text-white/90 text-[15px] font-semibold tracking-[-0.3px]">
                        {p.title}
                      </h5>
                      <p className="text-white/60 text-[15px] leading-[1.6] font-medium tracking-[-0.3px]">
                        {p.body}
                      </p>
                    </div>
                  ))}
                </section>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
