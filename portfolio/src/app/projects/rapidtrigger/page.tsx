import { PageContent, TransitionLink } from "@/components";

// Contenu provisoire : à remplacer par le vrai contenu du projet.
const SECTIONS = [
  { title: "Le besoin", body: "À compléter." },
  { title: "L'utilisateur cible", body: "À compléter." },
  { title: "Les mécaniques clés", body: "À compléter." },
  { title: "Identité & direction visuelle", body: "À compléter." },
];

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
          Projet · 2026
        </p>
        <h1 className="reveal text-[44px] sm:text-[56px] leading-[1.05] font-semibold tracking-[-1.5px] text-neutrallight-900 dark:text-neutraldark-900">
          RapidTrigger
        </h1>
        <p className="reveal font-sans font-medium text-[16px] leading-[1.6] tracking-[-0.3px] text-neutrallight-700 dark:text-neutraldark-600">
          Description à venir.
        </p>
      </header>

      {SECTIONS.map((s) => (
        <section key={s.title} className="reveal flex flex-col gap-4">
          <h2 className="text-[22px] font-medium tracking-[-0.6px] text-neutrallight-900 dark:text-neutraldark-900">
            {s.title}
          </h2>
          <p className="font-sans font-medium text-[14px] leading-[1.7] tracking-[-0.3px] text-neutrallight-700 dark:text-neutraldark-600">
            {s.body}
          </p>
        </section>
      ))}
    </PageContent>
  );
}
