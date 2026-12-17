import {
  PageContent,
  ProjectHero,
  ProjectGallery,
  ProjectSection,
    type Shot,
} from "@/components";
import { PROJECT_CONTENT } from "@/lib/projectContent";

const shot = (folder: string, n: number, caption: string, contain = false) => ({
  src: `/biiim_solution/${folder}/${folder}-${String(n).padStart(2, "0")}.png`,
  caption,
  contain,
});

// Screenshots shown under the matching written section.
const SHOTS: Record<string, Shot[]> = {
  dashboard: [
    shot("copilot", 35, "Sélecteur de vues du dashboard"),
    shot("dashboard", 2, "Actions sur une vue : dupliquer, modifier, supprimer"),
    shot("dashboard", 1, "Création d'une nouvelle vue"),
    shot("dashboard", 3, "Mode personnalisation"),
    shot("dashboard", 4, "Choix du type de graphique"),
    shot("dashboard", 5, "Réorganisation des widgets"),
    shot("dashboard", 6, "Masquer un widget"),
    shot("dashboard", 7, "Bibliothèque des widgets disponibles"),
    shot("dashboard", 8, "Réinitialisation du dashboard"),
    shot("dashboard", 9, "Dashboard enregistré"),
  ],
  map: [
    shot("map", 3, "Tournées du jour et cartes conducteurs"),
    shot("map", 1, "Live du jour, sans tournée"),
    shot("map", 2, "Bandeaux repliés"),
    shot("map", 4, "Panneaux latéraux et info-bulle d'un tracé"),
    shot("map", 5, "Panneaux de tournée côte à côte"),
    shot("map", 6, "Actions d'une tournée"),
    shot("map", 7, "Info-bulle d'un marqueur au clic"),
    shot("map", 8, "Étape dépliée : colis et remplissage"),
    shot("map", 9, "Détail des colis d'une étape"),
    shot("map", 10, "Colis marqué pour suppression"),
    shot("map", 11, "Colis modifié"),
    shot("map", 12, "Actions depuis une carte conducteur"),
    shot("map", 13, "Charge du véhicule"),
    shot("map", 14, "Tournée sélectionnée"),
    shot("map", 15, "Filtre par conducteur"),
  ],
  copilotes: [
    shot("copilot", 6, "Catalogue : versions et pipeline de déploiement"),
    shot("copilot", 1, "Filtre par société"),
    shot("copilot", 2, "Créer ou importer un copilote"),
    shot("copilot", 3, "Filtre générique / spécifique"),
    shot("copilot", 4, "Nouvelle version, classique ou bêta"),
    shot("copilot", 5, "Étape de déploiement validée"),
    shot("copilot", 7, "Historique des versions"),
    shot("copilot", 8, "Sociétés d'une version"),
    shot("copilot", 9, "Actions sur une version"),
    shot("copilot", 10, "Promotion en cours", true),
    shot("copilot", 11, "Promotion terminée", true),
    shot("copilot", 12, "Dupliquer un copilote"),
    shot("copilot", 13, "Panneau de version : changelog et configuration"),
    shot("copilot", 14, "Promotion bloquée par une étape précédente"),
    shot("copilot", 15, "Version déployée en production"),
    shot("copilot", 16, "Sociétés de la version"),
    shot("copilot", 17, "Changer la version d'une société"),
    shot("copilot", 18, "Ajouter des sociétés"),
    shot("copilot", 19, "Activation par société"),
    shot("copilot", 20, "Appels du jour"),
    shot("copilot", 21, "Copilote désactivé"),
    shot("copilot", 22, "Ajouter un copilote à une société"),
    shot("copilot", 23, "Activation de plusieurs copilotes"),
    shot("copilot", 24, "Utilisation & santé"),
    shot("copilot", 25, "Choix de la version suivie"),
    shot("copilot", 26, "Temps de réponse par société"),
    shot("copilot", 27, "Nombre d'appels par société"),
    shot("copilot", 28, "Santé d'un appel"),
    shot("copilot", 29, "Tri par dernier appel"),
    shot("copilot", 30, "Détail par société"),
    shot("copilot", 31, "Appels sur 14 jours, toutes sociétés"),
    shot("copilot", 32, "Appels d'une société"),
    shot("copilot", 33, "Société en baisse d'usage"),
    shot("copilot", 34, "Comparaison au survol"),
  ],
};

export default function BiiimProject() {
  return (
    <PageContent className="pb-[320px]">
      <ProjectHero
        slug="biiim"
        specs="Projet · SaaS B2B · 2025 — 2026"
        title="biiim Solution — le TMS des transporteurs routiers, augmenté par l’IA."
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-16">
        <p className="reveal font-sans font-medium text-[16px] leading-[1.6] tracking-[-0.3px] text-neutrallight-700 dark:text-neutraldark-600">
          {"Commandes, tournées, conducteurs, véhicules et facturation dans une seule application, avec des copilotes IA activés métier par métier. Vos équipes décident, l’IA exécute."}
        </p>

        {PROJECT_CONTENT.biiim.map((section) => (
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
