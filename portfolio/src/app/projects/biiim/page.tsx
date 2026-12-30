import {
  Chapters,
  ConceptionChapter,
  MechanicsChapter,
  NeedsChapter,
  PageContent,
  ProjectHero,
  ScreensChapter,
  TextChapter,
  type MechanicMedia,
} from "@/components";
import { BiiimMapSection } from "@/components/biiimMap/BiiimMapSection";
import { PROJECT_CONTENT } from "@/lib/projectContent";

const shot = (folder: string, n: number) =>
  `/biiim_solution/${folder}/${folder}-${String(n).padStart(2, "0")}.png`;
const shots = (folder: string, ns: number[]) => ns.map((n) => shot(folder, n));

const section = (id: string) =>
  PROJECT_CONTENT.biiim.find((s) => s.id === id)!;

// Screens of each mechanic, in the order of its points: the dashboard's
// three, the map's three, then the copilots' three.
const MECHANIC_MEDIA: MechanicMedia[] = [
  { screens: [shot("copilot", 35), ...shots("dashboard", [2, 1, 9])] },
  { screens: shots("dashboard", [3, 5, 6, 7, 8]) },
  { screens: shots("dashboard", [4]) },
  { screens: shots("map", [3, 1, 2, 15, 14]) },
  { screens: shots("map", [5, 6, 8, 9, 10, 11, 13]) },
  { screens: shots("map", [4, 7, 12]) },
  { screens: shots("copilot", [6, 2, 3, 4, 5, 7, 9, 12, 13, 14, 15]) },
  { screens: shots("copilot", [8, 1, 16, 17, 18, 19, 20, 21, 22, 23]) },
  { screens: shots("copilot", [24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34]) },
];

// Every full screen of the project (the two small zoomed crops of the
// copilots, 10 and 11, are left out).
const SCREENS = [
  ...shots("dashboard", [1, 2, 3, 4, 5, 6, 7, 8, 9]),
  ...shots("map", Array.from({ length: 15 }, (_, i) => i + 1)),
  ...shots(
    "copilot",
    Array.from({ length: 35 }, (_, i) => i + 1).filter((n) => n !== 10 && n !== 11),
  ),
];

export default function BiiimProject() {
  return (
    <PageContent className="pb-[320px]">
      <ProjectHero
        slug="biiim"
        specs="Projet · SaaS B2B · 2025 — 2026"
        title="biiim Solution — le TMS des transporteurs routiers, augmenté par l’IA."
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <p className="reveal font-sans font-medium text-[16px] leading-[1.6] tracking-[-0.3px] text-neutrallight-700 dark:text-neutraldark-600">
          {"Commandes, tournées, conducteurs, véhicules et facturation dans une seule application, avec des copilotes IA activés métier par métier. Vos équipes décident, l’IA exécute."}
        </p>
      </div>

      <Chapters>
        <TextChapter section={section("mission")} />
        <NeedsChapter section={section("besoin")} />
        <ConceptionChapter section={section("conception")} images={[]} />
        <MechanicsChapter
          section={section("mecaniques")}
          media={MECHANIC_MEDIA}
          background="/img/bg_app_biiim.jpg"
          format="landscape"
        />
      </Chapters>

      <BiiimMapSection />

      <Chapters>
        <NeedsChapter section={section("contributions")} />
        <ScreensChapter screens={SCREENS} name="biiim Solution" format="landscape" />
      </Chapters>
    </PageContent>
  );
}
