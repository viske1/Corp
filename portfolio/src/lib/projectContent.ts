// Written content of each project, shared by its page and by the long-hover
// reading mode of its card on the home page. Keyed by project slug.

export type ContentPoint = { title: string; body: string };

export type ContentSection = {
  // Stable key, used by pages to attach extra content (e.g. a gallery).
  id: string;
  title: string;
  body?: string;
  points?: ContentPoint[];
};

const NESTOR: ContentSection[] = [
  {
    id: "mission",
    title: "La mission",
    body: "25 à 60 ans. Debout sur un quai ou assis en cabine. Souvent avec des gants, parfois de nuit, réseau mobile médiocre. Il consulte l'application 4 secondes, pas 4 minutes. Il ne tape pas un paragraphe — il parle. Le ton de l'assistant est celui d'un ancien du métier qui explique en trois secondes sur un quai, pas d'un juriste qui rédige une note : tutoiement, deux ou trois phrases, chiffre ou règle d'abord, article ensuite, jamais de morale, et quand il ne sait pas il le dit sans détour.",
  },
  {
    id: "besoin",
    title: "Le besoin",
    points: [
      {
        title: "Une réponse fiable",
        body: "En tant que conducteur routier, je veux obtenir une réponse juridique fiable en quelques secondes depuis mon quai ou ma cabine.",
      },
      {
        title: "Trancher sur place",
        body: "Afin de trancher une situation immédiate sans devoir lire un texte ni appeler l'exploitation.",
      },
      {
        title: "À la voix ou au clavier",
        body: "Nestor répond, à la voix ou au clavier, aux questions sur les contrats types de transport et le corpus juridique qui encadre le métier.",
      },
      {
        title: "Pensé pour le terrain",
        body: "Gants, lumière directe, nuit, usage à une main, réseau dégradé — d'où un soin particulier porté aux états d'erreur et de latence longue, qui ne sont pas des cas limites mais le quotidien.",
      },
    ],
  },
  {
    id: "conception",
    title: "Conception",
    body: "La marque est un N blanc en Archivo 600 sur fond sombre, sans avatar ni personnage dessiné — le personnage étant porté par le ton des réponses. Le parti pris initial : palette sombre par défaut (fond 0E0F10, texte F2F1EE), accent ocre réservé au bouton micro et à l'anneau de source. La version actuelle a dérivé vers une interface claire et un accent vert d'eau, qui cohabitent mal avec l'icône de l'application. Trancher entre les deux directions fait partie de la mission, l'interface claire se défendant mieux en plein jour sur un quai.",
  },
  {
    id: "mecaniques",
    title: "Mécaniques & résultats",
    // One per folder of screens (public/nestor/<folder>), in the page's
    // order. Placeholder text where the mechanic is still to be written.
    points: [
      {
        title: "L'accueil contextuel",
        body: "Trois cartes de situation — je charge, je roule, je décharge — remplacent le champ vide et dépliant chacune une quinzaine de formulations maîtrisées. C'est la mécanique qui détermine le taux d'usage et tient lieu d'onboarding. Elle cohabite avec un sélecteur de contrat type dont la persistance est un vrai risque métier : rester sur le mauvais référentiel renvoie des articles qui ne s'appliquent pas à la remorque.",
      },
      {
        title: "Des réponses fiables",
        body: "La donnée ou la règle en tête, en gros. L'article ensuite sous forme de puce qui ouvre le texte source. Deux niveaux de source restent distinguables — réglementaire et interne au transporteur — avec un signalement lisible quand un document interne est périmé. La bulle porte aussi les actions d'enchaînement, dont l'appel à l'exploitation.",
      },
      {
        title: "Une session personnalisée",
        body: "Texte à venir : la session s'adapte au conducteur, à son contrat type et à ses habitudes.",
      },
      {
        title: "Le chrono paramétrable",
        body: "Démarre dans le fil de conversation et se poursuit en Live Activity, pour que le conducteur suive son temps d'attente sans garder l'application ouverte.",
      },
      {
        title: "Le kit mains libres",
        body: "Fournit la formulation à adresser au donneur d'ordre, dans une situation où le conducteur est observé et doit parler vite et juste.",
      },
      {
        title: "Des outils accessibles",
        body: "Permet de soumettre une lettre de voiture, une étiquette ou un relevé de température en lieu et place d'une question tapée.",
      },
    ],
  },
];

