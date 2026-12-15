import { PageContent, TransitionLink } from "@/components";

const MECANIQUES = [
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
];

const text =
  "font-sans font-medium text-[14px] leading-[1.7] tracking-[-0.3px] text-neutrallight-700 dark:text-neutraldark-600";
const h2 =
  "text-[22px] font-medium tracking-[-0.6px] text-neutrallight-900 dark:text-neutraldark-900";

export default function RapidTriggerProject() {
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
          Projet · macOS · 2026
        </p>
        <h1 className="reveal text-[44px] sm:text-[56px] leading-[1.05] font-semibold tracking-[-1.5px] text-neutrallight-900 dark:text-neutraldark-900">
          RapidTrigger — tous les raccourcis du Mac, au même endroit.
        </h1>
        <p className="reveal font-sans font-medium text-[16px] leading-[1.6] tracking-[-0.3px] text-neutrallight-700 dark:text-neutraldark-600">
          Voir, créer, modifier et auditer chaque raccourci clavier — apps,
          dossiers, fichiers, URLs, scripts, système — sans fouiller les
          réglages de chaque application.
        </p>
      </header>

      <section className="reveal flex flex-col gap-4">
        <h2 className={h2}>Le besoin</h2>
        <p className={text}>
          Sur macOS, les raccourcis sont éparpillés entre les Réglages système,
          chaque application et les outils d’automatisation. Impossible de
          savoir d’un coup d’œil ce qui est assigné, ce qui a été changé, ni ce
          qui entre en conflit. On finit par oublier les raccourcis qu’on a
          soi-même créés, ou par en écraser un sans le savoir. RapidTrigger
          rassemble tout dans un centre de contrôle unique, et rend la création
          d’un raccourci aussi immédiate que son usage.
        </p>
      </section>

      <section className="reveal flex flex-col gap-4">
        <h2 className={h2}>L’utilisateur cible</h2>
        <p className={text}>
          Les utilisateurs intensifs du Mac — développeurs, designers,
          monteurs — qui vivent au clavier et accumulent des dizaines de
          raccourcis d’une application à l’autre. Ils veulent lancer une app,
          ouvrir un dossier ou exécuter un script sans toucher la souris, et
          garder la maîtrise de ce qu’ils ont configuré.
        </p>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className={`reveal ${h2}`}>Les mécaniques clés</h2>
        <div className="flex flex-col gap-6">
          {MECANIQUES.map((m) => (
            <div key={m.title} className="reveal flex flex-col gap-2">
              <h3 className="font-sans font-semibold text-[15px] tracking-[-0.3px] text-neutrallight-900 dark:text-neutraldark-900">
                {m.title}
              </h3>
              <p className={text}>{m.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="reveal flex flex-col gap-4">
        <h2 className={h2}>Une démo dans le navigateur</h2>
        <p className={text}>
          Pour tester le concept sans rien installer, la démo met en scène un
          bureau macOS — barre de menu, dock, menus — en React, Vite et
          TypeScript, avec la configuration conservée dans le navigateur. Elle
          a ses limites : la page ne capte les combinaisons que pendant la
          saisie et n’exécute aucune action, et certaines combinaisons comme
          ⌘ Espace ou ⌘ Tab sont interceptées par macOS avant le navigateur.
          L’exécution réelle relève de l’application native.
        </p>
      </section>

      <section className="reveal flex flex-col gap-4">
        <h2 className={h2}>Identité & direction visuelle</h2>
        <p className={text}>
          Une interface qui prolonge macOS plutôt que de s’y superposer : menus
          à la manière du système, touches dessinées comme celles du clavier
          Mac, blocs en relief et bordures en dégradé. Le relief des touches
          vient de trois couches CSS plutôt que d’une transformation 3D, ce qui
          garde le rendu net. Thème clair ou sombre, selon le système.
        </p>
      </section>
    </PageContent>
  );
}
