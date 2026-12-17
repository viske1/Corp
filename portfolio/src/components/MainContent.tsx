"use client";

import { ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { playSound } from "@/lib/sound";
import { useView } from "./ViewContext";
import { leaveStyle, useEntering, usePageTransition } from "./PageTransition";

type MainContentProps = {
  children: ReactNode;
};

// Scroll position of the main view, kept across navigations so coming back
// from a project lands where the user left.
let savedScrollTop = 0;

export function MainContent({ children }: MainContentProps) {
  const { view } = useView();
  const { leaving, arrived } = usePageTransition();
  const entering = useEntering();
  const hidden = view === "cv" || leaving || entering;
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (arrived && ref.current) ref.current.scrollTop = savedScrollTop;
  }, [arrived]);

  // Coming back to the main view (closing the CV, or arriving from a
  // project). Not on first load, where it's shown from the start.
  const wasHidden = useRef(hidden);
  useEffect(() => {
    if (!hidden && wasHidden.current) playSound("return");
    wasHidden.current = hidden;
  }, [hidden]);

  return (
    <main
      ref={ref}
      className="fixed inset-0 overflow-y-auto"
      onScroll={(e) => {
        savedScrollTop = e.currentTarget.scrollTop;
      }}
      style={{ ...leaveStyle(hidden), transformOrigin: "50% 50%" }}
    >
      {children}
    </main>
  );
}
