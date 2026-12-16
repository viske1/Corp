"use client";

import Image from "next/image";
import { useState } from "react";
import { PROJECTS } from "@/lib/projects";
import {
  skipProject,
  togglePlayback,
  useSpeechPlayer,
} from "@/lib/useProjectSpeech";
import { BarsIcon, PauseIcon, PlayIcon, SkipIcon } from "./PlayerIcons";

const EASING = "cubic-bezier(0.28, 0.49, 0.02, 1.01)";
const WIDTH = 300;

// White glow lifting the left-hand icons off the background image.
const glow = "drop-shadow-[0_0_6px_rgba(255,255,255,0.55)]";

// Read-aloud player, in the bottom bar next to the navigation. Shown while a
// project is being read (playing or paused): status / play-pause on the
// left, the project and the part being read in the middle, previous / next
// project on the right.
export function PlayerBar() {
  const { slug, status, label } = useSpeechPlayer();
  const visible = slug !== null && status !== "idle";

  // Last project shown, kept while the player folds away so its content
  // doesn't blank out mid-animation.
  const [shown, setShown] = useState<{ slug: string; label: string } | null>(
    null,
  );
  if (visible && slug && (shown?.slug !== slug || shown.label !== label)) {
    setShown({ slug, label });
  }
  const project = PROJECTS.find((p) => p.slug === shown?.slug);

  const playing = status === "playing";
  const loading = status === "loading";

  return (
    <div
      aria-hidden={!visible}
      className="overflow-hidden rounded-full"
      style={{
        width: visible ? WIDTH : 0,
        marginLeft: visible ? 0 : -8, // cancels the bar's gap while folded
        opacity: visible ? 1 : 0,
        filter: visible ? "blur(0)" : "blur(6px)",
        pointerEvents: visible ? "auto" : "none",
        transition: `width 500ms ${EASING}, margin 500ms ${EASING}, opacity 300ms ${EASING}, filter 300ms ${EASING}`,
      }}
    >
      {project && (
        <div
          className="
            relative isolate flex items-center gap-2.5 h-9 pl-[3px] pr-[3px]
            rounded-full overflow-hidden bg-[#0a0a0a]
            border-[1px] border-white/10
            shadow-[0_8px_24px_-6px_rgba(0,0,0,0.6)]
          "
          style={{ width: WIDTH }}
        >
          {/* Project texture, faded out on the left so the play control
              stands out. */}
          <Image
            src={`/img/bg_app_${project.slug}.jpg`}
            alt=""
            fill
            sizes={`${WIDTH}px`}
            className="-z-10 object-cover opacity-25"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background:
                "linear-gradient(to right, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.6) 30%, rgba(0,0,0,0) 70%)",
            }}
          />

          {/* Status / play-pause. Playing: the bars move; hovering shows
              play; a click pauses and shows pause, which stays on hover. */}
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={
              playing || loading ? "Mettre en pause" : "Reprendre la lecture"
            }
            className="group/play relative shrink-0 grid place-items-center w-7 h-7 rounded-full text-white cursor-pointer"
          >
            <span
              className={`absolute inset-0 grid place-items-center transition-[opacity,scale] duration-200 ${
                playing || loading
                  ? "group-hover/play:opacity-0 group-hover/play:scale-75"
                  : "opacity-0 scale-75"
              }`}
            >
              <BarsIcon
                animated={playing}
                className={`w-4 h-4 ${glow} ${loading ? "animate-pulse" : ""}`}
              />
            </span>
            <span
              className={`absolute inset-0 grid place-items-center transition-[opacity,scale] duration-200 ${
                playing || loading ? "opacity-0 scale-75" : ""
              }`}
            >
              <PauseIcon className={`w-4 h-4 ${glow}`} />
            </span>
            <span
              className={`absolute inset-0 grid place-items-center opacity-0 scale-75 transition-[opacity,scale] duration-200 ${
                playing || loading
                  ? "group-hover/play:opacity-100 group-hover/play:scale-100"
                  : ""
              }`}
            >
              <PlayIcon className={`w-4 h-4 ${glow}`} />
            </span>
          </button>

          <Image
            src={`/img/img_icon_${project.slug}.png`}
            alt=""
            width={24}
            height={24}
            className="shrink-0 w-6 h-6 drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]"
          />

          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-white text-[13px] leading-[14px] font-semibold tracking-[-0.2px] truncate">
              {project.name}
            </span>
            <span className="text-white/60 text-[10px] leading-[13px] font-medium tracking-[-0.1px] truncate">
              {status === "error"
                ? "Lecture interrompue"
                : shown?.label || "Préparation…"}
            </span>
          </div>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => skipProject(-1)}
              aria-label="Projet précédent"
              className="grid place-items-center w-7 h-7 rounded-full text-white/45 hover:text-white transition-colors duration-200 cursor-pointer"
            >
              <SkipIcon direction="previous" className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => skipProject(1)}
              aria-label="Projet suivant"
              className="grid place-items-center w-7 h-7 rounded-full text-white/45 hover:text-white transition-colors duration-200 cursor-pointer"
            >
              <SkipIcon direction="next" className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
