import { PageContent, ProjectSection, TransitionLink } from "@/components";
import { PROJECT_CONTENT } from "@/lib/projectContent";

export default function RapidTriggerProject() {
  return (
    <PageContent className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-[120px] pb-[320px] flex flex-col gap-16">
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

      {PROJECT_CONTENT.rapidtrigger.map((section) => (
        <ProjectSection key={section.id} section={section} />
      ))}
    </PageContent>
  );
}
