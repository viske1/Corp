"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  UNAFFECTED,
  UNAFFECTED_COLOR,
  doneCount,
  durationLong,
  formatKm,
  loadingAfter,
  type Loading,
  type Step,
  type Tour,
  type UnaffectedStep,
} from "./data";
import { Icon, IconBtn, ProgressRing, Switch, Tip } from "./ui";

// Step to bring into view in a panel (a click on its marker); `key` makes
// the same step scroll again on a second click.
export type ScrollTarget = { id: string; key: number };

type StepsProps = {
  // Steps whose detail is open.
  openSteps: string[];
  onToggleStep: (id: string, at: Step["at"]) => void;
  scrollTo?: ScrollTarget | null;
  onDemo: (what: string) => void;
};

// Scrolls the panel's list, and the row of panels, to the target step.
function useScrollTo(target: ScrollTarget | null | undefined) {
  const frame = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = list.current;
    const el = target && box?.querySelector<HTMLElement>(`[data-step="${target.id}"]`);
    if (!box || !el) return;
    const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    box.scrollTo({ top: top - 12, behavior: "smooth" });
    const row = frame.current?.parentElement;
    if (row && frame.current) {
      const left = frame.current.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft;
      row.scrollTo({ left: left - 4, behavior: "smooth" });
    }
  }, [target]);
  return { frame, list };
}

// A tour's panel on the right of the map (TourDetailHeader + its steps):
// driver, vehicle and tags, the summary band with the toll switch, then the
// steps along a life line, green up to the last one done. A click on a step
// opens its detail: packages, load of the van, actions.
export function TourPanel({
  tour,
  withToll,
  onToggleToll,
  onClose,
  openSteps,
  onToggleStep,
  scrollTo,
  onDemo,
}: {
  tour: Tour;
  withToll: boolean;
  onToggleToll: () => void;
  onClose: () => void;
} & StepsProps) {
  const done = doneCount(tour);
  const total = tour.steps.length;
  const rows = [tour.start, ...tour.steps];
  const lastIndex = rows.length - 1;
  const { frame, list } = useScrollTo(scrollTo);

  return (
    <PanelFrame ref={frame} color={tour.color.main}>
      <div className="flex flex-col gap-1 p-3">
        <div className="flex items-start justify-between gap-1">
          <div className="mb-1 flex min-w-0 flex-col p-2">
            <div className="flex items-center gap-2">
              <span className="max-w-[200px] truncate text-[14px] font-semibold tracking-[-0.2px] text-neutraldark-900">
                {tour.driver}
              </span>
              {tour.tags.length > 0 && (
                <Tip text={tour.tags.join(" · ")}>
                  <span className="flex min-w-[28px] justify-end rounded-full bg-borderdark-900 px-1.5 text-[11px] font-medium tracking-[-0.2px] text-neutraldark-900">
                    +{tour.tags.length}
                  </span>
                </Tip>
              )}
            </div>
            <span className="truncate text-[11px] leading-[18px] font-semibold tracking-[-0.2px] text-neutraldark-600">
              {tour.vehicle}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <IconBtn icon="more_vert" tooltip="Actions (démo)" />
            <IconBtn icon="close" tooltip="Fermer" onClick={onClose} />
          </div>
        </div>

        <div className="flex w-full flex-col items-center rounded-[14px] border border-borderdark-900 bg-[rgba(13,13,13,0.5)] shadow-sm backdrop-blur-[20px]">
          <div className="flex w-full flex-col items-start gap-2 p-3">
            <SummaryRow icon="route" label="Étape">
              <span className="flex items-center gap-1.5">
                <ProgressRing value={done / total} size={16} />
                <span className="text-neutraldark-900">{done}</span>
                <span className="-ml-1.5 text-neutraldark-600">/{total}</span>
              </span>
            </SummaryRow>
            <SummaryRow icon="distance_step" label="Distance (km)">
              {formatKm(tour.distance)} km
            </SummaryRow>
            <SummaryRow icon="clock_up" label="Durée">
              {durationLong(tour.duration)}
            </SummaryRow>
          </div>
          <div className="flex h-10 w-full items-center justify-between gap-1 border-t border-borderdark-900 pr-3 pl-2">
            <span
              className={`flex items-center gap-1 rounded-[7px] py-1 pr-2 pl-1.5 text-[12px] font-semibold ${withToll ? "biiim-toll-active bg-[rgba(34,197,94,0.14)] text-[#4ade80]" : "bg-borderdark-900 text-neutraldark-700"}`}
            >
              <Icon name={withToll ? "toll" : "no_toll"} size={16} />
              {withToll ? "Avec péage" : "Sans péage"}
            </span>
            <div className="flex items-center gap-3">
              {withToll && (
                <span className="text-[12px] font-semibold tracking-[-0.2px] text-neutraldark-900">
                  {tour.tollCost.toLocaleString("fr-FR")} €
                </span>
              )}
              <Switch on={withToll} onChange={onToggleToll} />
            </div>
          </div>
        </div>
      </div>

      <div ref={list} className="biiim-step-fade min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <ol>
          {rows.map((step, i) => {
            const next = rows[i + 1];
            // Steps done can't be changed any more, nor the depot.
            const editable = i !== 0 && !step.done;
            return (
              <StepRow
                key={step.id}
                id={step.id}
                step={step}
                color={tour.color.main}
                line={i === lastIndex ? null : next.done ? "done" : step.done ? "half" : "todo"}
                open={openSteps.includes(step.id)}
                onToggle={() => onToggleStep(step.id, step.at)}
              >
                <PackagesBox count={step.packages} onOpen={() => onDemo("Le détail des colis")} />
                <LoadingBox loading={loadingAfter(tour, i)} />
                <ActionsBox
                  up={editable && i !== lastIndex}
                  down={editable && i < lastIndex - 1}
                  notEditable={i !== 0 && i !== lastIndex && !editable}
                  edit={editable}
                  move={editable && i !== lastIndex}
                  onDemo={onDemo}
                />
              </StepRow>
            );
          })}
        </ol>
      </div>
    </PanelFrame>
  );
}

