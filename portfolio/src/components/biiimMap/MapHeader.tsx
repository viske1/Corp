"use client";

import { useEffect, useRef, useState } from "react";
import {
  DAY,
  UNAFFECTED,
  UNAFFECTED_COLOR,
  durationShort,
  formatKm,
  type Tour,
} from "./data";
import type { MapPrefs } from "./MapCanvas";
import {
  FLOAT,
  FilterChip,
  Icon,
  IconBtn,
  ProgressRing,
  Switch,
  TextBtn,
  Tip,
} from "./ui";

export type Filters = { tags: string[]; drivers: string[]; toll: string[] };

type Props = {
  tours: Tour[];
  allTours: Tour[];
  shown: Record<string, boolean>;
  tolls: Record<string, boolean>;
  unaffectedShown: boolean;
  showFinished: boolean;
  filters: Filters;
  prefs: MapPrefs;
  onFilters: (f: Filters) => void;
  onPrefs: (p: MapPrefs) => void;
  onToggleTour: (tour: Tour) => void;
  onToggleUnaffected: () => void;
  onShowAll: () => void;
  onHideAll: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleFinished: () => void;
  onToggleToll: (tour: Tour) => void;
  onDemo: (what: string) => void;
  topOpen: boolean;
  onTopOpen: (open: boolean) => void;
};