const BIIIM: ContentSection[] = [
  {
    id: "mission",
    title: "La mission",
    body: "biiim Solution est le logiciel de gestion de transport édité par Djtal System, éditeur français spécialisé dans l'IA appliquée au transport routier. L'application couvre toute la chaîne d'exploitation : de la commande client — saisie, importée d'un fichier ou captée par un copilote — à la tournée optimisée, suivie en temps réel, jusqu'à la facture. Autour, une plateforme de copilotes IA prend en charge les tâches chronophages : lire les demandes, structurer les commandes sans ressaisie, construire et adapter les tournées, détecter les imprévus.\n\nJ'ai principalement conçu et développé trois parties de l'application — le dashboard, la map et la gestion des copilotes IA — et contribué au calendrier du jour et au planning hebdomadaire. Le front est en Vue 3 et Tailwind, avec Chart.js pour les graphiques et Google Maps pour la carte.",
  },
  {
    id: "besoin",
    title: "Le besoin",
    points: [
      {
        title: "Préparer la journée",
        body: "L'exploitant et le dispatcher d'une entreprise de transport arrivent le matin et détectent les anomalies avant de lancer la journée — adresses à corriger, étapes non planifiées.",
      },
      {
        title: "Arbitrer les imprévus",
        body: "Puis ils arbitrent en continu les imprévus : une panne, un retard, un client urgent.",
      },
      {
        title: "De la densité, sans perdre le fil",
        body: "Ils ont besoin de densité d'information sans perdre le fil, et d'agir là où ils regardent plutôt que dans un formulaire.",
      },
      {
        title: "Piloter les copilotes",
        body: "Côté Djtal System, l'équipe produit suit de son côté le déploiement et la santé des copilotes chez chaque transporteur.",
      },
    ],
  },
  {
    id: "conception",
    title: "Conception",
    body: "Page d'accueil de l'application, le tableau de bord condense l'activité du jour : commandes importées, tournées actives, étapes hors tournée, adresses à corriger, statut des commandes, conducteurs disponibles, maintenances à venir. Je l'ai refondu en une grille de widgets que chaque exploitant compose selon son métier.\n\nLa vue d'exploitation temps réel. Sur une carte sombre, toutes les tournées du jour : itinéraires, étapes réalisées et à venir, position des conducteurs et étapes encore non affectées. C'est l'écran que le dispatcher garde ouvert toute la journée.\n\nDjtal System déploie chez chaque transporteur des copilotes IA — import de grilles tarifaires, cotation, enrichissement de documents, copilote d'exploitation… J'ai conçu dans le back-office l'écran qui permet de les piloter : versions, déploiements, sociétés clientes et santé en production.",
  },
  {
    id: "mecaniques",
    title: "Mécaniques & résultats",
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
  },
  {
    id: "contributions",
    title: "Contributions",
    points: [
      {
        title: "LIVE — Calendrier du jour",
        body: "Une timeline horizontale où chaque ligne est un conducteur et chaque étape un bloc qu'on replanifie au glisser-déposer. Les blocs traduisent l'état de l'étape — à l'heure, en retard, terminée, urgente, suspendue — par la couleur de leurs icônes, de leurs traits et de leur bordure. Au survol, transfert vers un autre conducteur ou suppression ; au clic, une modale latérale avec le créneau, la durée et l'avance ou le retard.",
      },
      {
        title: "Planning hebdomadaire",
        body: "La semaine de tous les conducteurs d'un coup d'œil : heures effectuées, supplémentaires et manquantes par rapport au contrat, taux d'utilisation de chacun, et activités posées jour par jour. Au survol d'une cellule, un bouton ouvre la liste des activités à affecter au créneau.",
      },
    ],
  },
];

