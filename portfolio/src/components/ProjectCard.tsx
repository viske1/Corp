"use client";

import Image from "next/image";
import {
  CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { PROJECT_CONTENT } from "@/lib/projectContent";
import { playSound } from "@/lib/sound";
import {
  SpeechStatus,
  useProjectSpeech,
  warmSpeech,
} from "@/lib/useProjectSpeech";
import { SpinnerLoader } from "./SpinnerLoader";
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
// after a few seconds of reading, slowly, until the reader scrolls it
// themselves. Switching layouts, the outgoing one shrinks, fades and blurs
// out as a whole; the incoming one's elements drop in one after the other
// (globals.css, `.card-layer`).
const READ_DELAY = 3500;
const LEAVE_GRACE = 1000;
const AUTOSCROLL_DELAY = 5000;
const AUTOSCROLL_SPEED = 18; // px per second
const READING_HEIGHT = 440;

// Hover: the text rises 12px while the actions, tucked right under it,
// drop 12px — fading and unblurring one after the other (the second 100ms
// later), with no delay on the way out so they leave together. On top of
// that, the whole group shifts up 16px — half of what it gains below the
// text (24px gap + 32px buttons, minus the text's own 12px rise) — so it
// stays centred in the card.
const textRise = `transition-transform duration-500 ${easing} group-hover:-translate-y-7 group-focus-within:-translate-y-7`;
const actionsShift = `transition-transform duration-500 ${easing} group-hover:-translate-y-4 group-focus-within:-translate-y-4`;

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

const PauseIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden
  >
    <rect x="6" y="4.5" width="4" height="15" rx="1.5" />
    <rect x="14" y="4.5" width="4" height="15" rx="1.5" />
  </svg>
);

