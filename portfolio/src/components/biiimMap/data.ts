// Fake data for the biiim map demo: one day of tours around Lyon. The road
// lines in routes.json were computed once (OSRM) through each tour's stops,
// so they follow real roads; everything else here is made up.
import routes from "./routes.json";

export type LngLat = [number, number];
export type StepKind = "picking" | "delivery";

export type Step = {
  id: string;
  name: string;
  address: string;
  at: LngLat;
  kind: StepKind;
  slot?: string;
  // Planned time ("HH:MM") and distance from the previous stop.
  eta: string;
  km: number;
  done: boolean;
  doneAt?: string;
  packages: number;
};

export type Tour = {
  id: string;
  driver: string;
  tags: string[];
  vehicle: string;
  color: { main: string; secondary: string };
  start: Step;
  steps: Step[];
  line: LngLat[];
  distance: number;
  duration: number;
  withToll: boolean;
  tollCost: number;
  weight: number;
  volume: number;
  floorSpace: number;
};

export type UnaffectedStep = {
  id: string;
  name: string;
  address: string;
  at: LngLat;
  kind: StepKind;
  slot: string;
  packages: number;
  // Picking and delivery of one order go together.
  order: string;
};

export const DAY = { name: "Live du jour 21/10/2026" };

const DEPOT = {
  name: "Entrepôt biiim Lyon Sud",
  address: "12 rue du Commerce, 69200 Vénissieux",
  at: [4.886, 45.697] as LngLat,
};

type RawStop = Omit<Step, "id" | "eta" | "km" | "done" | "doneAt"> & {
  done?: boolean;
};

const SERVICE_MIN = 15;

