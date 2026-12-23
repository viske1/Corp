import {
  Chapters,
  ConceptionChapter,
  MechanicsChapter,
  NeedsChapter,
  PageContent,
  ProjectHero,
  ScreensChapter,
  TextChapter,
  type MechanicFocus,
  type MechanicMedia,
} from "@/components";
import { PROJECT_CONTENT } from "@/lib/projectContent";

const SCREENS = Array.from({ length: 24 }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  return `/nestor/nestor-${n}.png`;
});

const section = (id: string) =>
  PROJECT_CONTENT.nestor.find((s) => s.id === id)!;

// Screens of each mechanic, one folder each, in the order of its points.
const folder = (dir: string, file: string, count: number) =>
  Array.from({ length: count }, (_, i) => `/nestor/${dir}/${file}_${i + 1}.png`);

const MECHANIC_MEDIA: MechanicMedia[] = [
  { screens: folder("onboarding", "Onboarding", 9) },
  { screens: folder("reponses_fiables", "reponse_fiable", 3) },
  { screens: folder("session_personnalisee", "session_personnalisee", 3) },
  { screens: folder("chronometre_parametrable", "chronometre_parametrable", 4) },
  { screens: folder("kit_main_libre", "kit_main_libres", 2) },
  { screens: folder("outils_accessibles", "outil_accessible", 12) },
];

// Wide images between the pairs of mechanics.
const MECHANIC_FOCUSES: MechanicFocus[] = [
  {
    image: "/img/mecanique_conception_nestor_1.png",
    alt: "Écrans Nestor en situation",
  },
  {
    image: "/img/mecanique_conception_nestor_2.png",
    alt: "Écrans Nestor en situation",
  },
];

export default function NestorProject() {
  return (
    <PageContent className="pb-[320px]">
      <ProjectHero
        slug="nestor"
        specs="Projet · Mobile · 2026"
        title="Nestor — l'assistant juridique voix-first des conducteurs routiers."
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <p className="reveal font-sans font-medium text-[16px] leading-[1.6] tracking-[-0.3px] text-neutrallight-700 dark:text-neutraldark-600">
          {"Une réponse juridique fiable en quelques secondes, depuis un quai ou une cabine, sans lire un texte ni appeler l'exploitation."}
        </p>
      </div>

      <Chapters>
        <TextChapter section={section("mission")} />
        <NeedsChapter section={section("besoin")} />
        <ConceptionChapter
          section={section("conception")}
          images={[
            {
              src: "/img/structure_conception_nestor.png",
              width: 2443,
              height: 1102,
              alt: "Démarche de conception : Figma, revue, intégration, GitHub",
            },
            {
              src: "/img/conception_img_nestor.png",
              width: 2465,
              height: 1588,
              alt: "Écrans Nestor, de la maquette à l'intégration",
              fade: true,
            },
          ]}
        />
        <MechanicsChapter
          section={section("mecaniques")}
          media={MECHANIC_MEDIA}
          focuses={MECHANIC_FOCUSES}
          background="/img/bg_app_nestor.jpg"
        />
        <ScreensChapter screens={SCREENS} name="Nestor" />
      </Chapters>
    </PageContent>
  );
}
