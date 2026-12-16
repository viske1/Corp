"use client";

import { CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { PROJECTS } from "@/lib/projects";
import { playSound } from "@/lib/sound";
import { DropdownInterface } from "./DropdownInterface";
import { usePageTransition } from "./PageTransition";
import { useView } from "./ViewContext";

const easing = "cubic-bezier(0.4, 0, 0.2, 1)";
// Grace period before closing, so moving from the tab to the menu (or
// brushing past the edge) doesn't flicker it shut.
const CLOSE_DELAY = 140;
const CARD_GRADIENT =
  "radial-gradient(circle at center, #141414 0%, #000000 100%)";
// Hidden at rest, faded in when the menu item is hovered or focused.
const hoverReveal =
  "opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100";

const CheckIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

// Project switcher shown next to the MultitaskBar on project pages: a
// "Projet" tab whose hover opens a menu upwards listing every project.
export function ProjectsBar() {
  const pathname = usePathname();
  const { navigate } = usePageTransition();
  const { setView } = useView();
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);

  const cancelClose = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const show = () => {
    cancelClose();
    setOpen(true);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY);
  };
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => cancelClose, []);

  useEffect(() => {
    if (open) playSound("dropdown_hover_2");
  }, [open]);

  return (
    <div className="relative" onMouseEnter={show} onMouseLeave={scheduleClose}>
      <div
        className="
          inline-flex items-center px-[3px] rounded-full
          bg-neutrallight-100/90 dark:bg-inputdark-900
          border-[1px] border-neutrallight-300 dark:border-borderdark-900
          backdrop-blur-md
          shadow-[0_8px_24px_-6px_rgba(0,0,0,0.15)]
          dark:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.6)]
        "
        style={{ height: 36 }}
      >
        <button
          type="button"
          data-dropdown-trigger
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => (open ? close() : show())}
          onFocus={show}
          className={`
            inline-flex items-center gap-1.5 h-7 pl-1.5 pr-2 rounded-full cursor-pointer whitespace-nowrap
            text-neutrallight-900 dark:text-neutraldark-900
            transition-colors duration-200
            ${open ? "bg-neutrallight-200 dark:bg-buttondark-900" : "bg-transparent"}
          `}
          style={{ transitionTimingFunction: easing }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/CorpIcon/folder.svg"
            alt=""
            className="w-4 h-4 custom-icon"
          />
          <span className="text-[13px] font-[500] tracking-[-0.15px]">
            Projet
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {/* <img
            src="/CorpIcon/chevron_down.svg"
            alt=""
            className="w-3.5 h-3.5 custom-icon"
            style={{
              opacity: open ? 1 : 0.6,
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
              transition: `transform 300ms ${easing}, opacity 200ms ${easing}`,
            }}
          /> */}
        </button>
      </div>

      <DropdownInterface
        open={open}
        onClose={close}
        placement="top"
        align="center"
        className="w-[412px]"
      >
        <div className="flex flex-col gap-2">
          {PROJECTS.map((p, i) => {
            const active = pathname === p.href;
            return (
              <div
                key={p.slug}
                className="dropdown-item relative"
                // Cascade from the item closest to the tab (the bottom one).
                style={{ "--i": PROJECTS.length - 1 - i } as CSSProperties}
              >
                <button
                  type="button"
                  role="menuitem"
                  onMouseEnter={() => playSound("tap_project_dropdown_2")}
                  onClick={() => {
                    close();
                    if (active) return;
                    // Leaving the CV for a project: coming back home should
                    // show the main view, not the CV again.
                    setView("normal");
                    navigate(p.href);
                  }}
                  className="
                    project-item group relative isolate flex w-full items-center gap-4 p-4
                    rounded-[24px] overflow-hidden text-left cursor-pointer outline-none
                    transition-shadow duration-300
                    hover:shadow-[0_6px_12px_-4px_rgba(0,0,0,0.6)]
                    focus-visible:shadow-[0_6px_12px_-4px_rgba(0,0,0,0.6)]
                  "
                >
                  {/* Hover card: same layers as the ProjectCard on the main
                      view (radial gradient, app texture, inner shadow). */}
                  <span
                    aria-hidden
                    className={`${hoverReveal} absolute inset-0 -z-10`}
                    style={{ background: CARD_GRADIENT }}
                  >
                    <Image
                      src={`/img/bg_app_${p.slug}.jpg`}
                      alt=""
                      fill
                      sizes="320px"
                      className="object-cover opacity-25"
                    />
                    <span className="absolute inset-0 rounded-[inherit] shadow-[inset_12px_12px_64px_rgba(0,0,0,1)]" />
                  </span>

                  <span className="relative shrink-0 w-10 h-10">
                    <Image
                      src={p.glassIcon}
                      alt=""
                      width={48}
                      height={48}
                      // Served as-is: the optimizer's cache keeps showing an
                      // old export after a PNG is replaced under the same name.
                      unoptimized
                      className="absolute inset-0 w-full h-full"
                    />
                    <Image
                      src={p.glassBgIcon}
                      alt=""
                      width={48}
                      height={48}
                      // Served as-is: the optimizer's cache keeps showing an
                      // old export after a PNG is replaced under the same name.
                      unoptimized
                      className="glass-reveal absolute inset-0 w-full h-full drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
                    />
                  </span>

                  <span className="flex flex-col min-w-0 gap-0.5">
                    <span className="text-[16px] leading-[1.2] font-semibold tracking-[-0.5px] text-neutrallight-900 dark:text-neutraldark-900 group-hover:text-white group-focus-visible:text-white transition-colors duration-300">
                      {p.name}
                    </span>
                    <span className="truncate text-[13px] leading-[1.35] font-medium tracking-[-0.2px] text-neutrallight-900/55 dark:text-neutraldark-900/55 group-hover:text-white/60 group-focus-visible:text-white/60 transition-colors duration-300">
                      {p.tagline}
                    </span>
                  </span>
                </button>
                {active && (
                  <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-neutrallight-900 dark:text-neutraldark-900 [.dropdown-item:hover_&]:text-white">
                    <CheckIcon />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </DropdownInterface>
    </div>
  );
}