const time = (minutes: number) => {
  const h = Math.floor(minutes / 60) % 24;
  const m = Math.round(minutes % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

// Planned times from the legs of the computed route, with a stop of
// SERVICE_MIN at each step; done steps get a "real" time a little off plan.
function makeTour(
  id: keyof typeof routes,
  base: Omit<Tour, "id" | "start" | "steps" | "line" | "distance" | "duration">,
  startAt: number,
  stops: RawStop[],
): Tour {
  const route = routes[id];
  let clock = startAt;
  const startDone = stops[0]?.done ?? false;
  const start: Step = {
    ...DEPOT,
    id: `${id}-start`,
    kind: "picking",
    eta: time(clock),
    km: 0,
    done: startDone,
    doneAt: startDone ? time(clock + 3) : undefined,
    packages: stops.reduce((n, s) => n + s.packages, 0),
  };
  const steps = stops.map((s, i) => {
    const leg = route.legs[i];
    clock += leg.s / 60;
    const eta = time(clock);
    clock += SERVICE_MIN;
    return {
      ...s,
      id: `${id}-${i}`,
      eta,
      km: leg.km,
      done: s.done ?? false,
      doneAt: s.done ? time(clock - SERVICE_MIN + ((i * 7) % 11) - 4) : undefined,
    };
  });
  return {
    ...base,
    id,
    start,
    steps,
    line: route.line as LngLat[],
    distance: route.distance,
    duration: route.duration + steps.length * SERVICE_MIN * 60,
  };
}

export const TOURS: Tour[] = [
  makeTour(
    "t1",
    {
      driver: "Camille Moreau",
      tags: ["Nord", "ADR"],
      vehicle: "Renault Master · GH-482-KL",
      color: { main: "#E5484D", secondary: "#FF8F93" },
      withToll: true,
      tollCost: 32.4,
      weight: 1240,
      volume: 9.6,
      floorSpace: 6.2,
    },
    7 * 60 + 30,
    [
      { name: "Fromagerie Rhodanienne", address: "4 avenue Jean Jaurès, 69330 Meyzieu", at: [5.003, 45.766], kind: "picking", slot: "07:30 - 10:00", packages: 6, done: true },
      { name: "Cave des Allobroges", address: "18 rue de la Libération, 38300 Bourgoin-Jallieu", at: [5.274, 45.586], kind: "delivery", slot: "08:00 - 12:00", packages: 4, done: true },
      { name: "Épicerie du Château", address: "2 place Saint-Léger, 73000 Chambéry", at: [5.917, 45.564], kind: "delivery", slot: "10:00 - 14:00", packages: 3 },
      { name: "Hôtel du Lac", address: "21 boulevard Wilson, 73100 Aix-les-Bains", at: [5.909, 45.688], kind: "delivery", slot: "11:00 - 15:00", packages: 5 },
      { name: "Marché couvert d'Annecy", address: "7 quai Perrière, 74000 Annecy", at: [6.129, 45.899], kind: "delivery", slot: "13:00 - 18:00", packages: 8 },
    ],
  ),
  makeTour(
    "t2",
    {
      driver: "Lucas Bernard",
      tags: ["Nord", "Frigo", "Hayon"],
      vehicle: "Iveco Daily · FT-109-RS",
      color: { main: "#F5A524", secondary: "#FFD28A" },
      withToll: true,
      tollCost: 15.9,
      weight: 860,
      volume: 7.1,
      floorSpace: 4.8,
    },
    8 * 60,
    [
      { name: "Primeurs de la Vallée", address: "33 rue Jean Ligonnet, 69700 Givors", at: [4.769, 45.59], kind: "picking", slot: "08:00 - 10:00", packages: 10, done: true },
      { name: "Restaurant La Pyramide", address: "14 boulevard Fernand Point, 38200 Vienne", at: [4.874, 45.525], kind: "delivery", slot: "09:00 - 11:30", packages: 3 },
      { name: "Biocoop Voiron", address: "5 avenue Jules Ravat, 38500 Voiron", at: [5.591, 45.364], kind: "delivery", slot: "10:00 - 16:00", packages: 4 },
      { name: "Halles Sainte-Claire", address: "1 place Sainte-Claire, 38000 Grenoble", at: [5.724, 45.188], kind: "delivery", slot: "12:00 - 18:00", packages: 3 },
    ],
  ),
  makeTour(
    "t3",
    {
      driver: "Inès Laurent",
      tags: ["Sud"],
      vehicle: "Mercedes Sprinter · EK-774-PB",
      color: { main: "#3E7BFA", secondary: "#93B4FF" },
      withToll: false,
      tollCost: 0,
      weight: 1510,
      volume: 11.2,
      floorSpace: 7.4,
    },
    7 * 60,
    [
      { name: "Pépinières de la Côtière", address: "9 route de Genève, 01120 Montluel", at: [5.057, 45.851], kind: "picking", slot: "07:00 - 09:00", packages: 12, done: true },
      { name: "Jardinerie de Brou", address: "41 boulevard de Brou, 01000 Bourg-en-Bresse", at: [5.226, 46.205], kind: "delivery", slot: "08:30 - 12:00", packages: 5, done: true },
      { name: "Maison Duboeuf", address: "6 quai Lamartine, 71000 Mâcon", at: [4.835, 46.306], kind: "delivery", slot: "10:00 - 13:00", packages: 4, done: true },
      { name: "Fleuriste du Beaujolais", address: "22 rue Nationale, 69400 Villefranche-sur-Saône", at: [4.719, 45.989], kind: "delivery", slot: "13:00 - 17:00", packages: 3 },
    ],
  ),
  makeTour(
    "t4",
    {
      driver: "Hugo Petit",
      tags: ["Ouest"],
      vehicle: "Peugeot Boxer · DM-316-AC",
      color: { main: "#8E4EC6", secondary: "#C9A4F0" },
      withToll: false,
      tollCost: 0,
      weight: 640,
      volume: 5.3,
      floorSpace: 3.6,
    },
    9 * 60,
    [
      { name: "Manufacture Steel", address: "3 rue Lucien Sportisse, 42000 Saint-Étienne", at: [4.387, 45.439], kind: "picking", slot: "09:30 - 11:00", packages: 7 },
      { name: "Atelier du Forez", address: "15 place Drouillet, 42110 Feurs", at: [4.226, 45.742], kind: "delivery", slot: "11:00 - 14:00", packages: 3 },
      { name: "Textiles Roannais", address: "28 rue Mulsant, 42300 Roanne", at: [4.072, 46.034], kind: "delivery", slot: "13:00 - 18:00", packages: 4 },
    ],
  ),
];

export const UNAFFECTED: UnaffectedStep[] = [
  { id: "u1", order: "CMD-2041", name: "Scierie du Bugey", address: "Zone des Arpents, 01500 Ambérieu-en-Bugey", at: [5.358, 45.958], kind: "picking", slot: "08:00 - 12:00", packages: 2 },
  { id: "u2", order: "CMD-2041", name: "Plasturgie Oyonnax", address: "11 rue Brillat-Savarin, 01100 Oyonnax", at: [5.655, 46.256], kind: "delivery", slot: "13:00 - 17:00", packages: 2 },
  { id: "u3", order: "CMD-2047", name: "Laiterie de Rumilly", address: "2 avenue Gantin, 74150 Rumilly", at: [5.944, 45.867], kind: "picking", slot: "07:00 - 10:00", packages: 6 },
  { id: "u4", order: "CMD-2047", name: "Fromagerie de Belley", address: "8 grande rue, 01300 Belley", at: [5.688, 45.759], kind: "delivery", slot: "10:00 - 16:00", packages: 6 },
  { id: "u5", order: "CMD-2052", name: "Tissages de Tarare", address: "19 rue de la République, 69170 Tarare", at: [4.433, 45.897], kind: "picking", slot: "08:00 - 11:00", packages: 3 },
  { id: "u6", order: "CMD-2052", name: "Papeterie d'Annonay", address: "4 place des Cordeliers, 07100 Annonay", at: [4.671, 45.24], kind: "delivery", slot: "12:00 - 18:00", packages: 3 },
  { id: "u7", order: "CMD-2058", name: "Menuiserie du Guiers", address: "6 rue Gambetta, 38480 Pont-de-Beauvoisin", at: [5.668, 45.537], kind: "delivery", slot: "09:00 - 17:00", packages: 1 },
];

export const UNAFFECTED_COLOR = "#9DBAD4";

export type Package = {
  id: string;
  name: string;
  reference?: string;
  // cm and kg.
  length: number;
  width: number;
  height: number;
  weight: number;
};

const CONTAINERS = [
  { name: "Palette", length: 120, width: 80, height: 20, weight: 18 },
  { name: "Colis par défaut", length: 40, width: 30, height: 30, weight: 4 },
  { name: "Caisse isotherme", length: 60, width: 40, height: 35, weight: 7.5 },
  { name: "Carton", length: 30, width: 30, height: 20, weight: 2.5 },
];

// The packages of a step, made up from its id and count so they stay the
// same from one render (or visit) to the next.
export function packagesOf(step: { id: string; packages: number }): Package[] {
  const seed = [...step.id].reduce((n, c) => n + c.charCodeAt(0), 0);
  return Array.from({ length: step.packages }, (_, i) => {
    const c = CONTAINERS[(seed + i * 3) % CONTAINERS.length];
    return {
      id: `${step.id}-p${i}`,
      name: c.name,
      reference: (seed + i) % 4 === 0 ? `REF-${(seed * 7 + i * 13) % 900 + 100}` : undefined,
      length: c.length,
      width: c.width,
      height: c.height,
      weight: c.weight,
    };
  });
}

// Volume the vans can carry, for the fill bar.
const VAN_VOLUME = 12;

export type Loading = { volume: number; weight: number; floorSpace: number; fill: number };

// What's in the van when it leaves step `index` (0 is the depot): the
// packages of the deliveries still to come.
export function loadingAfter(tour: Tour, index: number): Loading {
  const left = tour.steps.slice(index).filter((s) => s.kind === "delivery").flatMap(packagesOf);
  const volume = left.reduce((n, p) => n + (p.length * p.width * p.height) / 1e6, 0);
  return {
    volume: Math.round(volume * 100) / 100,
    weight: Math.round(left.reduce((n, p) => n + p.weight, 0) * 10) / 10,
    floorSpace: Math.round(left.reduce((n, p) => n + (p.length * p.width) / 1e4, 0) * 100) / 100,
    fill: Math.min(100, Math.round((volume / VAN_VOLUME) * 100)),
  };
}

export const kindLabel = (kind: StepKind) => (kind === "picking" ? "Enlèvement" : "Livraison");

export const formatKm = (km: number) =>
  km.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const durationShort = (seconds: number) => {
  const m = Math.round(seconds / 60);
  return `${Math.floor(m / 60)}h, ${m % 60}min`;
};

export const durationLong = (seconds: number) => {
  const m = Math.round(seconds / 60);
  const h = Math.floor(m / 60);
  return `${h} heure${h > 1 ? "s" : ""}, ${m % 60} minutes`;
};

export const doneCount = (tour: Tour) => tour.steps.filter((s) => s.done).length;
