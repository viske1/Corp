import Image from "next/image";
import { PageContent, TransitionLink } from "@/components";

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

type Feature = {
  title: string;
  intro: string;
  points: { title: string; body: string }[];
  shots: Shot[];
};

const FEATURES: Feature[] = [
  {
    title: "Le dashboard personnalisable",
    intro:
      "Page d'accueil de l'application, le tableau de bord condense l'activité du jour : commandes importées, tournées actives, étapes hors tournée, adresses à corriger, statut des commandes, conducteurs disponibles, maintenances à venir. Je l'ai refondu en une grille de widgets que chaque exploitant compose selon son métier.",
    points: [
      {
        title: "Des vues enregistrées",
        body: "Un sélecteur de vues permet de passer d'une configuration à l'autre — vue par défaut, vue exploitation… — de les créer, les dupliquer, les renommer ou les supprimer.",
      },
      {
        title: "Un mode personnalisation",
        body: "Les widgets se déplacent, se redimensionnent à la poignée et se masquent. Un trou dans la grille fait apparaître une carte d'ajout, qui ouvre la bibliothèque de widgets au bon endroit. Les changements ne s'appliquent qu'à la sauvegarde, et une réinitialisation ramène à l'affichage par défaut après confirmation.",
      },
      {
        title: "Des graphiques adaptables",
        body: "Chaque widget chiffré peut changer de représentation : barres empilées, histogramme, barres horizontales, courbe ou aires.",
      },
    ],
    shots: [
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
  },
  {
    title: "La map — LIVE, tournées du jour",
    intro:
      "La vue d'exploitation temps réel. Sur une carte sombre, toutes les tournées du jour : itinéraires, étapes réalisées et à venir, position des conducteurs et étapes encore non affectées. C'est l'écran que le dispatcher garde ouvert toute la journée.",
    points: [
      {
        title: "Quatre zones autour de la carte",
        body: "Un bandeau récapitulatif (tournées, durée, distance, progression globale), un bandeau conducteurs & filtres (tags, conducteurs, péage), une barre de pastilles pour sélectionner une tournée d'un geste, et des panneaux latéraux qui s'ouvrent côte à côte. Chaque bandeau se replie pour rendre la carte à l'exploitant.",
      },
      {
        title: "Des panneaux de tournée",
        body: "Ligne de vie des étapes, distance, durée, bascule avec ou sans péage et son coût. Une étape se déplie pour montrer ses colis, leurs dimensions et la jauge de remplissage du véhicule, avec ses actions : réordonner, éditer l'adresse, transférer, retirer.",
      },
      {
        title: "Une carte qui répond",
        body: "Survoler un tracé affiche le conducteur et sa progression ; un clic ouvre son panneau. Les marqueurs donnent l'étape et l'adresse au survol, puis le créneau et le nombre de colis au clic. La modale des colis permet de corriger les dimensions, avec l'ancienne valeur rappelée et rien d'appliqué avant la sauvegarde.",
      },
    ],
    shots: [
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
  },
  {
    title: "La gestion des copilotes IA",
    intro:
      "Djtal System déploie chez chaque transporteur des copilotes IA — import de grilles tarifaires, cotation, enrichissement de documents, copilote d'exploitation… J'ai conçu dans le back-office l'écran qui permet de les piloter : versions, déploiements, sociétés clientes et santé en production.",
    points: [
      {
        title: "Catalogue & versions",
        body: "Les copilotes sont regroupés par famille, génériques ou spécifiques à un client. Chaque version suit un pipeline Dev → Preprod → Demo → App : une étape se promeut quand la précédente est validée, et l'état de la promotion (en cours, promu) reste visible sur la ligne. Un panneau latéral donne le changelog, les environnements, l'URL du LLM, le token et la configuration JSON.",
      },
      {
        title: "Activation par société",
        body: "Pour chaque transporteur, les copilotes actifs, leur version, leur coût mensuel et une heatmap d'activité sur le mois. On y bascule une société sur une autre version, on en ajoute, on active plusieurs copilotes d'un coup.",
      },
      {
        title: "Utilisation & santé",
        body: "Une barre de santé par copilote, le temps de réponse moyen, le nombre d'appels et leur tendance, détaillés par société au survol. Une modale trace les appels sur quatorze jours, toutes sociétés ou une seule, pour repérer une baisse d'usage.",
      },
    ],
    shots: [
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
  },
];

const CONTRIBUTIONS = [
  {
    title: "LIVE — Calendrier du jour",
    body: "Une timeline horizontale où chaque ligne est un conducteur et chaque étape un bloc qu'on replanifie au glisser-déposer. Les blocs traduisent l'état de l'étape — à l'heure, en retard, terminée, urgente, suspendue — par la couleur de leurs icônes, de leurs traits et de leur bordure. Au survol, transfert vers un autre conducteur ou suppression ; au clic, une modale latérale avec le créneau, la durée et l'avance ou le retard.",
  },
  {
    title: "Planning hebdomadaire",
    body: "La semaine de tous les conducteurs d'un coup d'œil : heures effectuées, supplémentaires et manquantes par rapport au contrat, taux d'utilisation de chacun, et activités posées jour par jour. Au survol d'une cellule, un bouton ouvre la liste des activités à affecter au créneau.",
  },
];

const text =
  "font-sans font-medium text-[14px] leading-[1.7] tracking-[-0.3px] text-neutrallight-700 dark:text-neutraldark-600";
const h2 =
  "text-[22px] font-medium tracking-[-0.6px] text-neutrallight-900 dark:text-neutraldark-900";
const h3 =
  "font-sans font-semibold text-[15px] tracking-[-0.3px] text-neutrallight-900 dark:text-neutraldark-900";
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

      <section className="reveal flex flex-col gap-4">
        <h2 className={h2}>Le contexte</h2>
        <p className={text}>
          biiim Solution est le logiciel de gestion de transport édité par
          Djtal System, éditeur français spécialisé dans l’IA appliquée au
          transport routier. L’application couvre toute la chaîne
          d’exploitation : de la commande client — saisie, importée d’un
          fichier ou captée par un copilote — à la tournée optimisée, suivie
          en temps réel, jusqu’à la facture. Autour, une plateforme de
          copilotes IA prend en charge les tâches chronophages : lire les
          demandes, structurer les commandes sans ressaisie, construire et
          adapter les tournées, détecter les imprévus.
        </p>
      </section>

      <section className="reveal flex flex-col gap-4">
        <h2 className={h2}>L’utilisateur cible</h2>
        <p className={text}>
          L’exploitant et le dispatcher d’une entreprise de transport. Il
          arrive le matin, détecte les anomalies avant de lancer la journée —
          adresses à corriger, étapes non planifiées — puis arbitre en continu
          les imprévus : une panne, un retard, un client urgent. Il a besoin de
          densité d’information sans perdre le fil, et d’agir là où il
          regarde plutôt que dans un formulaire. Côté Djtal System, l’équipe
          produit suit de son côté le déploiement et la santé des copilotes
          chez chaque transporteur.
        </p>
      </section>

      <section className="reveal flex flex-col gap-4">
        <h2 className={h2}>Mon rôle</h2>
        <p className={text}>
          J’ai principalement conçu et développé trois parties de
          l’application — le dashboard, la map et la gestion des copilotes IA
          — et contribué au calendrier du jour et au planning hebdomadaire.
          Le front est en Vue 3 et Tailwind, avec Chart.js pour les graphiques
          et Google Maps pour la carte.
        </p>
      </section>

      {FEATURES.map((f) => (
        <section key={f.title} className="flex flex-col gap-6">
          <div className="reveal flex flex-col gap-4">
            <h2 className={h2}>{f.title}</h2>
            <p className={text}>{f.intro}</p>
          </div>
          <div className="flex flex-col gap-6">
            {f.points.map((p) => (
              <div key={p.title} className="reveal flex flex-col gap-2">
                <h3 className={h3}>{p.title}</h3>
                <p className={text}>{p.body}</p>
              </div>
            ))}
          </div>
          <Gallery shots={f.shots} name={f.title} />
        </section>
      ))}

      <section className="flex flex-col gap-6">
        <h2 className={`reveal ${h2}`}>Contributions</h2>
        <div className="flex flex-col gap-6">
          {CONTRIBUTIONS.map((c) => (
            <div key={c.title} className="reveal flex flex-col gap-2">
              <h3 className={h3}>{c.title}</h3>
              <p className={text}>{c.body}</p>
            </div>
          ))}
        </div>
      </section>
    </PageContent>
  );
}
