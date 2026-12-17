"use client";

import { IconButton } from "./IconButton";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { useEntering, usePageTransition } from "./PageTransition";
import { useView } from "./ViewContext";

const easing = "cubic-bezier(0.4, 0, 0.2, 1)";

// Drop shadow lifting each button, plus a wide spread in the page colour
// that dims the text scrolling right behind it.
const lift = `relative inline-flex rounded-full
  shadow-[0_6px_16px_-4px_rgba(0,0,0,0.2),0_0_24px_10px_rgba(255,255,255,0.85)]
  dark:shadow-[0_4px_12px_0px_rgba(11,11,11,0.5),0_0_28px_12px_rgba(33,33,33,0.4)]`;

// Back and settings buttons at the top of the project pages, where the CV
// view has its settings: centred at the Header pill's height. They leave and
// come back with the page content on navigation.
export function TopSettings() {
  const { leaving, navigate } = usePageTransition();
  const { setView } = useView();
  const entering = useEntering();
  const shown = !leaving && !entering;

  return (
    <div
      className="fixed top-0 left-0 right-0 flex justify-center pointer-events-none"
      style={{ transform: "translateY(84px)", padding: "4px 0", zIndex: 60 }}
    >
      <div
        className="flex items-center gap-2"
        style={{
          opacity: shown ? 1 : 0,
          transform: shown ? "scale(1)" : "scale(0.6)",
          filter: shown ? "none" : "blur(4px)",
          transition: shown
            ? `opacity 280ms ${easing} 300ms, transform 320ms ${easing} 300ms, filter 280ms ${easing} 300ms`
            : `opacity 180ms ${easing}, transform 220ms ${easing}, filter 180ms ${easing}`,
          pointerEvents: shown ? "auto" : "none",
        }}
      >
        <span className={lift}>
          <IconButton
            icon=""
            buttonType="bordered"
            colorScheme="neutral"
            size="sm"
            onClick={() => {
              // Back home on the main view, not on the CV.
              setView("normal");
              navigate("/");
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/CorpIcon/arrow_upward_alt.svg"
            alt="Retour"
            className="custom-icon pointer-events-none absolute inset-0 m-auto w-4 h-4 rotate-180"
          />
        </span>
        <span className={lift}>
          <ThemeSwitcher />
        </span>
      </div>
    </div>
  );
}
