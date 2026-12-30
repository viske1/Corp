"use client";

import { useEffect, type ReactNode } from "react";
import { Icon, IconBtn } from "./ui";

// The app's CustomModal: a dark card over a dimmed, blurred backdrop, a
// title with a close button, the body, then Annuler and the submit button.
// It covers its nearest positioned parent (the map), not the whole page.
export function Modal({
  title,
  width,
  submitText,
  submitDisabled,
  onClose,
  onSubmit,
  children,
}: {
  title: ReactNode;
  // Tailwind max-width class of the card.
  width: string;
  submitText: string;
  submitDisabled?: boolean;
  onClose: () => void;
  onSubmit: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="biiim-modal-overlay absolute inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-2 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal
        onClick={(e) => e.stopPropagation()}
        className={`biiim-pop my-auto flex max-h-full w-full flex-col gap-4 rounded-[14px] bg-containerdark-900 p-6 shadow-[0_20px_40px_-4px_rgba(0,0,0,1)] ${width}`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[24px] font-bold tracking-[-0.8px] text-neutraldark-900">{title}</span>
          <IconBtn icon="close_small" kind="bordered" size="md" rounded={false} onClick={onClose} />
        </div>
        <div className="flex min-h-0 flex-col">{children}</div>
        <div className="flex w-full items-center justify-end gap-2 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-[10px] bg-neutraldark-900 px-4 text-[13px] font-semibold tracking-[-0.3px] text-containerdark-900 transition-[opacity,scale] duration-150 hover:opacity-90 active:scale-[0.97]"
          >
            Annuler
          </button>
          <button
            type="button"
            disabled={submitDisabled}
            onClick={onSubmit}
            className="h-9 rounded-[10px] bg-[#3165FF] px-4 text-[13px] font-semibold tracking-[-0.3px] text-white transition-[opacity,scale] duration-150 enabled:hover:bg-[#2a58e0] enabled:active:scale-[0.97] disabled:opacity-50"
          >
            {submitText}
          </button>
        </div>
      </div>
    </div>
  );
}

// Grey band at the top of both modals: the step's kind, place and address,
// its time slot; `aside` goes on the right (driver, step navigation…).
export function StepBand({
  kindIcon,
  kindLabel,
  name,
  address,
  time,
  aside,
}: {
  kindIcon: string;
  kindLabel: string;
  name: string;
  address: string;
  time?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-end gap-3 rounded-[16px] bg-inputdark-900 p-4">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-center gap-1 text-neutraldark-900 opacity-40">
          <Icon name={kindIcon} size={16} />
          <span className="text-[11px] font-semibold tracking-[-0.2px]">{kindLabel}</span>
        </div>
        <div className="flex w-full items-end justify-between gap-6">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
            <span className="w-full truncate text-[16px] font-semibold tracking-[-0.2px] text-neutraldark-900">
              {name}
            </span>
            <span className="w-full truncate text-[12px] font-medium tracking-[-0.2px] text-neutraldark-600">
              {address}
            </span>
          </div>
          {time}
        </div>
      </div>
      {aside}
    </div>
  );
}

export function SlotBadge({ children }: { children: ReactNode }) {
  return (
    <span className="flex-shrink-0 whitespace-nowrap rounded-[8px] border border-borderdark-900 bg-inputdark-900 px-1.5 py-1 text-[11px] leading-[11px] font-semibold tracking-[-0.2px] text-neutraldark-900 shadow-sm">
      {children}
    </span>
  );
}