// Overlay at the top of the map (HeaderMapView + HeaderMapViewMiddle): on
// the left the day's summary and the map actions, on the right the filters
// and the tour cards, each side collapsible into a small bar.
export function MapHeader(p: Props) {
  const [dayOpen, setDayOpen] = useState(true);
  const done = p.allTours.reduce(
    (n, t) => n + t.steps.filter((s) => s.done).length,
    0,
  );
  const total = p.allTours.reduce((n, t) => n + t.steps.length, 0);
  const distance = p.allTours.reduce((n, t) => n + t.distance, 0);
  const duration = p.allTours.reduce((n, t) => n + t.duration, 0);
  const anyShown = p.allTours.some((t) => p.shown[t.id]);
  const allShown = p.allTours.every((t) => p.shown[t.id]);

  const progress = (
    <div className="flex items-center gap-[1px]">
      <ProgressRing value={done / total} />
      <span className="ml-1.5 text-[13px] font-medium tracking-[-0.2px] text-neutraldark-900">
        {done}
      </span>
      <span className="text-[13px] font-medium tracking-[-0.2px] text-neutraldark-600">
        /{total}
      </span>
    </div>
  );

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[70] flex items-start justify-between gap-4 p-2">
      {/* Day summary and map actions */}
      <div className="pointer-events-auto flex-shrink-0">
        {!dayOpen ? (
          <div
            className={`biiim-pop flex h-12 items-center gap-2 px-2 ${FLOAT}`}
          >
            <IconBtn
              icon="open_in_full"
              tooltip="Agrandir le panneau"
              tooltipPosition="bottom-right"
              onClick={() => setDayOpen(true)}
              className="opacity-50 hover:opacity-100"
            />
            <IconBtn
              icon="flag"
              tooltip="Étapes terminées"
              onClick={p.onToggleFinished}
              className={p.showFinished ? "" : "opacity-40"}
            />
            <div className="pr-1">{progress}</div>
          </div>
        ) : (
          <div className="biiim-pop flex flex-col items-start gap-2">
            <div className={`relative flex w-full flex-col gap-2 p-2 ${FLOAT}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="absolute top-[9px] left-2">
                  <IconBtn
                    icon="close_fullscreen"
                    tooltip="Réduire le panneau"
                    tooltipPosition="bottom-right"
                    onClick={() => setDayOpen(false)}
                    className="opacity-50 hover:opacity-100"
                  />
                </div>
                <span className="py-1 pl-9 text-[14px] font-semibold tracking-[-0.4px] text-neutraldark-900">
                  {DAY.name}
                </span>
                <IconBtn
                  icon="documentation"
                  tooltip="Documentation de la carte"
                  onClick={() => p.onDemo("La documentation")}
                  className="opacity-40 hover:opacity-100"
                />
              </div>
              <div className="flex items-center gap-3 rounded-[12px] border border-borderdark-900 bg-containerdark-900 p-2 shadow-md">
                <Stat
                  icon="step"
                  label="Tournées"
                  value={String(p.allTours.length)}
                />
                <Stat
                  icon="clock_up"
                  label="Durée"
                  value={durationShort(duration)}
                />
                <Stat
                  icon="distance_step"
                  label="Distance (km)"
                  value={`${formatKm(distance)} km`}
                />
              </div>
            </div>
            <div
              className={`flex h-full w-full min-w-0 items-center !rounded-[14px] ${FLOAT}`}
            >
              <div className="flex gap-1 border-r border-borderdark-900 p-1">
                <PrefsButton prefs={p.prefs} onPrefs={p.onPrefs} />
                <IconBtn
                  icon="add"
                  tooltip="Zoomer"
                  size="md"
                  onClick={p.onZoomIn}
                />
                <IconBtn
                  icon="minus"
                  tooltip="Dézoomer"
                  size="md"
                  onClick={p.onZoomOut}
                />
              </div>
              <div className="flex gap-1 border-r border-borderdark-900 p-1">
                <IconBtn
                  icon="flag"
                  tooltip={
                    p.showFinished
                      ? "Masquer les étapes terminées"
                      : "Afficher les étapes terminées"
                  }
                  size="md"
                  onClick={p.onToggleFinished}
                  className={p.showFinished ? "" : "opacity-40"}
                />
                <IconBtn
                  icon="bucket_check"
                  tooltip="Récapitulatif des tournées"
                  size="md"
                  onClick={() => p.onDemo("Le récapitulatif PDF")}
                />
              </div>
              <div className="flex w-full items-center justify-end gap-2 p-1 pl-2">
                {progress}
                <TextBtn
                  icon="add"
                  onClick={() => p.onDemo("L’ajout de tournée")}
                >
                  Ajouter une tournée
                </TextBtn>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filters and tour cards */}
      <div className="pointer-events-auto hidden min-w-0 lg:block">
        {!p.topOpen ? (
          <div
            className={`biiim-pop flex h-10 items-center gap-2 px-1.5 ${FLOAT}`}
          >
            <Chips {...p} />
            <Eyes
              anyShown={anyShown}
              allShown={allShown}
              onShowAll={p.onShowAll}
              onHideAll={p.onHideAll}
            />
            <IconBtn
              icon="open_in_full"
              tooltip="Agrandir le panneau"
              tooltipPosition="bottom-left"
              onClick={() => p.onTopOpen(true)}
              className="opacity-50 hover:opacity-100"
            />
          </div>
        ) : (
          <div
            className={`biiim-pop flex min-w-0 flex-col gap-1 p-1.5 ${FLOAT}`}
          >
            <div className="flex items-center justify-between gap-6">
              <Chips {...p} />
              <div className="relative flex items-center gap-1.5 pr-[34px]">
                <Eyes
                  anyShown={anyShown}
                  allShown={allShown}
                  onShowAll={p.onShowAll}
                  onHideAll={p.onHideAll}
                />
                <TextBtn
                  icon="add"
                  bordered
                  onClick={() => p.onDemo("L’ajout de tournée")}
                >
                  Ajouter une tournée
                </TextBtn>
                <div className="absolute right-0">
                  <IconBtn
                    icon="close_fullscreen"
                    tooltip="Réduire le panneau"
                    tooltipPosition="bottom-left"
                    onClick={() => p.onTopOpen(false)}
                    className="opacity-50 hover:opacity-100"
                  />
                </div>
              </div>
            </div>
            <div className="flex h-[120px] min-w-0 items-end gap-2 pr-[2px]">
              <UnaffectedCard
                shown={p.unaffectedShown}
                onToggle={p.onToggleUnaffected}
                onDemo={p.onDemo}
              />
              <div className="biiim-cards flex h-[120px] max-w-[min(56vw,820px)] min-w-0 flex-1 items-end gap-2 overflow-x-auto overflow-y-hidden px-3 pb-[2px]">
                {p.tours.length === 0 && (
                  <div className="flex h-28 min-w-[212px] flex-shrink-0 flex-col items-start justify-end gap-1 rounded-[14px] bg-[linear-gradient(180deg,#1E1F23,#141417)] p-5">
                    <span className="text-[13px] font-semibold tracking-[-0.2px] text-neutraldark-900">
                      Aucune tournée
                    </span>
                    <span className="text-[11px] font-semibold tracking-[-0.2px] text-neutraldark-600">
                      Aucune tournée ne correspond aux filtres
                    </span>
                  </div>
                )}
                {p.tours.map((t) => (
                  <TourCard
                    key={t.id}
                    tour={t}
                    shown={!!p.shown[t.id]}
                    withToll={p.tolls[t.id]}
                    onClick={() => p.onToggleTour(t)}
                    onToggleToll={() => p.onToggleToll(t)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-1 whitespace-nowrap">
      <Icon name={icon} size={14} className="text-neutraldark-600 opacity-70" />
      <span className="text-[13px] font-medium tracking-[-0.2px] text-neutraldark-600">
        {label} :
      </span>
      <span className="text-[13px] font-medium tracking-[-0.2px] text-neutraldark-900">
        {value}
      </span>
    </div>
  );
}

function Chips(p: Props) {
  const tags = [...new Set(p.allTours.flatMap((t) => t.tags))];
  const toggle = (key: keyof Filters, v: string, single = false) => {
    const cur = p.filters[key];
    const next = cur.includes(v)
      ? cur.filter((x) => x !== v)
      : single
        ? [v]
        : [...cur, v];
    p.onFilters({ ...p.filters, [key]: next });
  };
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <FilterChip
        label="Tags"
        options={tags.map((t) => ({ value: t, label: t }))}
        selected={p.filters.tags}
        onToggle={(v) => toggle("tags", v)}
        onClear={() => p.onFilters({ ...p.filters, tags: [] })}
      />
      <FilterChip
        label="Conducteurs"
        options={p.allTours.map((t) => ({ value: t.id, label: t.driver }))}
        selected={p.filters.drivers}
        onToggle={(v) => toggle("drivers", v)}
        onClear={() => p.onFilters({ ...p.filters, drivers: [] })}
      />
      <FilterChip
        label="Péage"
        options={[
          { value: "with", label: "Avec péage" },
          { value: "without", label: "Sans péage" },
        ]}
        selected={p.filters.toll}
        onToggle={(v) => toggle("toll", v, true)}
        onClear={() => p.onFilters({ ...p.filters, toll: [] })}
      />
    </div>
  );
}

function Eyes({
  anyShown,
  allShown,
  onShowAll,
  onHideAll,
}: {
  anyShown: boolean;
  allShown: boolean;
  onShowAll: () => void;
  onHideAll: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <IconBtn
        icon="eye"
        kind="bordered"
        tooltip="Afficher toutes les tournées"
        disabled={allShown}
        onClick={onShowAll}
      />
      <IconBtn
        icon="eye-off"
        kind="bordered"
        tooltip="Masquer toutes les tournées"
        disabled={!anyShown}
        onClick={onHideAll}
      />
    </div>
  );
}

function UnaffectedCard({
  shown,
  onToggle,
  onDemo,
}: {
  shown: boolean;
  onToggle: () => void;
  onDemo: (w: string) => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onToggle}
      className={`relative mr-2 h-28 min-w-[212px] flex-shrink-0 -translate-y-[2px] cursor-pointer overflow-hidden rounded-[14px] bg-[linear-gradient(180deg,#1E1F23_0%,#141417_100%)] p-2 transition-shadow ${shown ? "ring-2" : "biiim-card-border"}`}
      style={
        shown
          ? ({ "--tw-ring-color": UNAFFECTED_COLOR } as React.CSSProperties)
          : undefined
      }
    >
      <span className="flex h-full flex-col items-start justify-between gap-2">
        <span className="flex h-full w-full items-center">
          <span className="flex flex-col items-baseline gap-1 pl-3 whitespace-nowrap">
            <span className="text-[20px] leading-none font-semibold tracking-[-0.4px] text-neutraldark-900">
              {UNAFFECTED.length}
            </span>
            <span className="-translate-y-px text-[11px] font-semibold tracking-[-0.2px] text-neutraldark-600">
              Étapes non affectées
            </span>
          </span>
        </span>
        <span
          className="flex w-full items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <IconBtn
            icon="arrow_split"
            kind="bordered"
            rounded={false}
            wide
            tooltip={shown ? "Masquer les étapes" : "Toutes les étapes"}
            onClick={onToggle}
          />
          <IconBtn
            icon="refresh"
            kind="bordered"
            rounded={false}
            tooltip="Rafraîchir"
            onClick={() => onDemo("Le rafraîchissement")}
          />
          <IconBtn
            icon="warning"
            kind="solid-destructive"
            rounded={false}
            wide
            tooltip="Erreur de géolocalisation"
            onClick={() => onDemo("La correction des adresses")}
          />
        </span>
      </span>
    </div>
  );
}

function TourCard({
  tour,
  shown,
  withToll,
  onClick,
  onToggleToll,
}: {
  tour: Tour;
  shown: boolean;
  withToll: boolean;
  onClick: () => void;
  onToggleToll: () => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      className={`relative h-28 w-[256px] flex-shrink-0 cursor-pointer rounded-[14px] bg-[linear-gradient(180deg,#1E1F23_0%,#141417_100%)] p-2 shadow-[0_2px_8px_0px_rgba(0,0,0,0.7)] transition-shadow ${shown ? "ring-2" : "biiim-card-border"}`}
      style={
        shown
          ? ({ "--tw-ring-color": tour.color.main } as React.CSSProperties)
          : undefined
      }
    >
      <span className="flex h-full flex-col items-start justify-between">
        <span className="flex w-full min-w-0 items-center justify-between gap-1">
          <span className="flex min-w-0 flex-1 items-center gap-2 pl-2">
            <span className="block truncate text-[13px] font-semibold tracking-[-0.2px] text-neutraldark-900">
              {tour.driver}
            </span>
            {tour.tags[0] && (
              <span className="flex flex-shrink-0 items-center gap-1">
                <span className="rounded-[6px] border border-[rgba(245,165,36,0.3)] bg-[rgba(245,165,36,0.1)] px-1.5 py-px text-[11px] font-medium text-[#F5A524]">
                  {tour.tags[0]}
                </span>
                {tour.tags.length > 1 && (
                  <Tip text={tour.tags.slice(1).join(" · ")}>
                    <span className="flex min-w-[28px] justify-end rounded-full bg-borderdark-900 px-1.5 text-[11px] font-medium tracking-[-0.2px] text-neutraldark-900">
                      +{tour.tags.length - 1}
                    </span>
                  </Tip>
                )}
              </span>
            )}
          </span>
          <span onClick={(e) => e.stopPropagation()}>
            <IconBtn icon="more_vert" tooltip="Actions (démo)" />
          </span>
        </span>
        <span className="flex w-full items-center justify-between gap-3 rounded-[8px] bg-buttondark-900 px-2.5 py-1.5">
          <CardStat icon="route" value={`${tour.steps.length} pts`} />
          <CardStat
            icon="distance_step"
            value={`${formatKm(tour.distance)} km`}
          />
          <CardStat icon="clock_up" value={durationShort(tour.duration)} />
        </span>
        <span className="flex w-full items-center gap-1">
          <Tip
            text={`Volume ${tour.volume.toLocaleString("fr-FR")} m³ · Surface ${tour.floorSpace.toLocaleString("fr-FR")} m²`}
            position="top"
            className="!flex w-full"
          >
            <span className="biiim-load relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-[8px] bg-buttondark-900 px-2.5 py-1.5">
              <span className="relative z-10 flex items-center gap-1">
                <Icon
                  name="widget_small"
                  size={14}
                  className="text-neutraldark-900"
                />
                <span className="text-[11px] font-medium tracking-[-0.2px] text-neutraldark-900">
                  Charge
                </span>
              </span>
              <span className="relative z-10 text-[11px] font-medium tracking-[-0.2px] text-neutraldark-900">
                {tour.weight.toLocaleString("fr-FR")} kg
              </span>
            </span>
          </Tip>
          <Tip
            text={
              withToll
                ? `Avec péage · ${tour.tollCost.toLocaleString("fr-FR")} €`
                : "Sans péage · cliquer pour activer"
            }
            position="top-right"
          >
            <span
              role="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleToll();
              }}
              className={`flex items-center rounded-[8px] bg-buttondark-900 px-2.5 py-1.5 transition-opacity hover:opacity-60 ${withToll ? "text-[#4ade80]" : "text-neutraldark-900"}`}
            >
              <Icon name={withToll ? "toll" : "no_toll"} size={14} />
            </span>
          </Tip>
        </span>
      </span>
    </div>
  );
}

function CardStat({ icon, value }: { icon: string; value: string }) {
  return (
    <span className="flex items-center gap-1 whitespace-nowrap">
      <Icon name={icon} size={14} className="text-neutraldark-900" />
      <span className="text-[11px] font-medium tracking-[-0.2px] text-neutraldark-900">
        {value}
      </span>
    </span>
  );
}

// Map settings (MapPrefsModal, here a small popover): which labels to show.
function PrefsButton({
  prefs,
  onPrefs,
}: {
  prefs: MapPrefs;
  onPrefs: (p: MapPrefs) => void;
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
  const rows: [keyof MapPrefs, string][] = [
    ["highways", "Autoroutes et numéros de routes"],
    ["roadLabels", "Noms des rues"],
    ["places", "Points d’intérêt"],
  ];
  return (
    <div ref={root} className="relative">
      <IconBtn
        icon="settings"
        tooltip={open ? undefined : "Réglages de la carte"}
        size="md"
        onClick={() => setOpen((o) => !o)}
      />
      {open && (
        <div className="biiim-pop absolute top-full left-0 z-[90] mt-2 w-[280px] rounded-[14px] border border-borderdark-900 bg-containerdark-900 p-3 shadow-[0_10px_30px_rgba(0,0,0,0.6)]">
          <span className="mb-2 block text-[13px] font-semibold tracking-[-0.2px] text-neutraldark-900">
            Réglages de la carte
          </span>
          {rows.map(([key, label]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center justify-between gap-3 py-1.5 text-[12px] font-medium tracking-[-0.2px] text-neutraldark-700"
            >
              {label}
              <Switch
                on={prefs[key]}
                onChange={() => onPrefs({ ...prefs, [key]: !prefs[key] })}
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
