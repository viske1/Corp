"use client";

import { useRef, useState } from "react";
import { Icon } from "./ui";
import type { StepKind } from "./data";

const SIZE = 32;
const STROKE = 3;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;
const SUCCESS = "#22c55e";

// Step marker (the app's MapMarker): a dark disc with the step's icon and a
// ring of one segment per step of the tour, the ones up to this step in the
// tour's color; all green once the step is done. Hovering shows the step's
// detail (driver, place, time slot, address, packages); a click calls
// onSelect (the demo opens the tour's panel on that step).
export function MapMarker({
  kind,
  number,
  total,
  color,
  done,
  doneAt,
  driver,
  name,
  address,
  slot,
  packages,
  onSelect,
}: {
  kind: StepKind;
  number: number;
  total: number;
  color?: string;
  done: boolean;
  doneAt?: string;
  driver?: string;
  name: string;
  address: string;
  slot?: string;
  packages: number;
  onSelect?: () => void;
}) {
  const [hover, setHover] = useState(false);
  const hide = useRef<ReturnType<typeof setTimeout>>(undefined);
  const segments = Math.max(1, total);
  const current = Math.min(Math.max(0, number), segments);
  const dash = C / segments;
  const active =
    current === 0 ? "0 1000" : `${Array(current).fill(`${dash} 0`).join(" ")} 0 ${C - current * dash}`;
  const icon = kind === "picking" ? "activity_unloading" : "flag";
  const label = [driver, name].filter(Boolean).join(" • ");

  return (
    <div
      className="relative flex flex-col items-center"
      onMouseEnter={() => {
        clearTimeout(hide.current);
        setHover(true);
      }}
      onMouseLeave={() => {
        hide.current = setTimeout(() => {
          setHover(false);
        }, 100);
      }}
    >
      <div
        className={`absolute bottom-[calc(100%+8px)] left-1/2 z-10 flex max-w-[360px] items-start rounded-[12px] border-[0.5px] border-borderdark-900 bg-containerdark-900 p-1 font-medium text-white shadow-md transition-[opacity,translate] ease-out ${hover ? "pointer-events-auto -translate-x-1/2 translate-y-0 opacity-100 duration-150" : "pointer-events-none -translate-x-1/2 translate-y-1 opacity-0 duration-100"}`}
      >
        <div className="flex flex-shrink-0 p-1.5" style={{ color: done ? SUCCESS : "#fff" }}>
          <Icon name={icon} size={20} />
        </div>
        <div className="flex min-w-0 flex-col gap-1 px-2 py-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
              {number > 0 && (
                <span className="flex-shrink-0 text-[13px] tracking-[-0.2px] text-neutraldark-600">{number}.</span>
              )}
              <span className="truncate whitespace-nowrap text-[13px] font-semibold tracking-[-0.2px]">{label}</span>
            </div>
            {done && doneAt ? (
              <span className="flex-shrink-0 whitespace-nowrap rounded-[8px] border border-[rgba(34,197,94,0.35)] bg-[rgba(34,197,94,0.12)] px-1.5 py-0.5 text-[11px] font-semibold tracking-[-0.2px] text-[#4ade80]">
                {doneAt}
              </span>
            ) : (
              slot && (
                <span className="flex-shrink-0 whitespace-nowrap rounded-[8px] border border-borderdark-900 bg-inputdark-900 px-1.5 py-0.5 text-[11px] font-semibold tracking-[-0.2px]">
                  {slot}
                </span>
              )
            )}
          </div>
          <div className="flex w-full items-start gap-3">
            <span className="min-w-0 flex-1 text-left text-[12px] tracking-[-0.2px] whitespace-normal text-neutraldark-600">
              {address}
            </span>
            <span className="flex flex-shrink-0 items-center gap-1 text-[12px] font-semibold">
              <Icon name="package" size={14} className="opacity-70" />
              {packages}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        aria-label={label}
        onClick={(e) => {
          e.stopPropagation();
          onSelect?.();
        }}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border-[0.5px] border-buttonborderdark-900 bg-containerdark-900 p-0.5 shadow-md transition-[scale] duration-150 ease-out hover:scale-[1.08]"
      >
        <Icon name={icon} size={20} className="absolute" style={{ color: done ? SUCCESS : "#fff" }} />
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="-rotate-90">
          {!done && (
            <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke="#2E3037" strokeWidth={STROKE} strokeDasharray={`${dash} 0`} />
          )}
          {(current > 0 || done) && (
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={R}
              fill="none"
              stroke={done ? SUCCESS : color || "#fff"}
              strokeWidth={STROKE}
              strokeDasharray={done ? C : active}
            />
          )}
        </svg>
      </button>
    </div>
  );
}
