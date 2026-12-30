"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { doneCount, durationLong, formatKm, kindLabel, type StepKind, type Tour } from "./data";
import { Modal, SlotBadge, StepBand } from "./Modal";
import { Icon, darken } from "./ui";

type SourceStep = { name: string; address: string; kind: StepKind; slot?: string };

const kindIcon = (kind: StepKind) => (kind === "picking" ? "activity_loading" : "activity_unloading");

// Moves a step (or a whole unaffected order, picking → delivery) to another
// tour (the app's TransferStepModal): the step on top, a search, the tours
// to choose from (keyboard too: ↓ from the search, ↑/↓ between tours, Enter
// to pick), and a button to move it into a new tour instead.
export function TransferStepModal({
  tours,
  step,
  couple,
  driver,
  busy = false,
  onClose,
  onSelect,
  onCreate,
}: {
  tours: Tour[];
  // The step being moved, or for an unaffected order its picking and
  // delivery (then shown as a pair).
  step?: SourceStep;
  couple?: [SourceStep, SourceStep];
  // Driver the step belongs to now.
  driver?: string;
  busy?: boolean;
  onClose: () => void;
  onSelect: (tourId: string) => void;
  onCreate: () => void;
}) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const options = useRef<(HTMLButtonElement | null)[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tours;
    return tours.filter((t) => t.driver.toLowerCase().includes(q) || t.vehicle.toLowerCase().includes(q));
  }, [tours, query]);
  // A tour hidden by the search can't stay picked.
  const selected = picked && filtered.some((t) => t.id === picked) ? picked : null;

  useEffect(() => search.current?.focus(), []);

  const toggle = (id: string) => setPicked((p) => (p === id ? null : id));

  // Above the first tour, back to the search; past the last, nothing.
  const focusOption = (i: number) => {
    if (i < 0) return search.current?.focus();
    const el = options.current[i];
    if (!el) return;
    el.focus();
    el.scrollIntoView({ block: "nearest" });
  };

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusOption(0);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered.length === 1) toggle(filtered[0].id);
      if (filtered.length > 0) focusOption(0);
    }
  };

  const confirm = () => {
    if (!busy && selected) onSelect(selected);
  };

  return (
    <Modal
      title="Transférer vers une tournée"
      width="max-w-[656px]"
      submitText="Transférer"
      submitDisabled={busy || !selected}
      onClose={onClose}
      onSubmit={confirm}
    >
      {couple ? (
        <CouplePair pickup={couple[0]} delivery={couple[1]} />
      ) : (
        step && (
          <StepBand
            kindIcon={kindIcon(step.kind)}
            kindLabel={kindLabel(step.kind)}
            name={step.name}
            address={step.address}
            time={step.slot && <SlotBadge>{step.slot}</SlotBadge>}
            aside={
              driver && (
                <span className="flex flex-shrink-0 items-center gap-1.5 rounded-[12px] bg-borderdark-900 py-2 pr-3 pl-2 text-neutraldark-700">
                  <Icon name="account" size={16} className="opacity-60" />
                  <span className="text-[12px] font-semibold">{driver}</span>
                </span>
              )
            }
          />
        )
      )}

      <input
        ref={search}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onSearchKey}
        type="text"
        placeholder="Rechercher"
        className="w-full rounded-[10px] border-0 bg-inputdark-900 px-3 py-2 text-[13px] font-semibold tracking-[-0.2px] text-neutraldark-900 outline-none transition-all duration-200 placeholder:text-neutraldark-600/70 focus:ring-2 focus:ring-neutraldark-400"
      />

      {/* Fixed height, so that searching doesn't make the modal jump. */}
      <div className="biiim-list-fade -mr-1 flex h-[min(45vh,320px)] flex-col gap-1 overflow-y-auto px-2 py-5">
        {filtered.map((t, i) => {
          const on = selected === t.id;
          return (
            <button
              key={t.id}
              ref={(el) => {
                options.current[i] = el;
              }}
              type="button"
              disabled={busy}
              onClick={() => toggle(t.id)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  focusOption(i + 1);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  focusOption(i - 1);
                }
              }}
              className={`flex w-full items-center gap-3 rounded-[14px] px-2.5 py-2.5 text-left transition-all duration-200 hover:bg-borderdark-800/70 focus:outline-none focus-visible:bg-borderdark-800/70 disabled:opacity-50 ${on ? "ring-2 ring-neutraldark-900" : ""}`}
            >
              <TourDot color={t.color.main} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-[13px] font-semibold tracking-[-0.2px] text-neutraldark-900">
                    {t.driver}
                  </span>
                  <span className="text-[11px] font-medium text-neutraldark-600">•</span>
                  <span className="truncate text-[13px] font-medium tracking-[-0.2px] text-neutraldark-600">
                    {t.vehicle}
                  </span>
                </span>
                <span className="flex items-center gap-1.5 whitespace-nowrap text-[11px] font-medium tracking-[-0.2px] text-neutraldark-600">
                  <span>{formatKm(t.distance)} km</span>
                  <span>•</span>
                  <span>{durationLong(t.duration)}</span>
                  <span>•</span>
                  <span>
                    {t.weight.toLocaleString("fr-FR")} kg · {t.volume.toLocaleString("fr-FR")} m³
                  </span>
                </span>
              </span>
              <span className="flex flex-shrink-0 items-center gap-1 rounded-[8px] bg-borderdark-900 px-2 py-1 text-[12px] font-semibold text-neutraldark-700">
                <Icon name="route" size={14} className="opacity-70" />
                {doneCount(t)}/{t.steps.length}
              </span>
              <span
                className={`flex h-3.5 w-3.5 flex-shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${on ? "border-neutraldark-900 bg-neutraldark-900" : "border-borderdark-900"}`}
              >
                {on && <span className="h-1.5 w-1.5 rounded-full bg-containerdark-900" />}
              </span>
            </button>
          );
        })}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-8 text-neutraldark-500">
            <Icon name="car_moving" size={24} className="opacity-40" />
            <span className="text-[13px] font-medium tracking-[-0.2px]">Aucun résultat</span>
          </div>
        )}
      </div>

      {/* GenericAddButton */}
      <button
        type="button"
        onClick={() => !busy && onCreate()}
        className="mt-1 flex min-h-[46px] items-center justify-center gap-1 rounded-[10px] border-[0.5px] border-dashed border-borderdark-900 p-3 text-neutraldark-600 shadow-sm transition-all duration-150 hover:bg-borderdark-800/70"
      >
        <Icon name="add" size={18} />
        <span className="text-[13px] font-semibold tracking-[-0.3px] whitespace-nowrap">
          Transférer vers une nouvelle tournée
        </span>
      </button>
    </Modal>
  );
}

