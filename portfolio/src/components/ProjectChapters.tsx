import Image from "next/image";
import { CSSProperties, ReactNode } from "react";
import type { ContentPoint, ContentSection } from "@/lib/projectContent";

// Building blocks of a project page below its hero: a column framed by thin
// borders, cut into chapters (mission, need, design, mechanics, screens),
// each separated by a horizontal rule.

const line = "border-neutrallight-300 dark:border-white/[0.08]";
const h2 =
  "text-[28px] sm:text-[32px] leading-[1.15] font-semibold tracking-[-0.8px] text-neutrallight-900 dark:text-neutraldark-900";
const h3 =
  "font-sans font-semibold text-[17px] tracking-[-0.3px] text-neutrallight-900 dark:text-neutraldark-900";
const text =
  "font-sans font-medium text-[15px] leading-[1.6] tracking-[-0.2px] text-neutrallight-700 dark:text-neutraldark-600";
const small =
  "font-sans font-medium text-[14px] leading-[1.55] tracking-[-0.2px] text-neutrallight-700 dark:text-neutraldark-600";

// The framed column holding every chapter.
export function Chapters({ children }: { children: ReactNode }) {
  return (
    <div className={`max-w-[1104px] mx-auto border-x border-t ${line}`}>
      {children}
    </div>
  );
}

function Chapter({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`border-b ${line} px-6 sm:px-12 lg:px-[104px] py-16 sm:py-[112px] ${className}`}
    >
      {children}
    </section>
  );
}

// Title, then its text well below.
export function TextChapter({ section }: { section: ContentSection }) {
  return (
    <Chapter>
      <h2 className={`reveal ${h2}`}>{section.title}</h2>
      {section.body && (
        <p className={`reveal mt-12 sm:mt-16 max-w-[720px] ${text}`}>
          {section.body}
        </p>
      )}
    </Chapter>
  );
}

