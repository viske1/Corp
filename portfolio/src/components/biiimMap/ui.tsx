"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";

// Small building blocks of the biiim map demo, after the app's atoms
// (IconButton, CustomTooltip, CustomSwitch…), dark theme only.

const ICONS = "/biiim_map/icons";

// biiim icon drawn in the current text color (used as a mask), so one file
// works for every color.
export function Icon({
  name,
  size = 14,
  className = "",
  style,
}: {
  name: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const url = `url(${ICONS}/${name}.svg)`;
  return (
    <span
      aria-hidden
      className={`inline-block flex-shrink-0 bg-current ${className}`}
      style={{
        width: size,
        height: size,
        WebkitMask: `${url} center / contain no-repeat`,
        mask: `${url} center / contain no-repeat`,
        ...style,
      }}
    />
  );
}

type TipPosition = "top" | "bottom" | "bottom-left" | "bottom-right" | "top-right";

const TIP_POSITION: Record<TipPosition, string> = {
  top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
  "top-right": "bottom-full left-0 mb-2",
  bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
  "bottom-left": "top-full right-0 mt-2",
  "bottom-right": "top-full left-0 mt-2",
};

export function Tip({
  text,
  position = "bottom",
  children,
  className = "",
}: {
  text?: ReactNode;
  position?: TipPosition;
  children: ReactNode;
  className?: string;
}) {
  const [shown, setShown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!text) return <>{children}</>;
  return (
    <span
      className={`relative inline-flex ${className}`}
      onMouseEnter={() => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setShown(true), 200);
      }}
      onMouseLeave={() => {
        clearTimeout(timer.current);
        setShown(false);
      }}
    >
      {children}
      <span
        className={`pointer-events-none absolute z-[80] whitespace-nowrap rounded-[8px] border-[0.5px] border-borderdark-900 bg-containerdark-900 px-2 py-1 text-[11px] font-medium tracking-[-0.2px] text-white shadow-md transition-[opacity,scale] duration-150 ${TIP_POSITION[position]} ${shown ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
      >
        {text}
      </span>
    </span>
  );
}

type BtnKind = "light" | "bordered" | "solid-destructive" | "solid-primary" | "flat-destructive";

const BTN_KIND: Record<BtnKind, string> = {
  light: "text-neutraldark-900 hover:bg-buttondark-900 enabled:active:scale-95",
  bordered:
    "text-neutraldark-900 border border-borderdark-900 bg-inputdark-900/60 hover:bg-buttondark-900 enabled:active:scale-95",
  "solid-destructive":
    "text-white bg-[#E5484D] hover:bg-[#d13d42] enabled:active:scale-95",
  "solid-primary": "text-white bg-[#3165FF] hover:bg-[#2a58e0] enabled:active:scale-95",
  "flat-destructive":
    "text-[#ff6369] bg-[rgba(229,72,77,0.15)] hover:bg-[rgba(229,72,77,0.25)] enabled:active:scale-95",
};

export function IconBtn({
  icon,
  tooltip,
  tooltipPosition = "bottom",
  onClick,
  kind = "light",
  size = "sm",
  rounded = true,
  disabled,
  className = "",
  wide = false,
}: {
  icon: string;
  tooltip?: string;
  tooltipPosition?: TipPosition;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  kind?: BtnKind;
  size?: "xs" | "sm" | "md";
  rounded?: boolean;
  disabled?: boolean;
  className?: string;
  wide?: boolean;
}) {
  const dim = size === "xs" ? "h-[22px] min-w-[22px]" : size === "sm" ? "h-7 min-w-7" : "h-8 min-w-8";
  return (
    <Tip text={tooltip} position={tooltipPosition} className={wide ? "flex-1" : ""}>
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`flex items-center justify-center transition-[background-color,opacity,scale] duration-150 disabled:opacity-30 ${dim} ${rounded ? "rounded-full" : "rounded-[8px]"} ${wide ? "w-full" : ""} ${BTN_KIND[kind]} ${className}`}
      >
        <Icon name={icon} size={14} />
      </button>
    </Tip>
  );
}

export function TextBtn({
  children,
  icon,
  onClick,
  bordered = false,
}: {
  children: ReactNode;
  icon?: string;
  onClick?: () => void;
  bordered?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1 whitespace-nowrap pl-1.5 pr-2.5 text-[13px] font-semibold tracking-[-0.2px] text-neutraldark-900 transition-[background-color,scale] duration-150 hover:bg-buttondark-900 active:scale-[0.97] ${bordered ? "h-7 rounded-full border border-borderdark-900" : "h-8 rounded-[8px]"}`}
    >
      {icon && <Icon name={icon} size={14} />}
      {children}
    </button>
  );
}

