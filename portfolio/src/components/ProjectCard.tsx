import Image from "next/image";
import { TransitionLink } from "./PageTransition";

type ProjectCardProps = {
  name: string;
  description: string;
  // Suffix of the assets in /public/img: bg_app_<slug>.jpg, img_icon_<slug>.png
  slug: string;
  href?: string;
};

const easing = "ease-[cubic-bezier(0.4,0,0.2,1)]";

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

const PlayIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden
  >
    <path d="M7 4.5v15a1 1 0 0 0 1.53.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5Z" />
  </svg>
);

const ArrowIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

// Full-width horizontal project card: title + description on the left, app
// icon on the right. Background = radial gradient + app texture at 25%, with
// an inner shadow and a black fade over the bottom half. On hover the text
// rises and two actions appear beneath it.
export function ProjectCard({
  name,
  description,
  slug,
  href,
}: ProjectCardProps) {
  return (
    <div
      className="group relative isolate flex items-center justify-between gap-20 sm:gap-20 overflow-hidden rounded-[40px] sm:rounded-[52px] p-8 sm:p-12 lg:-mx-20 lg:px-20 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.5)]"
      style={{
        background:
          "radial-gradient(circle at center, #141414 0%, #000000 100%)",
      }}
    >
      <Image
        src={`/img/bg_app_${slug}.jpg`}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 832px"
        className="-z-10 object-cover opacity-25 transition-transform duration-700 group-hover:scale-105"
      />

      {/* Inner shadow, above the texture. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_4px_60px_0_rgba(0,0,0,0.45)]"
      />

      {/* Black fade over the bottom half, on top of the content. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-1/2"
        style={{
          background:
            "linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%)",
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

      {/* Text and actions are siblings rather than nested: the text stays
          under the bottom fade like the rest of the content, while the
          actions sit above it and above the card link. This wrapper creates
          no stacking context. */}
      <div className="relative min-w-0">
        <div className={`flex flex-col gap-2 pointer-events-none ${textRise}`}>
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
          <button
            type="button"
            className={`${actionReveal} inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white text-black text-[13px] font-semibold tracking-[-0.2px] cursor-pointer whitespace-nowrap`}
          >
            <PlayIcon />
            Lecture
          </button>
          {href && (
            <TransitionLink
              href={href}
              className={`${actionReveal} group-hover:delay-100 group-focus-within:delay-100 inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-white text-[13px] font-semibold tracking-[-0.2px] whitespace-nowrap`}
            >
              Voir le projet
              <ArrowIcon />
            </TransitionLink>
          )}
        </div>
      </div>

      <Image
        src={`/img/img_icon_${slug}.png`}
        alt={`Icône ${name}`}
        width={128}
        height={128}
        className="pointer-events-none shrink-0 w-20 h-20 sm:w-32 sm:h-32 drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)]"
      />
    </div>
  );
}