// Badge with a tick, before each need.
const BADGE_PATH = (() => {
  const bumps = 8;
  const pts = Array.from({ length: bumps * 2 }, (_, i) => {
    const angle = (i / (bumps * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? 10 : 8.3;
    return [12 + r * Math.cos(angle), 12 + r * Math.sin(angle)];
  });
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(pts[pts.length - 1], pts[0]);
  let d = `M${start[0].toFixed(2)} ${start[1].toFixed(2)}`;
  pts.forEach((p, i) => {
    const m = mid(p, pts[(i + 1) % pts.length]);
    d += ` Q${p[0].toFixed(2)} ${p[1].toFixed(2)} ${m[0].toFixed(2)} ${m[1].toFixed(2)}`;
  });
  return `${d} Z`;
})();

const NeedIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d={BADGE_PATH} />
    <polyline points="8.6 12.2 11 14.5 15.6 9.8" />
  </svg>
);

// Title on the left, the needs two by two on the right.
export function NeedsChapter({ section }: { section: ContentSection }) {
  return (
    <Chapter className="grid gap-12 lg:grid-cols-[230px_1fr]">
      <h2 className={`reveal ${h2}`}>{section.title}</h2>
      <div className="grid gap-x-16 gap-y-10 sm:grid-cols-2">
        {section.points?.map((p) => (
          <div key={p.title} className="reveal flex flex-col gap-2">
            <span className="text-neutrallight-900 dark:text-neutraldark-900 mb-2">
              <NeedIcon />
            </span>
            <h3 className={h3}>{p.title}</h3>
            <p className={small}>{p.body}</p>
          </div>
        ))}
      </div>
    </Chapter>
  );
}

const IMAGE_FADE = "linear-gradient(to bottom, #000 50%, transparent 100%)";

// Title, text, then the design images one under the other.
export function ConceptionChapter({
  section,
  images,
}: {
  section: ContentSection;
  images: {
    src: string;
    width: number;
    height: number;
    alt: string;
    // Melt the bottom of the image into the page.
    fade?: boolean;
  }[];
}) {
  return (
    <Chapter>
      <h2 className={`reveal ${h2}`}>{section.title}</h2>
      {section.body && (
        <p className={`reveal mt-12 sm:mt-16 max-w-[720px] ${text}`}>
          {section.body}
        </p>
      )}
      <div className="mt-16 flex flex-col gap-16">
        {images.map((img) => (
          <Image
            key={img.src}
            src={img.src}
            alt={img.alt}
            width={img.width}
            height={img.height}
            sizes="(max-width: 1104px) 100vw, 896px"
            className="reveal w-full h-auto"
            style={img.fade ? { maskImage: IMAGE_FADE } : undefined}
          />
        ))}
      </div>
    </Chapter>
  );
}

export type MechanicMedia = {
  // Main screen, shown in a phone frame, and a few smaller ones under it.
  screen: string;
  thumbs: string[];
};

const PHONE_FADE = "linear-gradient(to bottom, #000 45%, transparent 100%)";

function Mechanic({
  point,
  media,
}: {
  point: ContentPoint;
  media: MechanicMedia;
}) {
  return (
    <div className="flex flex-col items-center px-6 sm:px-10 py-12">
      <div className="reveal w-full max-w-[260px] flex flex-col gap-2">
        <h3 className={h3}>{point.title}</h3>
        <p className={small}>{point.body}</p>
      </div>
      <div
        className={`reveal mt-10 w-[190px] rounded-[36px] border-[1.5px] ${line} p-2`}
        style={{ maskImage: PHONE_FADE }}
      >
        <div className="relative aspect-[9/19.5] rounded-[28px] overflow-hidden bg-neutrallight-200 dark:bg-neutraldark-200">
          <Image
            src={media.screen}
            alt={point.title}
            fill
            sizes="190px"
            className="object-cover"
          />
        </div>
      </div>
      <div className="reveal mt-6 flex gap-1.5">
        {media.thumbs.map((src) => (
          <div
            key={src}
            className="relative w-9 aspect-[9/19.5] rounded-[6px] overflow-hidden bg-neutrallight-200 dark:bg-neutraldark-200"
          >
            <Image src={src} alt="" fill sizes="36px" className="object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Two mechanics side by side, split by a vertical rule.
function MechanicPair({
  items,
}: {
  items: { point: ContentPoint; media: MechanicMedia }[];
}) {
  return (
    <div
      className={`grid sm:grid-cols-2 sm:divide-x divide-y sm:divide-y-0 ${line} [&>*]:border-inherit`}
    >
      {items.map((it) => (
        <Mechanic key={it.point.title} point={it.point} media={it.media} />
      ))}
    </div>
  );
}

// One mechanic singled out in a framed card, with a wide image.
// Border of the focus card: a gradient tilted slightly to the left, fading
// out to nothing at the bottom. Drawn on a layer whose middle is cut out, so
// the card itself stays see-through.
const FOCUS_BORDER: CSSProperties = {
  padding: 1,
  background:
    "linear-gradient(165deg, var(--focus-border) 0%, transparent 60%)",
  mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
  WebkitMask:
    "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
  maskComposite: "exclude",
  WebkitMaskComposite: "xor",
};

// The image melts into the card on every side (its backdrop is opaque): a
// rounded fade at the top and sides, from an ellipse rising from the bottom,
// and a long straight fade at the bottom.
const FOCUS_IMAGE_FADE =
  "radial-gradient(ellipse 62% 92% at 50% 100%, #000 50%, transparent 100%), linear-gradient(to bottom, #000 45%, transparent 100%)";

// One mechanic singled out in a card spanning the whole chapter, with a wide
// image.
function FocusMechanic({ point, image }: { point: ContentPoint; image: string }) {
  return (
    <div className="reveal relative my-12 rounded-[28px] [--focus-border:rgb(0_0_0/0.14)] dark:[--focus-border:rgb(255_255_255/0.14)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={FOCUS_BORDER}
      />
      <div className="px-8 pt-14 text-center flex flex-col gap-2 items-center">
        <h3 className={h3}>{point.title}</h3>
        <p className={`${small} max-w-[420px]`}>{point.body}</p>
      </div>
      <Image
        src={image}
        alt={point.title}
        width={2443}
        height={1461}
        sizes="(max-width: 1024px) 100vw, 960px"
        className="mx-auto w-full max-w-[960px] h-auto"
        style={{
          maskImage: FOCUS_IMAGE_FADE,
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }}
      />
    </div>
  );
}

// Centred title, then the mechanics: a pair, one in focus, the rest in
// pairs.
export function MechanicsChapter({
  section,
  media,
  focus,
}: {
  section: ContentSection;
  media: MechanicMedia[];
  // Which mechanic is singled out, and its image.
  focus: { index: number; image: string };
}) {
  const items = (section.points ?? []).map((point, i) => ({
    point,
    media: media[i % media.length],
  }));
  const before = items.slice(0, focus.index);
  const focused = items[focus.index];
  const after = items.slice(focus.index + 1);
  const pairs = (list: typeof items) =>
    Array.from({ length: Math.ceil(list.length / 2) }, (_, i) =>
      list.slice(i * 2, i * 2 + 2),
    );

  return (
    <Chapter className="!px-0 sm:!px-0 lg:!px-0">
      <h2 className={`reveal text-center px-6 ${h2}`}>{section.title}</h2>
      <div className="mt-12 sm:mt-16">
        {pairs(before).map((pair, i) => (
          <MechanicPair key={`b${i}`} items={pair} />
        ))}
        {focused && (
          <div className="px-4 sm:px-10">
            <FocusMechanic point={focused.point} image={focus.image} />
          </div>
        )}
        {pairs(after).map((pair, i) => (
          <MechanicPair key={`a${i}`} items={pair} />
        ))}
      </div>
    </Chapter>
  );
}

// Every screen of the project.
export function ScreensChapter({
  title = "Écrans",
  screens,
  name,
}: {
  title?: string;
  screens: string[];
  name: string;
}) {
  return (
    <Chapter>
      <h2 className={`reveal ${h2}`}>{title}</h2>
      <div className="mt-12 sm:mt-16 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {screens.map((src, i) => (
          <div
            key={src}
            className="reveal relative aspect-[9/19.5] rounded-xl overflow-hidden bg-neutrallight-200 dark:bg-neutraldark-200"
          >
            <Image
              src={src}
              alt={`Écran ${name} ${i + 1}`}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 50vw, 220px"
            />
          </div>
        ))}
      </div>
    </Chapter>
  );
}