const RAPIDTRIGGER: ContentSection[] = [
  {
    id: "mission",
    title: "La mission",
    body: "Les utilisateurs intensifs du Mac — développeurs, designers, monteurs — qui vivent au clavier et accumulent des dizaines de raccourcis d'une application à l'autre. Ils veulent lancer une app, ouvrir un dossier ou exécuter un script sans toucher la souris, et garder la maîtrise de ce qu'ils ont configuré.",
  },
  {
    id: "besoin",
    title: "Le besoin",
    points: [
      {
        title: "Des raccourcis éparpillés",
        body: "Sur macOS, les raccourcis sont éparpillés entre les Réglages système, chaque application et les outils d'automatisation.",
      },
      {
        title: "Rien de lisible",
        body: "Impossible de savoir d'un coup d'œil ce qui est assigné, ce qui a été changé, ni ce qui entre en conflit.",
      },
      {
        title: "Des raccourcis oubliés",
        body: "On finit par oublier les raccourcis qu'on a soi-même créés, ou par en écraser un sans le savoir.",
      },
      {
        title: "Un centre de contrôle unique",
        body: "RapidTrigger rassemble tout dans un centre de contrôle unique, et rend la création d'un raccourci aussi immédiate que son usage.",
      },
    ],
  },
  {
    id: "conception",
    title: "Conception",
    body: "Une interface qui prolonge macOS plutôt que de s'y superposer : menus à la manière du système, touches dessinées comme celles du clavier Mac, blocs en relief et bordures en dégradé. Le relief des touches vient de trois couches CSS plutôt que d'une transformation 3D, ce qui garde le rendu net. Thème clair ou sombre, selon le système.\n\nPour tester le concept sans rien installer, la démo met en scène un bureau macOS — barre de menu, dock, menus — en React, Vite et TypeScript, avec la configuration conservée dans le navigateur. Elle a ses limites : la page ne capte les combinaisons que pendant la saisie et n'exécute aucune action, et certaines combinaisons comme ⌘ Espace ou ⌘ Tab sont interceptées par macOS avant le navigateur. L'exécution réelle relève de l'application native.",
  },
  {
    id: "mecaniques",
    title: "Mécaniques & résultats",
    points: [
      {
        title: "Créer depuis le menu, avec ⌘",
        body: "Survoler une entrée de menu en maintenant ⌘ fait céder sa combinaison à un déclencheur « Modifier » — ou « Créer » quand l'entrée n'en a pas encore. Les deux se croisent au même emplacement en fade et scale inversés. On assigne un raccourci là où on le découvre, sans quitter ce qu'on était en train de faire.",
      },
      {
        title: "Le rappel des combinaisons",
        body: "Maintenir un ou plusieurs modificateurs ouvre, après un court délai, un panneau qui liste les raccourcis commençant par ces touches, avec la partie restant à presser mise en avant. Ajouter une touche relance l'attente plutôt que de déclencher aussitôt, et le panneau garde son contenu pendant sa sortie pour ne jamais clignoter à vide.",
      },
      {
        title: "Une capture et un conseiller",
        body: "La combinaison se saisit au clavier, telle qu'on l'appuie. Tant que rien n'est tapé, le conseiller montre ce qui est déjà pris ; dès la première touche, il ne garde que les combinaisons qui commencent pareil — celles avec lesquelles on risque d'entrer en conflit — et propose les plus courantes restées libres.",
      },
      {
        title: "Le clavier comme carte",
        body: "Sous la liste, un clavier Mac en pseudo-3D s'illumine selon l'usage : une touche brille d'autant plus qu'elle sert souvent, et passe en pleine lumière quand elle appartient à la combinaison survolée ou en cours de saisie. À l'entrée dans l'éditeur, les touches tombent en vague, chacune avec un retard et une hauteur de chute propres.",
      },
      {
        title: "Des conflits et des modifications visibles",
        body: "Les combinaisons dupliquées sont signalées dans la liste et en bandeau. Chaque raccourci modifié garde sa valeur d'origine, restaurable en un clic, et peut être suspendu sans être supprimé. Un journal horodaté trace chaque création, modification, suppression ou import.",
      },
      {
        title: "Des jeux de raccourcis",
        body: "Plusieurs jeux nommés cohabitent — travail, montage, présentation — et se dupliquent ou se partagent en JSON. À l'import, on choisit d'ajouter un jeu ou de remplacer le sien.",
      },
    ],
  },
];

export const PROJECT_CONTENT: Record<string, ContentSection[]> = {
  nestor: NESTOR,
  biiim: BIIIM,
  rapidtrigger: RAPIDTRIGGER,
};