// Read-aloud toggle: listen, pause, resume. Shows a spinner while the next
// bit of speech is being generated.
function LectureButton({
  name,
  status,
  onToggle,
  className = "",
}: {
  name: string;
  status: SpeechStatus;
  onToggle: () => void;
  className?: string;
}) {
  const speaking = status === "playing" || status === "loading";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={speaking}
      aria-label={
        speaking
          ? `Mettre en pause la lecture de ${name}`
          : status === "paused"
            ? `Reprendre la lecture de ${name}`
            : `Écouter la présentation de ${name}`
      }
      title={status === "error" ? "La lecture a échoué, réessayer" : undefined}
      className={`${className} inline-flex items-center justify-center w-8 h-8 rounded-full bg-white text-black cursor-pointer`}
    >
      {status === "loading" ? (
        <SpinnerLoader size="sm" colorScheme="neutral" />
      ) : status === "playing" ? (
        <PauseIcon />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/CorpIcon/lecture.svg"
          alt=""
          className="w-4 h-4 [filter:brightness(0)]"
        />
      )}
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
      className={`${className} inline-flex items-center gap-2 h-8 pl-3 pr-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-white text-[13px] font-semibold tracking-[-0.2px] whitespace-nowrap backdrop-blur-sm`}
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
  const speech = useProjectSpeech(slug);
  // While the project is being read aloud, the reading view stays open even
  // if the pointer leaves the card.
  const speaking = speech.status === "playing" || speech.status === "loading";
  const hovered = useRef(false);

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

  // Leaving the card while reading only closes the reading view after a
  // grace period: a pointer that slips out and comes back within it keeps
  // the view as it is.
  const leaveTimer = useRef<number | null>(null);

  const clearTimers = () => {
    if (readTimer.current !== null) window.clearTimeout(readTimer.current);
    if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
    readTimer.current = null;
    leaveTimer.current = null;
  };

  // Closing the reading view doesn't stop a paused reading: it stays in
  // the bottom-bar player, to be resumed from there.
  const scheduleClose = useCallback(() => {
    if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => {
      leaveTimer.current = null;
      setReading(false);
    }, LEAVE_GRACE);
  }, []);

  const handleEnter = () => {
    hovered.current = true;
    playSound("hover_card_project_2");
    if (!canRead) return;
    clearTimers();
    if (reading) return;
    readTimer.current = window.setTimeout(() => setReading(true), READ_DELAY);
  };

  const handleLeave = () => {
    hovered.current = false;
    clearTimers();
    if (reading && !speaking) scheduleClose();
  };

  useEffect(() => clearTimers, []);

  // The reading view hints at listening: get its first bit ready.
  useEffect(() => {
    if (reading) warmSpeech(slug);
  }, [reading, slug]);

  // Reading paused or finished with the pointer already gone: close as if
  // it had just left.
  useEffect(() => {
    if (reading && !speaking && !hovered.current) scheduleClose();
  }, [reading, speaking, scheduleClose]);

  // Listening opens the reading view straight away, so the text being read
  // is in front of the reader.
  const handleLecture = () => {
    clearTimers();
    if (canRead && !reading) setReading(true);
    stopAutoScroll();
    speech.toggle();
  };

  // Auto-scroll of the reading column, stopped for good by any manual input
  // or by reading aloud, which scrolls to each section as it's read.
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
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

  useEffect(() => {
    const scroller = scrollerRef.current;
    const target = sectionRefs.current[speech.section];
    if (!reading || !scroller || !target) return;
    stopAutoScroll();
    scroller.scrollTo({ top: target.offsetTop - 48, behavior: "smooth" });
  }, [reading, speech.section, stopAutoScroll]);

  // Cascade order of the incoming elements (`--i`).
  const order = (i: number) => ({ "--i": i }) as CSSProperties;
  // Outgoing layout: shrinks, fades and blurs out as one. The incoming one
  // is shown at once (its elements cascade in), hence no transition then.
  // No scale/filter while shown: they'd create a stacking context and trap
  // the hover actions under the card link.
  const layer = (active: boolean) =>
    active
      ? "opacity-100 duration-0"
      : `opacity-0 scale-[0.96] blur-[6px] pointer-events-none duration-300 ${easing}`;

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
        data-active={!reading}
        className={`card-layer flex items-center justify-between gap-20 sm:gap-20 p-8 sm:p-12 lg:px-20 transition-[opacity,scale,filter] ${layer(
          !reading,
        )}`}
      >
        {/* Text and actions are siblings rather than nested, so the actions
            can sit above the card link. This wrapper creates no stacking
            context. */}
        <div className="relative min-w-0">
          <div
            className={`relative flex flex-col gap-2 pointer-events-none ${textRise}`}
          >
            <h3
              className="card-item text-white text-[32px] leading-[1.1] font-semibold tracking-[-1px]"
              style={order(0)}
            >
              {name}
            </h3>
            <p
              className="card-item text-white/60 text-[14px] leading-[1.45] font-medium tracking-[-0.3px]"
              style={order(1)}
            >
              {description}
            </p>
          </div>

          {/* The cascade wrapper sits inside the shifted one: both move
              with `translate`, so they can't share an element. */}
          <div className={`absolute left-0 top-full z-40 ${actionsShift}`}>
            <div className="card-item flex items-center gap-2" style={order(2)}>
              <LectureButton
                name={name}
                status={speech.status}
                onToggle={handleLecture}
                className={actionReveal}
              />
              {href && (
                <DiscoverLink
                  href={href}
                  className={`${actionReveal} group-hover:delay-100 group-focus-within:delay-100`}
                />
              )}
            </div>
          </div>
        </div>

        {/* Wrapped so the animated blur doesn't replace the icon's
            drop-shadow filter. */}
        <div className="card-item relative shrink-0" style={order(3)}>
          <Image
            src={`/img/img_icon_${slug}.png`}
            alt={`Icône ${name}`}
            width={128}
            height={128}
            className="pointer-events-none w-20 h-20 sm:w-32 sm:h-32 drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)]"
          />
        </div>
      </div>

      {/* Reading mode: identity and actions on the left third, the project's
          written content on the right, readable and scrollable. */}
      {canRead && (
        <div
          aria-hidden={!reading}
          data-active={reading}
          className={`card-layer absolute inset-0 z-20 grid grid-cols-[1fr_2fr] gap-12 px-12 transition-[opacity,scale,filter] ${layer(
            reading,
          )}`}
        >
          <div className="flex flex-col justify-center gap-6 min-w-0">
            <div className="card-item" style={order(0)}>
              <Image
                src={`/img/img_icon_${slug}.png`}
                alt=""
                width={88}
                height={88}
                className="w-[88px] h-[88px] drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)]"
              />
            </div>
            <div className="flex flex-col gap-2">
              <h3
                className="card-item text-white text-[32px] leading-[1.1] font-semibold tracking-[-1px]"
                style={order(1)}
              >
                {name}
              </h3>
              {(tagline ?? description) && (
                <p
                  className="card-item text-white/60 text-[14px] leading-[1.45] font-medium tracking-[-0.3px]"
                  style={order(2)}
                >
                  {tagline ?? description}
                </p>
              )}
            </div>
            <div className="card-item flex items-center gap-2" style={order(3)}>
              <LectureButton
                name={name}
                status={speech.status}
                onToggle={handleLecture}
              />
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
            className="relative h-full overflow-y-auto overscroll-y-contain py-12 pr-4 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_bottom,transparent,#000_48px,#000_calc(100%-64px),transparent)]"
          >
            <div className="flex flex-col gap-10">
              {sections.map((s, i) => (
                <section
                  key={s.id}
                  ref={(el) => {
                    sectionRefs.current[i] = el;
                  }}
                  className="card-item"
                  style={order(4 + i)}
                >
                  {/* While reading aloud, the other sections step back. */}
                  <div
                    className={`flex flex-col gap-4 transition-opacity duration-500 ${
                      speech.active && speech.section !== i ? "opacity-35" : ""
                    }`}
                  >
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
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