// Panel of the steps not yet given to a tour, grouped by order (picking and
// delivery together, a dashed line inside the pair).
export function UnaffectedPanel({
  onClose,
  openSteps,
  onToggleStep,
  scrollTo,
  onDemo,
}: { onClose: () => void } & StepsProps) {
  const orders = Object.values(
    UNAFFECTED.reduce<Record<string, UnaffectedStep[]>>((acc, s) => {
      (acc[s.order] ??= []).push(s);
      return acc;
    }, {}),
  );
  const { frame, list } = useScrollTo(scrollTo);
  return (
    <PanelFrame ref={frame} color={UNAFFECTED_COLOR}>
      <div className="flex items-start justify-between gap-1 p-3">
        <span className="p-2 text-[14px] font-semibold tracking-[-0.2px] text-neutraldark-900">
          {UNAFFECTED.length} étapes non affectées
        </span>
        <IconBtn icon="close" tooltip="Fermer" onClick={onClose} />
      </div>
      <div ref={list} className="biiim-step-fade min-h-0 flex-1 overflow-y-auto px-3 py-4">
        {orders.map((pair) => (
          <ol key={pair[0].order} className="mb-2">
            <li className="mb-1 px-2 text-[11px] font-semibold tracking-[-0.2px] text-neutraldark-600">{pair[0].order}</li>
            {pair.map((s, i) => (
              <StepRow
                key={s.id}
                id={s.id}
                step={{ ...s, eta: "", km: 0, done: false }}
                color={UNAFFECTED_COLOR}
                line={i < pair.length - 1 ? "todo" : null}
                open={openSteps.includes(s.id)}
                onToggle={() => onToggleStep(s.id, s.at)}
              >
                <PackagesBox count={s.packages} onOpen={() => onDemo("Le détail des colis")} />
                <ActionsBox edit move onDemo={onDemo} />
              </StepRow>
            ))}
          </ol>
        ))}
      </div>
    </PanelFrame>
  );
}

