"use client";

import { CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { PROJECTS } from "@/lib/projects";
import { CustomButton } from "./CustomButton";
import { DropdownInterface } from "./DropdownInterface";
import { usePageTransition } from "./PageTransition";
import { useView } from "./ViewContext";

const easing = "cubic-bezier(0.4, 0, 0.2, 1)";
// Grace period before closing, so moving from the tab to the menu (or
// brushing past the edge) doesn't flicker it shut.
const CLOSE_DELAY = 140;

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
        className="w-56"
      >
        <div className="flex flex-col">
          {PROJECTS.map((p, i) => {
            const active = pathname === p.href;
            return (
              <div
                key={p.slug}
                className="dropdown-item relative"
                // Cascade from the item closest to the tab (the bottom one).
                style={{ "--i": PROJECTS.length - 1 - i } as CSSProperties}
              >
                <CustomButton
                  text={p.name}
                  buttonType="light"
                  colorScheme="neutral"
                  justify="start"
                  textAlign="left"
                  heightButton="h-[36px]"
                  fontWeight="medium-bold"
                  leftIconNode={
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/img/img_icon_${p.slug}.png`}
                      alt=""
                      className="w-5 h-5 rounded-[6px]"
                    />
                  }
                  onClick={() => {
                    close();
                    if (active) return;
                    // Leaving the CV for a project: coming back home should
                    // show the main view, not the CV again.
                    setView("normal");
                    navigate(p.href);
                  }}
                />
                {active && (
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutrallight-900 dark:text-neutraldark-900">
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
