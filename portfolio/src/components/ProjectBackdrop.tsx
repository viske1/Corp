"use client";

import { ReactNode, useEffect, useRef } from "react";

// Page background of the project pages, stretched over the whole page
// instead of the viewport (the radial glow sits at the very bottom of the
// page). Its height is shared as --page-h so that layers inside can repaint
// the exact same background over themselves (see ProjectHero's fade).
export function ProjectBackdrop({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      el.style.setProperty("--page-h", `${el.offsetHeight}px`);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="relative min-h-screen"
      style={{
        backgroundColor: "var(--background-top)",
        backgroundImage: "var(--background-image)",
      }}
    >
      {children}
    </div>
  );
}
