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

const shot = (n: number) => `/rapidTrigger/rapidtrigger-${String(n).padStart(2, "0")}.png`;

const section = (id: string) =>
  PROJECT_CONTENT.rapidtrigger.find((s) => s.id === id)!;

// Screens of each mechanic, in the order of its points.
const MECHANIC_MEDIA: MechanicMedia[] = [
  { screens: [3, 4, 2].map(shot) },
  { screens: [8].map(shot) },
  { screens: [5, 7].map(shot) },
  { screens: [6].map(shot) },
  { screens: [9].map(shot) },
  { screens: [10, 12, 11].map(shot) },
];

const SCREENS = Array.from({ length: 12 }, (_, i) => shot(i + 1));

export default function RapidTriggerProject() {
  return (
    <PageContent className="pb-[320px]">
      <ProjectHero
        slug="rapidtrigger"
        specs="Projet · macOS · 2026"
        title="RapidTrigger — tous les raccourcis du Mac, au même endroit."
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <p className="reveal font-sans font-medium text-[16px] leading-[1.6] tracking-[-0.3px] text-neutrallight-700 dark:text-neutraldark-600">
          {"Voir, créer, modifier et auditer chaque raccourci clavier — apps, dossiers, fichiers, URLs, scripts, système — sans fouiller les réglages de chaque application."}
        </p>
      </div>

      <Chapters>
        <TextChapter section={section("mission")} />
        <NeedsChapter section={section("besoin")} />
        <ConceptionChapter section={section("conception")} images={[]} />
        <MechanicsChapter
          section={section("mecaniques")}
          media={MECHANIC_MEDIA}
          background="/img/bg_app_rapidtrigger.jpg"
          format="landscape"
        />
        <ScreensChapter screens={SCREENS} name="RapidTrigger" format="landscape" />
      </Chapters>
    </PageContent>
  );
}
