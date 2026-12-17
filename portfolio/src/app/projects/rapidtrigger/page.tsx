import {
  PageContent,
  ProjectHero,
  ProjectGallery,
  ProjectSection,
    type Shot,
} from "@/components";
import { PROJECT_CONTENT } from "@/lib/projectContent";

const shot = (n: number, caption: string): Shot => ({
  src: `/rapidTrigger/rapidtrigger-${String(n).padStart(2, "0")}.png`,
  caption,
});

// Screenshots shown under the matching written section.
const SHOTS: Record<string, Shot[]> = {
  mecaniques: [
    shot(8, "Liste des raccourcis et rappel des combinaisons en ⌘"),
    shot(2, "Menu de l'application et panneau des raccourcis disponibles"),
    shot(3, "⌘ au survol : créer un raccourci sur une entrée libre"),
    shot(4, "⌘ au survol : modifier un raccourci existant"),
    shot(5, "Nouveau raccourci : le conseiller montre ce qui est pris"),
    shot(6, "Combinaison libre, illuminée sur le clavier"),
    shot(7, "Confirmation avant d'abandonner la saisie"),
    shot(9, "Raccourcis non assignés, export et import"),
    shot(10, "Sélecteur des jeux de raccourcis"),
    shot(12, "Dupliquer, renommer ou supprimer un jeu"),
    shot(11, "Création d'un nouveau jeu"),
  ],
  demo: [shot(1, "Le bureau macOS de la démo, dans le navigateur")],
};

export default function RapidTriggerProject() {
  return (
    <PageContent className="pb-[320px]">
      <ProjectHero
        slug="rapidtrigger"
        specs="Projet · macOS · 2026"
        title="RapidTrigger — tous les raccourcis du Mac, au même endroit."
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-16">
        <p className="reveal font-sans font-medium text-[16px] leading-[1.6] tracking-[-0.3px] text-neutrallight-700 dark:text-neutraldark-600">
          {"Voir, créer, modifier et auditer chaque raccourci clavier — apps, dossiers, fichiers, URLs, scripts, système — sans fouiller les réglages de chaque application."}
        </p>

        {PROJECT_CONTENT.rapidtrigger.map((section) => (
          <ProjectSection key={section.id} section={section}>
            {SHOTS[section.id] && (
              <ProjectGallery shots={SHOTS[section.id]} name={section.title} />
            )}
          </ProjectSection>
        ))}
      </div>
    </PageContent>
  );
}
