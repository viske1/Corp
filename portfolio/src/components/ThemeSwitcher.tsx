"use client";

import {
  CSSProperties,
  KeyboardEvent,
  PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useTheme } from "next-themes";
import { IconButton } from "./IconButton";
import { DropdownInterface } from "./DropdownInterface";
import {
  getServerVolume,
  getVolume,
  playSound,
  setVolume,
  subscribeVolume,
} from "@/lib/sound";

// Check of the selected theme, drawn in when it's selected (keyframes in
// globals.css, `.theme-check`).
const CheckIcon = ({ shown }: { shown: boolean }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    data-shown={shown}
    className="theme-check"
  >
    <polyline points="4 12 9 17 20 6" pathLength={1} />
  </svg>
);

// Same hover sound as the CV lists.
const hoverSound = () => playSound("tap_project_dropdown_2");

const easing = "cubic-bezier(0.28, 0.49, 0.02, 1.01)";

// Look of the settings panel, its own (the open / close animation is the
// shared one from DropdownInterface).
const SETTINGS_SKIN = `rounded-[18px] flex flex-col gap-0.5
  backdrop-blur-[16px] backdrop-saturate-150
  border-[1px] border-neutrallight-300 dark:border-borderdark-900
  bg-neutrallight-100 dark:bg-inputdark-900/85
  shadow-[0_8px_24px_-6px_rgba(0,0,0,0.15)] dark:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.6)]`;

const themes: Array<{
  key: "light" | "dark" | "system";
  label: string;
  icon: string;
}> = [
  { key: "light", label: "Clair", icon: "light_mode" },
  { key: "dark", label: "Sombre", icon: "dark_mode" },
  { key: "system", label: "Système", icon: "system" },
];

// Volume icon, which also tells the level: muted, low, medium, high.
const VOLUME_ICONS = ["no_sound", "volume_mute", "volume_down", "volume_up"];
const volumeIcon = (volume: number, muted: boolean) =>
  muted || volume === 0
    ? "no_sound"
    : volume < 0.34
      ? "volume_mute"
      : volume < 0.67
        ? "volume_down"
        : "volume_up";

// Volume restored when unmuting a slider left at zero.
const UNMUTE_VOLUME = 0.5;
const KEY_STEP = 0.05;

const noop = () => () => {};
const clamp = (v: number) => Math.min(1, Math.max(0, v));