export function Switch({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onChange}
      className={`relative h-[18px] w-8 flex-shrink-0 rounded-full transition-colors duration-200 ${on ? "bg-[#22c55e]" : "bg-borderdark-900"}`}
    >
      <span
        className={`absolute top-[2px] left-[2px] h-[14px] w-[14px] rounded-full bg-white shadow transition-transform duration-200 ${on ? "translate-x-[14px]" : ""}`}
      />
    </button>
  );
}

// Green progress ring of finished steps.
export function ProgressRing({ value, size = 20 }: { value: number; size?: number }) {
  const r = size / 2 - 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90 flex-shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={size > 16 ? 3 : 2.5} className="stroke-borderdark-800" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth={size > 16 ? 3 : 2.5}
        strokeLinecap="round"
        stroke="#22c55e"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))}
        style={{ transition: "stroke-dashoffset 0.3s ease" }}
      />
    </svg>
  );
}

// Dashed filter chip with its dropdown of options (ActiveFilterChipFilter).
export function FilterChip({
  label,
  options,
  selected,
  onToggle,
  onClear,
}: {
  label: string;
  options: { value: string; label: string }[];
  selected: string[];
  onToggle: (value: string) => void;
  onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);
  const value =
    selected.length === 0
      ? ""
      : selected.length === 1
        ? options.find((o) => o.value === selected[0])?.label ?? ""
        : `${selected.length} sélectionnés`;

  return (
    <div ref={root} className="relative inline-flex">
      <div
        role="button"
        tabIndex={0}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-[28px] cursor-pointer items-center gap-1 rounded-[12px] border-[1.5px] border-dashed border-borderdark-900 pr-1.5 transition-colors duration-200 hover:bg-inputdark-900 ${open ? "bg-inputdark-900" : ""} ${value ? "pl-1.5" : "pl-2"}`}
      >
        {value && (
          <span
            role="button"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            className="flex text-neutraldark-900 hover:opacity-70"
          >
            <Icon name="cancel" size={14} />
          </span>
        )}
        <span className="text-[12px] leading-[14px] font-medium tracking-[-0.2px] text-neutraldark-900">{label}</span>
        {value && (
          <>
            <span className="mx-[2px] h-3 w-px rounded-full bg-borderdark-900" />
            <span className="max-w-[110px] truncate text-[12px] leading-[14px] font-medium tracking-[-0.2px] text-neutraldark-600">
              {value}
            </span>
          </>
        )}
        <Icon name="unfold_more" size={14} className="text-neutraldark-600" />
      </div>
      {open && (
        <div className="absolute top-full left-0 z-[90] mt-1.5 w-[240px] rounded-[12px] border border-borderdark-900 bg-containerdark-900 p-2 shadow-[0_10px_30px_rgba(0,0,0,0.6)] biiim-pop">
          {options.map((o) => {
            const on = selected.includes(o.value);
            return (
              <button
                key={o.value}
                type="button"
                onClick={() => onToggle(o.value)}
                className="flex w-full items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-left text-[13px] font-medium tracking-[-0.2px] text-neutraldark-900 hover:bg-inputdark-900"
              >
                <span className="truncate">{o.label}</span>
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-[5px] border transition-colors ${on ? "border-[#3165FF] bg-[#3165FF]" : "border-borderdark-900"}`}
                >
                  {on && (
                    <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2.5 6.2 5 8.5l4.5-5" />
                    </svg>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Dark container floating over the map (header blocks), opaque.
export const FLOAT =
  "rounded-[18px] border border-borderdark-900 bg-[#121316] shadow-[0_5px_20px_-2px_rgba(0,0,0,0.7)]";

export const withAlpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

export const darken = (hex: string, amount: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v * (1 - amount));
  return `rgb(${f((n >> 16) & 255)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
};