// Same glowing dot as the pills.
function TourDot({ color }: { color: string }) {
  return (
    <span
      className="relative h-[18px] w-[18px] flex-shrink-0 overflow-hidden rounded-full border-[1.5px] border-white/30"
      style={{ background: darken(color, 0.2), boxShadow: "inset 0 0.8px 2px 0 rgba(255,255,255,0.3)" }}
    >
      <span
        className="absolute bottom-[-4px] left-1/2 h-4 w-4 -translate-x-1/2 rounded-full blur-[5px]"
        style={{ background: color }}
      />
    </span>
  );
}

// An order's picking and delivery side by side, the first card notched
// around the arrow between them.
function CouplePair({ pickup, delivery }: { pickup: SourceStep; delivery: SourceStep }) {
  return (
    <div className="relative mb-4 flex w-full items-center gap-2">
      <div className="relative min-w-0 flex-1 rounded-[16px] bg-inputdark-900 py-4 pr-9 pl-4">
        <div className="absolute top-1/2 -right-[32px] z-10 h-[54px] w-[54px] -translate-y-1/2 rounded-full bg-containerdark-900 shadow-[inset_0_0_6px_rgba(0,0,0,0.6)]" />
        <div className="absolute top-1/2 -right-[9px] z-20 h-[56px] w-[8px] -translate-y-1/2 bg-containerdark-900" />
        <CoupleCard step={pickup} />
      </div>
      <div className="absolute top-1/2 left-1/2 z-30 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-borderdark-900 bg-containerdark-800 text-neutraldark-900 shadow-md">
        <svg width="21" height="20" viewBox="0 0 21 20" fill="currentColor" aria-hidden>
          <path d="M15.5 10l-5 5-1.17-1.17 3-3H4.67V9.17h7.66l-3-3L10.5 5l5 5Z" />
        </svg>
      </div>
      <div className="relative min-w-0 flex-1 rounded-[16px] bg-inputdark-900 py-4 pr-4 pl-9">
        <CoupleCard step={delivery} />
      </div>
    </div>
  );
}

function CoupleCard({ step }: { step: SourceStep }) {
  return (
    <div className="flex min-w-0 flex-col items-start">
      <div className="mb-2 flex w-full items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1 text-neutraldark-900 opacity-40">
          <Icon name={kindIcon(step.kind)} size={16} />
          <span className="truncate text-[11px] font-semibold tracking-[-0.2px]">{kindLabel(step.kind)}</span>
        </div>
        {step.slot && <SlotBadge>{step.slot}</SlotBadge>}
      </div>
      <span title={step.name} className="w-full truncate text-[16px] font-semibold tracking-[-0.6px] text-neutraldark-900">
        {step.name}
      </span>
      <span title={step.address} className="w-full truncate text-[11px] font-medium tracking-[-0.2px] text-neutraldark-600">
        {step.address}
      </span>
    </div>
  );
}