// Settings menu: theme (light / dark / system) and site sound (volume
// slider, mute toggle). Opens with the same wipe as the other menus.
export function ThemeSwitcher({
  buttonType = "bordered",
  align = "center",
}: {
  buttonType?: "bordered" | "light";
  align?: "left" | "right" | "center";
}) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  // The theme is only known in the browser: no active item on the server.
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const close = useCallback(() => setOpen(false), []);

  // Same sound as the "Projet" menu opening.
  useEffect(() => {
    if (open) playSound("dropdown_hover_2");
  }, [open]);

  return (
    <div className="relative inline-flex">
      <span data-dropdown-trigger className="relative inline-flex">
        <IconButton
          icon=""
          buttonType={buttonType}
          colorScheme="neutral"
          size="sm"
          onClick={() => setOpen((v) => !v)}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/CorpIcon/settings.svg"
          alt="Réglages"
          className="custom-icon pointer-events-none absolute inset-0 m-auto w-4 h-4"
          style={{
            rotate: open ? "90deg" : "0deg",
            transition: `rotate 500ms ${easing}`,
          }}
        />
      </span>

      <DropdownInterface
        open={open}
        onClose={close}
        placement="bottom"
        align={align}
        className="w-54"
        skin={SETTINGS_SKIN}
      >
        <div className="flex flex-col gap-[2px] p-1.5">
          {themes.map((th, i) => {
            const active = mounted && theme === th.key;
            return (
              <div
                key={th.key}
                className="dropdown-item"
                style={{ "--i": i } as CSSProperties}
              >
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => setTheme(th.key)}
                  onMouseEnter={hoverSound}
                  className={`
                    flex w-full items-center gap-2 h-[32px] px-2.5 rounded-[12px] cursor-pointer outline-none
                    text-[13px] font-semibold tracking-[-0.15px]
                    text-neutrallight-900 dark:text-neutraldark-900
                    transition-[background-color,box-shadow] duration-200
                    focus-visible:ring-2 focus-visible:ring-white/30
                    ${
                      active
                        ? "hover:bg-neutrallight-200/60 dark:hover:bg-borderdark-800"
                        : "hover:bg-neutrallight-200/60 dark:hover:bg-borderdark-800"
                    }
                  `}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/CorpIcon/${th.icon}.svg`}
                    alt=""
                    className="custom-icon w-4 h-4"
                  />
                  {th.label}
                  <span className="ml-auto text-neutrallight-900 dark:text-neutraldark-900">
                    <CheckIcon shown={active} />
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        <div
          className="dropdown-item h-[1px] bg-neutrallight-300 dark:bg-borderdark-900"
          style={{ "--i": themes.length } as CSSProperties}
        />

        <div
          className="dropdown-item"
          style={{ "--i": themes.length + 1 } as CSSProperties}
        >
          <VolumeControl />
        </div>
      </DropdownInterface>
    </div>
  );
}

function VolumeControl() {
  const { volume, muted } = useSyncExternalStore(
    subscribeVolume,
    getVolume,
    getServerVolume,
  );
  const shown = muted ? 0 : volume;
  const current = volumeIcon(volume, muted);
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const setFromPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    setVolume({
      volume: clamp((clientX - rect.left) / rect.width),
      muted: false,
    });
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setFromPointer(e.clientX);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step =
      e.key === "ArrowRight" || e.key === "ArrowUp"
        ? KEY_STEP
        : e.key === "ArrowLeft" || e.key === "ArrowDown"
          ? -KEY_STEP
          : null;
    if (step !== null) {
      e.preventDefault();
      setVolume({
        volume: clamp(Math.round((shown + step) * 100) / 100),
        muted: false,
      });
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      setVolume({ volume: e.key === "Home" ? 0 : 1, muted: false });
    }
  };

  const toggleMute = () => {
    if (muted || volume === 0) {
      setVolume({
        muted: false,
        volume: volume === 0 ? UNMUTE_VOLUME : volume,
      });
    } else {
      setVolume({ muted: true });
    }
  };

  return (
    <div className="flex items-center gap-2 h-10 pl-2 pr-2.5">
      <button
        type="button"
        onClick={toggleMute}
        onMouseEnter={hoverSound}
        aria-label={muted || volume === 0 ? "Activer le son" : "Couper le son"}
        className="relative grid place-items-center shrink-0 w-7 h-7 rounded-full cursor-pointer outline-none hover:bg-neutrallight-200/60 dark:hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-white/30 transition-colors duration-200"
      >
        {VOLUME_ICONS.map((icon) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={icon}
            src={`/CorpIcon/${icon}.svg`}
            alt=""
            data-active={icon === current}
            className="theme-morph-icon absolute w-[16px] h-[16px]"
          />
        ))}
      </button>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Volume"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(shown * 100)}
        aria-valuetext={`${Math.round(shown * 100)} %`}
        onPointerDown={onPointerDown}
        onPointerMove={(e) => dragging && setFromPointer(e.clientX)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onKeyDown={onKeyDown}
        className="group/slider relative flex-1 h-6 flex items-center cursor-pointer touch-none outline-none"
      >
        <div className="relative w-full h-1 rounded-full bg-neutrallight-300 dark:bg-white/10 overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-neutrallight-900 dark:bg-white"
            style={{
              width: `${shown * 100}%`,
              transition: dragging ? "none" : `width 250ms ${easing}`,
            }}
          />
        </div>
        <div
          className={`
            absolute top-1/2 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full
            bg-white border border-neutrallight-300 dark:border-white/60
            shadow-[0_1px_4px_rgba(0,0,0,0.35)]
            group-focus-visible/slider:ring-2 group-focus-visible/slider:ring-white/30
            transition-[scale] duration-200
            ${dragging ? "scale-110" : "group-hover/slider:scale-110"}
          `}
          style={{
            left: `${shown * 100}%`,
            transition: dragging
              ? "scale 200ms"
              : `left 250ms ${easing}, scale 200ms`,
          }}
        />
      </div>

      <span className="shrink-0 w-11 text-right text-[13px] font-medium tabular-nums tracking-[-0.15px] text-neutrallight-900 dark:text-neutraldark-900">
        {Math.round(shown * 100)}%
      </span>
    </div>
  );
}
