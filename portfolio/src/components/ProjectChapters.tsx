import Image from "next/image";
import { ReactNode } from "react";
import type { ContentPoint, ContentSection } from "@/lib/projectContent";
import { MechanicScreens } from "./MechanicScreens";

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
  // The mechanic's screens: the first one shown big, the others under it.
  screens: string[];
};

function Mechanic({
  point,
  media,
}: {
  point: ContentPoint;
  media: MechanicMedia;
}) {
  return (
    <div className="flex flex-col items-center px-6 sm:px-10 py-12">
      <div className="reveal w-full max-w-[280px] flex flex-col gap-2">
        <h3 className={h3}>{point.title}</h3>
        <p className={small}>{point.body}</p>
      </div>
      <MechanicScreens screens={media.screens} name={point.title} />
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

// The wide image melts into the page on every side: a
// rounded fade at the top and sides, from an ellipse rising from the bottom
// (eased with extra stops so it dies out gently),
// and a long straight fade at the bottom.
const FOCUS_IMAGE_FADE =
  "radial-gradient(ellipse 64% 96% at 50% 100%, #000 30%, rgb(0 0 0 / 0.75) 50%, rgb(0 0 0 / 0.4) 68%, rgb(0 0 0 / 0.12) 85%, transparent 100%), linear-gradient(to bottom, #000 45%, transparent 100%)";

// A wide image between two horizontal rules, which meet the vertical rule of
// the pairs above and below in a ⊥ and a T, with an optional title and text.
export type MechanicFocus = {
  image: string;
  alt: string;
  title?: string;
  body?: string;
};

function FocusMechanic({ focus }: { focus: MechanicFocus }) {
  return (
    <div className={`reveal border-y ${line}`}>
      {focus.title && (
        <div className="px-8 pt-14 text-center flex flex-col gap-2 items-center">
          <h3 className={h3}>{focus.title}</h3>
          {focus.body && (
            <p className={`${small} max-w-[420px]`}>{focus.body}</p>
          )}
        </div>
      )}
      <Image
        src={focus.image}
        alt={focus.alt}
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

// Centred title, then the mechanics two by two, with a wide image between
// each pair.
export function MechanicsChapter({
  section,
  media,
  focuses,
}: {
  section: ContentSection;
  // Screens of each mechanic, in the order of the section's points.
  media: MechanicMedia[];
  // Images put between the pairs, in order.
  focuses: MechanicFocus[];
}) {
  const items = (section.points ?? []).map((point, i) => ({
    point,
    media: media[i] ?? { screens: [] },
  }));
  const pairs = Array.from({ length: Math.ceil(items.length / 2) }, (_, i) =>
    items.slice(i * 2, i * 2 + 2),
  );

  return (
    <Chapter className="!px-0 sm:!px-0 lg:!px-0">
      <h2 className={`reveal text-center px-6 ${h2}`}>{section.title}</h2>
      <div className="mt-12 sm:mt-16">
        {pairs.map((pair, i) => (
          <div key={pair[0].point.title}>
            <MechanicPair items={pair} />
            {i < pairs.length - 1 && focuses[i] && (
              <div className="px-6 sm:px-12 lg:px-[104px]">
                <FocusMechanic focus={focuses[i]} />
              </div>
            )}
          </div>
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