function PanelFrame({
  ref,
  color,
  children,
}: {
  ref?: React.Ref<HTMLDivElement>;
  color: string;
  children: ReactNode;
}) {
  return (
    <div
      ref={ref}
      className="biiim-panel relative mx-1 my-1 flex max-h-full w-[320px] flex-shrink-0 flex-col overflow-hidden rounded-[24px] text-xs backdrop-blur-[12px]"
      style={{ "--tour-color": color } as React.CSSProperties}
    >
      {children}
    </div>
  );
}

function SummaryRow({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex w-full items-center gap-1.5 whitespace-nowrap">
      <Icon name={icon} size={14} className="text-neutraldark-600" />
      <span className="text-[12px] font-medium tracking-[-0.2px] text-neutraldark-600">{label}</span>
      <span className="flex w-full justify-end text-right text-[12px] font-semibold tracking-[-0.2px] text-neutraldark-900">
        {children}
      </span>
    </div>
  );
}

// One step on the life line: icon node, name and distance, time slot and
// planned (or real) time; a click opens its detail (`children`) below,
// growing the row (and the line on its left) smoothly.
function StepRow({
  id,
  step,
  color,
  line,
  open,
  onToggle,
  children,
}: {
  id: string;
  step: Pick<Step, "name" | "address" | "kind" | "slot" | "eta" | "km" | "done" | "doneAt">;
  color: string;
  line: "done" | "half" | "todo" | null;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const [hover, setHover] = useState(false);
  const icon = step.kind === "picking" ? "activity_unloading" : "flag";
  return (
    <li
      data-step={id}
      className="relative mb-6 flex items-stretch gap-2 px-2"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {line && (
        <div
          className="pointer-events-none absolute left-[21px] top-[36px] bottom-[-32px] w-[2px] overflow-hidden rounded-[2px]"
          style={
            line === "done"
              ? { background: "#22c55e" }
              : line === "half"
                ? { background: `linear-gradient(#22c55e, ${color})`, opacity: 0.8 }
                : undefined
          }
        >
          {line === "todo" && (
            <div className="flex flex-col items-center gap-1">
              {Array.from({ length: 80 }, (_, i) => (
                <span key={i} className="h-[5px] w-[2px] flex-shrink-0 rounded-full bg-borderdark-900" />
              ))}
            </div>
          )}
        </div>
      )}
      {/* Hover / open background, behind the node and the detail */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 rounded-[12px] transition-[opacity,bottom] duration-200 ${hover || open ? "opacity-100" : "opacity-0"} ${open ? "biiim-step-open -bottom-2 shadow-md" : "bottom-0 bg-[rgba(128,128,128,0.1)]"}`}
      />
      <div className="relative w-full py-2 pr-1">
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-start gap-2 text-left">
          <span
            className="relative z-10 mr-1 flex h-7 w-7 flex-shrink-0 items-center justify-center"
            style={{ color: step.done ? "#22c55e" : "#fff" }}
          >
            <Icon name={step.done ? "check_circle_custom" : icon} size={16} />
          </span>
          <span className={`flex min-w-0 flex-1 flex-col items-start gap-1 pt-1 ${step.done ? "opacity-30" : ""}`}>
            <Tip text={step.address} position="top" className="max-w-full min-w-0">
              <span className="block truncate text-[13px] font-semibold tracking-[-0.2px] text-neutraldark-900">
                {step.name}
              </span>
            </Tip>
            {step.km > 0 && (
              <span className="text-[12px] font-semibold text-neutraldark-600">{formatKm(step.km)} km</span>
            )}
          </span>
          <span className="flex flex-shrink-0 flex-col items-end gap-0.5">
            {step.done && step.doneAt ? (
              <span className="rounded-[8px] bg-[rgba(34,197,94,0.14)] px-1.5 py-1 text-[11px] font-semibold tracking-[-0.2px] text-[#4ade80]">
                {step.doneAt}
              </span>
            ) : (
              <>
                {step.slot && (
                  <span className="whitespace-nowrap rounded-[8px] border border-borderdark-900 bg-inputdark-900 px-1.5 py-0.5 text-[11px] font-semibold tracking-[-0.2px] text-neutraldark-900">
                    {step.slot}
                  </span>
                )}
                {step.eta && (
                  <span className="mt-1 flex items-center gap-1 px-[3px] text-[12px] font-semibold whitespace-nowrap text-neutraldark-600">
                    <Icon name="bolt_boost" size={14} />
                    {step.eta}
                  </span>
                )}
              </>
            )}
          </span>
        </button>

        {/* Detail: grid rows 0fr ↔ 1fr animates its height */}
        <div className={`biiim-expand grid ${open ? "biiim-expand-open" : ""}`}>
          <div className="min-h-0 overflow-hidden">
            <div className="flex flex-col gap-2 pt-3 pl-9" inert={!open}>
              {children}
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

const BOX =
  "biiim-expand-item rounded-[12px] border border-borderdark-900 bg-[rgba(13,13,13,0.3)] shadow-md";

// Number of packages; opens their detail.
function PackagesBox({ count, onOpen }: { count: number; onOpen: () => void }) {
  return (
    <button
      type="button"
      disabled={count === 0}
      onClick={onOpen}
      className={`${BOX} flex items-center justify-between gap-2 px-3 py-2 text-neutraldark-900 enabled:hover:opacity-80`}
      style={{ "--i": 0 } as React.CSSProperties}
    >
      <span className="flex items-center gap-1 text-[12px] font-semibold">
        <Icon name="package" size={16} />
        {count}
      </span>
      {count > 0 && <Icon name="chevron_forward" size={16} />}
    </button>
  );
}

// What's in the van when it leaves the step, and how full it is.
function LoadingBox({ loading }: { loading: Loading }) {
  const n = (v: number) => v.toLocaleString("fr-FR");
  return (
    <div className={`${BOX} flex flex-col gap-3 px-3 pt-2.5 pb-3`} style={{ "--i": 1 } as React.CSSProperties}>
      <div className="flex items-center gap-3 text-[12px] font-semibold text-neutraldark-900">
        <span>{n(loading.volume)} m³</span>
        <span>{n(loading.weight)} kg</span>
        <span>{n(loading.floorSpace)} m²</span>
      </div>
      <div className="flex w-full items-center gap-2">
        <div className="relative h-4 w-full overflow-hidden rounded-[12px] bg-borderdark-800/80">
          <div
            className="absolute inset-y-0 left-0 min-w-4 rounded-[12px] bg-neutraldark-900 transition-[width] duration-500"
            style={{ width: `${loading.fill}%` }}
          />
        </div>
        <span className="text-[11px] font-semibold text-neutraldark-900">{loading.fill}%</span>
      </div>
    </div>
  );
}

// Moving the step up or down the tour, changing its address, moving it to
// another tour, or taking it out of the tour.
function ActionsBox({
  up = false,
  down = false,
  notEditable = false,
  edit = false,
  move = false,
  onDemo,
}: {
  up?: boolean;
  down?: boolean;
  notEditable?: boolean;
  edit?: boolean;
  move?: boolean;
  onDemo: (what: string) => void;
}) {
  if (!up && !down && !notEditable && !edit && !move) return null;
  const btn = (icon: string, tooltip: string, what: string) => (
    <IconBtn icon={icon} tooltip={tooltip} tooltipPosition="top" rounded={false} onClick={() => onDemo(what)} />
  );
  return (
    <div className={`${BOX} flex items-center gap-1 px-2 py-1.5`} style={{ "--i": 2 } as React.CSSProperties}>
      {up && btn("stat_plus", "Monter d’un cran", "Le changement d’ordre")}
      {up && btn("stat_plus_2", "Commencer par", "Le changement d’ordre")}
      {down && btn("stat_minus", "Descendre d’un cran", "Le changement d’ordre")}
      {down && btn("stat_minus_2", "Terminer par", "Le changement d’ordre")}
      {notEditable && <span className="px-1 text-[11px] text-neutraldark-500 italic">Non modifiable</span>}
      {(edit || move) && (up || down || notEditable) && <span className="mx-1 h-5 w-px bg-borderdark-900" />}
      {edit && btn("edit", "Modifier", "La modification de l’adresse")}
      {move && btn("transfer", "Transférer vers une tournée", "Le transfert")}
      {move && btn("remove_step", "Désaffecter", "La désaffectation")}
    </div>
  );
}
