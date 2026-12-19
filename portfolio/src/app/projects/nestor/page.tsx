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
import { PROJECT_CONTENT } from "@/lib/projectContent";

const SCREENS = Array.from({ length: 24 }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  return `/nestor/nestor-${n}.png`;
});

const section = (id: string) =>
  PROJECT_CONTENT.nestor.find((s) => s.id === id)!;

// Placeholder screens for each mechanic, until the real ones are chosen:
// one main screen and three smaller ones.
const MECHANIC_MEDIA: MechanicMedia[] = [0, 4, 8, 12, 16].map((at) => ({
  screen: SCREENS[at],
  thumbs: SCREENS.slice(at + 1, at + 4),
}));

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
          focus={{ index: 2, image: "/img/mecanique_conception_nestor_1.png" }}
        />
        <ScreensChapter screens={SCREENS} name="Nestor" />
      </Chapters>
    </PageContent>
  );
}
