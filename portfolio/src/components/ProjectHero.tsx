"use client";

import Image from "next/image";
import { useEffect } from "react";
import { PROJECTS, type Project } from "@/lib/projects";
import { useProjectSpeech, warmSpeech } from "@/lib/useProjectSpeech";
import { SpinnerLoader } from "./SpinnerLoader";

// Shear of the big logo beside the title (the mockup's skew: 31° horizontal,
// -7° vertical).
const LOGO_SKEW = "skew(31deg, -7deg)";

// Margin around the logo for its drop shadow to spread into.
const SHADOW_ROOM = 80;

// Top of a project page: the project's image, inset 32px and rounded, fading
// into the page, with the specs, title and read-aloud button on it, and the
// project's glass logo, big and sheared, overlapping the title on the right.
export function ProjectHero({
  slug,
  specs,
  title,
}: {
  slug: string;
  specs: string;
  title: string;
}) {
  const project = PROJECTS.find((p) => p.slug === slug);
  const speech = useProjectSpeech(slug);

  // Ready the first bit of speech so "Écouter" starts almost at once.
  useEffect(() => warmSpeech(slug), [slug]);

  const listenLabel =
    speech.status === "playing" || speech.status === "loading"
      ? "Mettre en pause"
      : speech.status === "paused"
        ? "Reprendre l'écoute"
        : "Écouter le projet";

  return (
    <header className="relative overflow-x-clip">
      {/* Image area: the image, inset 32px, and over it (and over the logo)
          a fade that repaints the page background itself, at half strength
          at the top and fully at the bottom, so it melts into the page
          exactly whatever the colour there. */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-full min-h-[calc(50vh+32px)] max-h-[752px]"
      >
        <div className="absolute inset-x-8 top-8 bottom-0 rounded-[32px] overflow-hidden">
          <Image
            src={`/img/bg_app_${slug}.jpg`}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover saturate-[0.7]"
          />
        </div>
        <div
          className="absolute inset-0 z-[1]"
          style={{
            backgroundColor: "var(--background-top)",
            backgroundImage: "var(--background-image)",
            // Same size and origin as the page's background (ProjectBackdrop),
            // this area starting at the top of the page.
            backgroundSize: "100% var(--page-h, 100vh)",
            backgroundRepeat: "no-repeat",
            maskImage:
              "linear-gradient(to bottom, rgb(0 0 0 / 0.5) 0%, #000 92%)",
          }}
        />
      </div>

      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-[260px] sm:pt-[300px] pb-[120px] flex flex-col">
        {project && <HeroLogo project={project} />}

        <p className="reveal relative z-[2] font-sans font-medium text-[13px] tracking-[-0.2px] text-neutrallight-700 dark:text-neutraldark-600 uppercase">
          {specs}
        </p>
        <h1 className="reveal relative z-[2] mt-6 text-[44px] sm:text-[56px] leading-[1.05] font-semibold tracking-[-1.5px] text-neutrallight-900 dark:text-neutraldark-900">
          {title}
        </h1>
        <button
          type="button"
          onClick={speech.toggle}
          aria-pressed={speech.status === "playing"}
          className="reveal relative z-[2] mt-8 self-start inline-flex items-center gap-2 h-11 pl-4 pr-5 rounded-full bg-white text-black text-[14px] font-semibold tracking-[-0.2px] cursor-pointer shadow-[0_4px_16px_-4px_rgba(0,0,0,0.4)] transition-[scale] duration-200 hover:scale-[1.03] active:scale-[0.98]"
        >
          {speech.status === "loading" ? (
            <SpinnerLoader size="sm" colorScheme="neutral" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/CorpIcon/lecture.svg"
              alt=""
              className="w-4 h-4 [filter:brightness(0)]"
            />
          )}
          {listenLabel}
        </button>
      </div>
    </header>
  );
}

// The glass logo, sheared, with a backdrop blur and a drop shadow cut to its
// shape (from its solid silhouette, the glass itself being too transparent).
function HeroLogo({ project }: { project: Project }) {
  const src = project.heroIcon ?? project.glassIcon;
  const silhouette = project.heroMask ?? src;
  // The box takes the image's proportions, so the masks are simply
  // stretched over it.
  const mask = `url(${silhouette}) center / 100% 100% no-repeat`;
  // Everything but the logo, so its shadow only falls outside it and doesn't
  // darken the glass.
  const outside = `linear-gradient(#000 0 0), url(${silhouette}) center / calc(100% - ${SHADOW_ROOM * 2}px) calc(100% - ${SHADOW_ROOM * 2}px) no-repeat`;

  return (
    <div
      aria-hidden
      className={`reveal pointer-events-none absolute top-[120px] sm:top-[110px] w-(--logo) ${
        project.heroSheared
          ? "left-[40%] sm:left-[calc(50%-40px)] [--logo:416px] sm:[--logo:728px]"
          : "left-[45%] sm:left-1/2 [--logo:260px] sm:[--logo:468px]"
      }`}
    >
      <div
        className="relative"
        style={{ transform: project.heroSheared ? undefined : LOGO_SKEW }}
      >
        <div
          className="absolute"
          style={{
            inset: -SHADOW_ROOM,
            mask: outside,
            WebkitMask: outside,
            maskComposite: "exclude",
            WebkitMaskComposite: "xor",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={silhouette}
            alt=""
            className="absolute object-fill opacity-15 dark:opacity-40"
            style={{
              inset: SHADOW_ROOM,
              width: `calc(100% - ${SHADOW_ROOM * 2}px)`,
              height: `calc(100% - ${SHADOW_ROOM * 2}px)`,
              translate: "0 calc(var(--logo) * 0.025)",
              filter: "blur(calc(var(--logo) * 0.04))",
            }}
          />
        </div>
        <div
          className="absolute inset-0 backdrop-blur-[4px]"
          style={{ mask, WebkitMask: mask }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          className="relative block w-full h-auto"
        />
        {/* Second copy: the glass is mostly transparent, this makes it
            stand out more under the hero's fade. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          className="absolute inset-0 w-full h-full opacity-60"
        />
      </div>
    </div>
  );
}
