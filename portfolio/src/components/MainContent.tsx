"use client";

import { ReactNode, useLayoutEffect, useRef } from "react";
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
