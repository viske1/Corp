import Image from "next/image";
import { PageContent, ProjectSection, TransitionLink } from "@/components";
import { PROJECT_CONTENT } from "@/lib/projectContent";

type Shot = {
  src: string;
  caption: string;
  // Zoomed crops: shown whole on a neutral background instead of cropped.
  contain?: boolean;
};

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

const caption =
  "font-sans font-medium text-[12px] tracking-[-0.1px] text-neutrallight-700 dark:text-neutraldark-600";
const frame =
  "relative overflow-hidden rounded-xl border-[1px] border-neutrallight-300 dark:border-borderdark-900 bg-neutrallight-200 dark:bg-neutraldark-200";

function Gallery({ shots, name }: { shots: Shot[]; name: string }) {
  const [hero, ...rest] = shots;
  return (
    <div className="flex flex-col gap-3">
      <figure className="reveal flex flex-col gap-2">
        <div className={`${frame} aspect-[3456/1916]`}>
          <Image
            src={hero.src}
            alt={`${name} — ${hero.caption}`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 720px"
          />
        </div>
        <figcaption className={caption}>{hero.caption}</figcaption>
      </figure>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {rest.map((s) => (
          <figure key={s.src} className="reveal flex flex-col gap-2">
            <div className={`${frame} aspect-[3456/1916]`}>
              <Image
                src={s.src}
                alt={`${name} — ${s.caption}`}
                fill
                className={s.contain ? "object-contain p-6" : "object-cover"}
                sizes="(max-width: 640px) 100vw, 360px"
              />
            </div>
            <figcaption className={caption}>{s.caption}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export default function BiiimProject() {
  return (
    <PageContent className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-[120px] pb-[200px] flex flex-col gap-16">
      <TransitionLink
        href="/"
        className="reveal font-sans font-medium text-[13px] tracking-[-0.2px] text-neutrallight-700 dark:text-neutraldark-600 hover:text-neutrallight-900 dark:hover:text-neutraldark-900 transition-colors w-fit"
      >
        ← Retour
      </TransitionLink>

      <header className="flex flex-col gap-6">
        <p className="reveal font-sans font-medium text-[13px] tracking-[-0.2px] text-neutrallight-700 dark:text-neutraldark-600 uppercase">
          Projet · SaaS B2B · 2025 — 2026
        </p>
        <h1 className="reveal text-[44px] sm:text-[56px] leading-[1.05] font-semibold tracking-[-1.5px] text-neutrallight-900 dark:text-neutraldark-900">
          biiim Solution — le TMS des transporteurs routiers, augmenté par
          l’IA.
        </h1>
        <p className="reveal font-sans font-medium text-[16px] leading-[1.6] tracking-[-0.3px] text-neutrallight-700 dark:text-neutraldark-600">
          Commandes, tournées, conducteurs, véhicules et facturation dans une
          seule application, avec des copilotes IA activés métier par métier.
          Vos équipes décident, l’IA exécute.
        </p>
      </header>

      {PROJECT_CONTENT.biiim.map((section) => (
        <ProjectSection key={section.id} section={section}>
          {SHOTS[section.id] && (
            <Gallery shots={SHOTS[section.id]} name={section.title} />
          )}
        </ProjectSection>
      ))}
    </PageContent>
  );
}
