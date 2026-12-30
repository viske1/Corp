"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
import maplibregl, { type Map as MapLibre, type StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { LngLat } from "./data";

// Free vector basemap (no key), recolored on load to the blue-grey night
// style of the app's Google map.
const STYLE_URL = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
const LAND = "#242a36";
const WATER = "#17202e";
const ROAD = "#323a48";
const ROAD_MAJOR = "#3a4352";
const LABEL = "#8d939c";

export type MapPrefs = { roadLabels: boolean; places: boolean; highways: boolean };

export type MapLine = { id: string; line: LngLat[]; color: string; visible: boolean };

export type MapPin = { id: string; at: LngLat; node: ReactNode; z?: number };

export type MapHandle = {
  zoomIn: () => void;
  zoomOut: () => void;
  fit: (points: LngLat[]) => void;
};

// Room left around fitted points for the header and the pills.
const PADDING = { top: 200, bottom: 90, left: 80, right: 80 };

function boundsOf(points: LngLat[]) {
  const b = new maplibregl.LngLatBounds(points[0], points[0]);
  points.forEach((p) => b.extend(p));
  return b;
}

function recolor(map: MapLibre) {
  const style = map.getStyle() as StyleSpecification;
  for (const layer of style.layers) {
    const id = layer.id;
    try {
      if (layer.type === "background") map.setPaintProperty(id, "background-color", LAND);
      else if (layer.type === "fill") {
        if (/water/.test(id)) map.setPaintProperty(id, "fill-color", WATER);
        else if (/landcover|park|landuse/.test(id)) map.setPaintProperty(id, "fill-color", "#262d3a");
        else if (/building/.test(id)) map.setPaintProperty(id, "fill-color", "#2a3140");
      } else if (layer.type === "line") {
        if (/water|river/.test(id)) map.setPaintProperty(id, "line-color", WATER);
        else if (/boundary/.test(id)) map.setPaintProperty(id, "line-color", "#3d4656");
        else if (/motorway|trunk|primary|major/.test(id)) map.setPaintProperty(id, "line-color", ROAD_MAJOR);
        else if (/road|street|path|tunnel|bridge|rail/.test(id)) map.setPaintProperty(id, "line-color", ROAD);
      } else if (layer.type === "symbol") {
        // Place names in mixed case, as on the Google map.
        if (/place/.test(id)) map.setLayoutProperty(id, "text-transform", "none");
        map.setPaintProperty(id, "text-color", /place_city|place_capital/.test(id) ? "#b5bac2" : LABEL);
        map.setPaintProperty(id, "text-halo-color", LAND);
      }
    } catch {
      // Property not supported by that layer: left as is.
    }
  }
}

// Which symbol layers each preference shows.
function applyPrefs(map: MapLibre, prefs: MapPrefs) {
  const style = map.getStyle() as StyleSpecification;
  for (const layer of style.layers) {
    if (layer.type !== "symbol") continue;
    const id = layer.id;
    let on = true;
    if (/poi/.test(id)) on = prefs.places;
    else if (/shield|motorway|highway/.test(id)) on = prefs.highways;
    else if (/road|street|transportation_name/.test(id)) on = prefs.roadLabels;
    map.setLayoutProperty(id, "visibility", on ? "visible" : "none");
  }
}

// The map: the basemap, a line per tour (shown or hidden), and HTML pins
// (React nodes) kept on their coordinates as the map moves.
export const MapCanvas = forwardRef<
  MapHandle,
  { bounds: LngLat[]; lines: MapLine[]; pins: MapPin[]; prefs: MapPrefs; onBackgroundClick?: () => void }
>(function MapCanvas({ bounds, lines, pins, prefs, onBackgroundClick }, ref) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibre | null>(null);
  const ready = useRef(false);
  const pinEls = useRef(new Map<string, { el: HTMLDivElement; at: LngLat }>());
  const latest = useRef({ lines, prefs, onBackgroundClick });
  useLayoutEffect(() => {
    latest.current = { lines, prefs, onBackgroundClick };
  });

  const placePins = () => {
    const map = mapRef.current;
    if (!map) return;
    pinEls.current.forEach(({ el, at }) => {
      const p = map.project(at);
      el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`;
    });
  };

  const syncLines = () => {
    const map = mapRef.current;
    if (!map || !ready.current) return;
    for (const l of latest.current.lines) {
      const src = `line-${l.id}`;
      if (!map.getSource(src)) {
        map.addSource(src, {
          type: "geojson",
          data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: l.line } },
        });
        map.addLayer({
          id: `${src}-casing`,
          type: "line",
          source: src,
          layout: { "line-join": "round", "line-cap": "round" },
          paint: { "line-color": "#11151c", "line-width": 7, "line-opacity": 0.55 },
        });
        map.addLayer({
          id: src,
          type: "line",
          source: src,
          layout: { "line-join": "round", "line-cap": "round" },
          paint: { "line-color": l.color, "line-width": 3.5 },
        });
      }
      const vis = l.visible ? "visible" : "none";
      map.setLayoutProperty(src, "visibility", vis);
      map.setLayoutProperty(`${src}-casing`, "visibility", vis);
    }
  };

  useEffect(() => {
    if (!container.current) return;
    const map = new maplibregl.Map({
      container: container.current,
      style: STYLE_URL,
      bounds: boundsOf(bounds),
      fitBoundsOptions: { padding: PADDING },
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
      // Inside a scrolling page: the wheel scrolls the page, Ctrl/⌘ + wheel
      // zooms the map.
      cooperativeGestures: true,
      locale: {
        "CooperativeGesturesHandler.WindowsHelpText": "Ctrl + molette pour zoomer sur la carte",
        "CooperativeGesturesHandler.MacHelpText": "⌘ + molette pour zoomer sur la carte",
        "CooperativeGesturesHandler.MobileHelpText": "Utilisez deux doigts pour déplacer la carte",
      },
    });
    map.touchZoomRotate.disableRotation();
    mapRef.current = map;
    map.on("style.load", () => {
      recolor(map);
      applyPrefs(map, latest.current.prefs);
      ready.current = true;
      syncLines();
    });
    map.on("move", placePins);
    map.on("resize", placePins);
    map.on("click", () => latest.current.onBackgroundClick?.());
    placePins();
    return () => {
      ready.current = false;
      map.remove();
      mapRef.current = null;
    };
    // The map is created once; later prop changes are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(syncLines, [lines]);

  useEffect(() => {
    if (mapRef.current && ready.current) applyPrefs(mapRef.current, prefs);
  }, [prefs]);

  // New pins are placed as soon as they're in the page.
  useLayoutEffect(placePins, [pins]);

  useImperativeHandle(ref, () => ({
    zoomIn: () => mapRef.current?.zoomIn({ duration: 300 }),
    zoomOut: () => mapRef.current?.zoomOut({ duration: 300 }),
    fit: (points) => {
      const map = mapRef.current;
      if (!map || points.length === 0) return;
      map.fitBounds(boundsOf(points), { padding: PADDING, maxZoom: 10, duration: 900 });
    },
  }));

  return (
    // isolate: the pins' z-indexes stay below the header and the panels.
    <div className="absolute inset-0 isolate">
      {/* MapLibre makes its container position: relative, so it's sized
          by width/height rather than by insets. */}
      <div ref={container} className="h-full w-full" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {pins.map((p) => (
          <div
            key={p.id}
            ref={(el) => {
              if (el) {
                pinEls.current.set(p.id, { el, at: p.at });
                const map = mapRef.current;
                if (map) {
                  const pt = map.project(p.at);
                  el.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -50%)`;
                }
              } else pinEls.current.delete(p.id);
            }}
            className="biiim-pin pointer-events-auto absolute top-0 left-0 hover:!z-[2000]"
            style={{ zIndex: p.z ?? 1000 }}
          >
            {p.node}
          </div>
        ))}
      </div>
    </div>
  );
});
