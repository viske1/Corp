"use client";

import { Icon, Tip, darken, withAlpha } from "./ui";

export type Pill = {
  id: string;
  label: string;
  main: string;
  secondary: string;
  open: boolean;
  // "3/5" for a tour, the count for the unaffected steps.
  count: string;
  unaffected?: boolean;
};

// Bottom bar of pills, one per tour on the map (TourPillsBar): a glowing dot
// in the tour's color, the driver, three blinking dashes ("en route") and
// the steps done; a click opens or closes the tour's panel.
export function TourPills({ pills, onSelect }: { pills: Pill[]; onSelect: (id: string) => void }) {
  if (pills.length === 0) return null;
  return (
    <div className="biiim-pills pointer-events-auto flex items-center overflow-x-auto overflow-y-hidden rounded-full border border-borderdark-900 bg-[#121316] px-1.5 py-1.5 shadow-[0_5px_20px_-2px_rgba(0,0,0,0.6)]">
      {pills.map((p, i) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onSelect(p.id)}
          data-active={p.open}
          className={`biiim-pill group relative flex items-center justify-between gap-1.5 rounded-full border py-1.5 pr-2.5 pl-1.5 shadow-sm transition-all duration-200 ${p.unaffected ? "" : "w-[200px]"} ${i < pills.length - 1 ? "mr-2" : ""} ${p.open ? "border-transparent" : "border-borderdark-900 bg-inputdark-900 hover:bg-buttondark-900"}`}
          style={
            p.open
              ? ({
                  background: `linear-gradient(180deg, ${withAlpha(p.main, 0.1)} 0%, ${withAlpha(p.secondary, 0.17)} 100%)`,
                  "--pill-border": `linear-gradient(180deg, ${p.main} 0%, ${p.secondary} 100%)`,
                } as React.CSSProperties)
              : undefined
          }
        >
          <span className={`flex min-w-0 items-center gap-1.5 ${p.unaffected ? "flex-shrink-0" : "flex-1"}`}>
            <span
              className={`relative h-[18px] w-[18px] flex-shrink-0 overflow-hidden rounded-full border-[1.5px] border-white/30 ${p.unaffected ? "biiim-hatched" : ""}`}
              style={
                p.unaffected
                  ? undefined
                  : { background: darken(p.main, 0.2), boxShadow: "inset 0 0.8px 2px 0 rgba(255,255,255,0.3)" }
              }
            >
              {!p.unaffected && (
                <span
                  className="absolute bottom-[-4px] left-1/2 h-4 w-4 -translate-x-1/2 rounded-full blur-[5px]"
                  style={{ background: p.main }}
                />
              )}
            </span>
            <span className="truncate text-[12px] font-semibold tracking-[-0.2px] text-neutraldark-900">{p.label}</span>
          </span>
          <span className="flex flex-shrink-0 items-center gap-1.5">
            {!p.unaffected && (
              <Tip text="En route" position="top">
                <span className="flex h-4 items-center gap-0.5 pl-1">
                  {[0, 1, 2].map((n) => (
                    <span
                      key={n}
                      className="biiim-dash h-[3px] w-2 rounded-full bg-borderdark-900"
                      style={{ "--dash-color": p.main, animationDelay: `${n * 200}ms` } as React.CSSProperties}
                    />
                  ))}
                </span>
              </Tip>
            )}
            <span className="flex items-center gap-0.5 pl-1 opacity-40">
              <Icon name="route" size={14} className="text-neutraldark-900" />
              <span className="text-[12px] font-semibold tracking-[-0.2px] text-neutraldark-900">{p.count}</span>
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
