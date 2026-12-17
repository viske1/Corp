"use client";

import { ThemeSwitcher } from "./ThemeSwitcher";
import { useEntering, usePageTransition } from "./PageTransition";

const easing = "cubic-bezier(0.4, 0, 0.2, 1)";

// Settings button at the top of the project pages, where the CV view has
// its own: centred at the Header pill's height. It leaves and comes back
// with the page content on navigation.
export function TopSettings() {
  const { leaving } = usePageTransition();
  const entering = useEntering();
  const shown = !leaving && !entering;

  return (
    <div
      className="fixed top-0 left-0 right-0 flex justify-center pointer-events-none"
      style={{ transform: "translateY(84px)", padding: "4px 0", zIndex: 60 }}
    >
      <div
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
        <ThemeSwitcher />
      </div>
    </div>
  );
}
