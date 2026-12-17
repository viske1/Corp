"use client";

import { CustomBadge } from "./CustomBadge";
import { useView } from "./ViewContext";
import { useEntering, usePageTransition } from "./PageTransition";
import { ThemeSwitcher } from "./ThemeSwitcher";

const easing = "cubic-bezier(0.4, 0, 0.2, 1)";

export function Header() {
  const { leaving } = usePageTransition();
  const entering = useEntering();
  const { view } = useView();
  // Collapsed when the CV is open, and also when navigating to / arriving
  // from another page, so both play the same header animation.
  const isCV = view === "cv" || leaving || entering;

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <nav className="px-4 sm:px-6 lg:px-8">
        <div
          className="flex items-center justify-between py-1 pl-1 pr-1 rounded-full dark:bg-containerdark-900 bg-neutrallight-100 border-[1px] border-neutrallight-300 dark:border-borderdark-900 shadow-[0_4px_6px_-2px_rgba(0,0,0,0.05)] dark:shadow-[0_8px_18px_-2px_rgba(0,0,0,1)] translate-y-[84px] mx-auto"
          style={{
            width: isCV ? 20 : 608,
            opacity: isCV ? 0 : 1,
            // "none" at rest, not blur(0): any filter stops the settings
            // menu's backdrop blur from reaching the page behind.
            filter: isCV ? "blur(6px)" : "none",
            transition: isCV
              ? `width 400ms ${easing} 180ms, opacity 250ms ${easing} 320ms, filter 250ms ${easing} 320ms`
              : `width 400ms ${easing} 200ms, opacity 250ms ${easing} 200ms, filter 250ms ${easing} 200ms`,
            pointerEvents: isCV ? "none" : "auto",
          }}
        >
          <div className="flex items-center gap-1">
            {/* Logo fav — leaves last (with theme button) */}
            <div
              style={{
                opacity: isCV ? 0 : 1,
                transform: isCV ? "scale(0)" : "scale(1)",
                filter: isCV ? "blur(1px)" : "blur(0px)",
                transition: isCV
                  ? `opacity 200ms ${easing} 140ms, transform 280ms ${easing} 80ms, filter 220ms ${easing} 140ms`
                  : `opacity 200ms ${easing} 460ms, transform 280ms ${easing} 460ms, filter 280ms ${easing} 460ms`,
              }}
            >
              <img src={`/CorpIcon/fav.png`} className=" w-7 h-7 mr-2" />
            </div>

            {/* Badge "Working" — leaves second (translates left to slide into En recherche's spot) */}
            <div
              style={{
                opacity: isCV ? 0 : 1,
                transform: isCV ? "translateX(24px)" : "translateX(0)",
                filter: isCV ? "blur(1px)" : "blur(0px)",
                transition: isCV
                  ? `opacity 250ms ${easing} 100ms, transform 320ms ${easing} 40ms, filter 250ms ${easing} 100ms`
                  : `opacity 250ms ${easing} 500ms, transform 320ms ${easing} 500ms, filter 250ms ${easing} 500ms`,
              }}
            >
              <CustomBadge
                text="Product Designer"
                colorScheme="neutral"
                variant="flat"
                rounded="full"
                size="lg"
              />
            </div>

            {/* Badge "En recherche" — leaves first (translates right, off-screen) */}
            <div
              style={{
                opacity: isCV ? 0 : 1,
                transform: isCV ? "translateX(24px)" : "translateX(0)",
                filter: isCV ? "blur(1px)" : "blur(0px)",
                transition: isCV
                  ? `opacity 250ms ${easing} 60ms, transform 320ms ${easing}, filter 250ms ${easing} 60ms`
                  : `opacity 250ms ${easing} 540ms, transform 320ms ${easing} 540ms, filter 250ms ${easing} 540ms`,
              }}
            >
              <CustomBadge
                text="Disponible · Full remote"
                colorScheme="success"
                variant="flat"
                rounded="full"
                size="lg"
              />
            </div>
          </div>

          {/* Settings button — leaves last together with logo */}
          <div
            className="relative inline-flex"
            style={{
              opacity: isCV ? 0 : 1,
              transform: isCV ? "scale(0)" : "scale(1)",
              filter: isCV ? "blur(1px)" : "none",
              transition: isCV
                ? `opacity 200ms ${easing} 140ms, transform 280ms ${easing} 80ms, filter 220ms ${easing} 220ms`
                : `opacity 200ms ${easing} 460ms, transform 280ms ${easing} 460ms, filter 280ms ${easing} 460ms`,
            }}
          >
            <ThemeSwitcher buttonType="light" />
          </div>
        </div>
      </nav>
    </header>
  );
}
