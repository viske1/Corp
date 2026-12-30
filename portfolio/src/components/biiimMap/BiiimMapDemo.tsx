"use client";

import { useMemo, useRef, useState } from "react";
import { TOURS, UNAFFECTED, UNAFFECTED_COLOR, doneCount, type LngLat, type Tour } from "./data";
import { MapCanvas, type MapHandle, type MapLine, type MapPin, type MapPrefs } from "./MapCanvas";
import { MapHeader, type Filters } from "./MapHeader";
import { MapMarker } from "./MapMarker";
import { TourPanel, UnaffectedPanel, type ScrollTarget } from "./TourPanel";
import { TourPills, type Pill } from "./TourPills";

// Interactive demo of biiim's live map (the TMS's MapView, rebuilt from its
// Vue components with fake data and no backend): tours drawn on the map
// with their step markers, the day's summary and actions, filters, tour
// cards, the tours' panels and the pills at the bottom. Actions that would
// change real data only show a notice.
const ALL_POINTS = TOURS.flatMap((t) => t.line);

export function BiiimMapDemo() {
  const map = useRef<MapHandle>(null);
  const [shown, setShown] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(TOURS.map((t) => [t.id, true])),
  );
  const [open, setOpen] = useState<string[]>(["t1"]);
  // Steps whose detail is open in the panels, and the one to scroll to.
  const [openSteps, setOpenSteps] = useState<string[]>([]);
  const [scrollTo, setScrollTo] = useState<ScrollTarget | null>(null);
  const [unaffectedShown, setUnaffectedShown] = useState(false);
  const [showFinished, setShowFinished] = useState(true);
  const [topOpen, setTopOpen] = useState(true);
  const [tolls, setTolls] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(TOURS.map((t) => [t.id, t.withToll])),
  );
  const [filters, setFilters] = useState<Filters>({ tags: [], drivers: [], toll: [] });
  const [prefs, setPrefs] = useState<MapPrefs>({ roadLabels: false, places: false, highways: false });
  const [notice, setNotice] = useState<{ text: string; key: number } | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const tours = useMemo(
    () =>
      TOURS.filter(
        (t) =>
          (filters.tags.length === 0 || t.tags.some((g) => filters.tags.includes(g))) &&
          (filters.drivers.length === 0 || filters.drivers.includes(t.id)) &&
          (filters.toll.length === 0 || (filters.toll[0] === "with") === tolls[t.id]),
      ),
    [filters, tolls],
  );
  const visible = tours.filter((t) => shown[t.id]);

  const lines: MapLine[] = useMemo(
    () =>
      TOURS.map((t) => ({
        id: t.id,
        line: t.line,
        color: t.color.main,
        visible: !!shown[t.id] && tours.includes(t),
      })),
    [shown, tours],
  );

  const pins: MapPin[] = [
    ...visible.flatMap((t) =>
      [t.start, ...t.steps]
        .map((s, i) => ({ s, i }))
        .filter(({ s }) => showFinished || !s.done)
        .map(({ s, i }) => ({
          id: s.id,
          at: s.at,
          z: open.includes(t.id) ? 1100 : 1000,
          node: (
            <MapMarker
              kind={s.kind}
              number={i}
              total={t.steps.length}
              color={t.color.main}
              done={s.done}
              doneAt={s.doneAt}
              driver={t.driver}
              name={s.name}
              address={s.address}
              slot={s.slot}
              packages={s.packages}
              onSelect={() => selectStep(t.id, s.id)}
            />
          ),
        })),
    ),
    ...(unaffectedShown
      ? UNAFFECTED.map((s) => ({
          id: s.id,
          at: s.at,
          node: (
            <MapMarker
              kind={s.kind}
              number={0}
              total={1}
              color={UNAFFECTED_COLOR}
              done={false}
              name={`${s.order} · ${s.name}`}
              address={s.address}
              slot={s.slot}
              packages={s.packages}
              onSelect={() => selectStep("unaffected", s.id)}
            />
          ),
        }))
      : []),
  ];

  const demo = (what: string) => {
    clearTimeout(noticeTimer.current);
    setNotice({ text: `${what} n’est pas disponible dans la démo.`, key: Date.now() });
    noticeTimer.current = setTimeout(() => setNotice(null), 2600);
  };

  const togglePanel = (id: string) =>
    setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));

  const toggleTour = (t: Tour) => {
    const on = !shown[t.id];
    setShown((s) => ({ ...s, [t.id]: on }));
    if (on) map.current?.fit(t.line);
    else setOpen((o) => o.filter((x) => x !== t.id));
  };

  const toggleUnaffected = () => {
    const on = !unaffectedShown;
    setUnaffectedShown(on);
    if (on) map.current?.fit(UNAFFECTED.map((s) => s.at));
    else setOpen((o) => o.filter((x) => x !== "unaffected"));
  };

  const showAll = () => {
    setShown(Object.fromEntries(TOURS.map((t) => [t.id, true])));
    map.current?.fit(tours.flatMap((t) => t.line));
  };

  const hideAll = () => {
    setShown({});
    setOpen((o) => o.filter((x) => x === "unaffected"));
  };

  const focus = (at: LngLat) => map.current?.fit([at]);

  // Opens a step's detail; the map goes to it.
  const toggleStep = (id: string, at: LngLat) => {
    const on = !openSteps.includes(id);
    setOpenSteps((s) => (on ? [...s, id] : s.filter((x) => x !== id)));
    if (on) focus(at);
  };

  // A click on a marker: the step's panel opens, scrolled to the step with
  // its detail open.
  const selectStep = (panel: string, id: string) => {
    setOpen((o) => (o.includes(panel) ? o : [...o, panel]));
    setOpenSteps((s) => (s.includes(id) ? s : [...s, id]));
    setScrollTo((t) => ({ id, key: (t?.key ?? 0) + 1 }));
  };

  const pills: Pill[] = [
    ...(unaffectedShown
      ? [
          {
            id: "unaffected",
            label: "Non affectées",
            main: UNAFFECTED_COLOR,
            secondary: "#C9DAE8",
            open: open.includes("unaffected"),
            count: String(UNAFFECTED.length),
            unaffected: true,
          },
        ]
      : []),
    ...visible.map((t) => ({
      id: t.id,
      label: t.driver,
      main: t.color.main,
      secondary: t.color.secondary,
      open: open.includes(t.id),
      count: `${doneCount(t)}/${t.steps.length}`,
    })),
  ];

  const panels = [
    ...(open.includes("unaffected") && unaffectedShown ? ["unaffected"] : []),
    ...visible.filter((t) => open.includes(t.id)).map((t) => t.id),
  ];

  return (
    <div className="biiim-map relative h-full w-full overflow-hidden bg-[#242a36] font-sans text-neutraldark-900 select-none">
      <MapCanvas ref={map} bounds={ALL_POINTS} lines={lines} pins={pins} prefs={prefs} />

      <MapHeader
        tours={tours}
        allTours={TOURS}
        shown={shown}
        tolls={tolls}
        unaffectedShown={unaffectedShown}
        showFinished={showFinished}
        filters={filters}
        prefs={prefs}
        onFilters={setFilters}
        onPrefs={setPrefs}
        onToggleTour={toggleTour}
        onToggleUnaffected={toggleUnaffected}
        onShowAll={showAll}
        onHideAll={hideAll}
        onZoomIn={() => map.current?.zoomIn()}
        onZoomOut={() => map.current?.zoomOut()}
        onToggleFinished={() => setShowFinished((f) => !f)}
        onToggleToll={(t) => setTolls((x) => ({ ...x, [t.id]: !x[t.id] }))}
        onDemo={demo}
        topOpen={topOpen}
        onTopOpen={setTopOpen}
      />

      {/* Open tour panels, along the right edge under the header */}
      {panels.length > 0 && (
        <div
          className={`pointer-events-none absolute right-0 bottom-[76px] z-[60] hidden justify-end pl-2 transition-[top] duration-300 md:flex ${topOpen ? "lg:top-[204px] top-[170px]" : "top-[170px] lg:top-[64px]"}`}
        >
          <div className="biiim-panels pointer-events-auto flex max-w-[min(50vw,672px)] overflow-x-auto rounded-l-[28px] border-y border-l border-borderdark-900 bg-containerdark-900">
            {panels.map((id) => {
              if (id === "unaffected")
                return (
                  <UnaffectedPanel
                    key={id}
                    onClose={() => togglePanel(id)}
                    openSteps={openSteps}
                    onToggleStep={toggleStep}
                    scrollTo={scrollTo}
                    onDemo={demo}
                  />
                );
              const t = TOURS.find((x) => x.id === id)!;
              return (
                <TourPanel
                  key={id}
                  tour={t}
                  withToll={tolls[id]}
                  onToggleToll={() => setTolls((x) => ({ ...x, [id]: !x[id] }))}
                  onClose={() => togglePanel(id)}
                  openSteps={openSteps}
                  onToggleStep={toggleStep}
                  scrollTo={scrollTo}
                  onDemo={demo}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Pills of the tours on the map */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-[60] flex items-center justify-center gap-2 px-4">
        <TourPills pills={pills} onSelect={togglePanel} />
      </div>

      {notice && (
        <div
          key={notice.key}
          className="biiim-pop absolute top-1/2 left-1/2 z-[90] -translate-x-1/2 -translate-y-1/2 rounded-[12px] border border-borderdark-900 bg-containerdark-900/95 px-4 py-2.5 text-[13px] font-medium tracking-[-0.2px] text-neutraldark-900 shadow-[0_10px_30px_rgba(0,0,0,0.6)] backdrop-blur-md"
        >
          {notice.text}
        </div>
      )}
    </div>
  );
}
