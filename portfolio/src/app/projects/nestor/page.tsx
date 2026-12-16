import Image from "next/image";
import { PageContent, ProjectSection, TransitionLink } from "@/components";
import { PROJECT_CONTENT } from "@/lib/projectContent";

const SCREENS = Array.from({ length: 24 }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  return `/nestor/nestor-${n}.png`;
});


export default function NestorProject() {
  return (
    <PageContent className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-[120px] pb-[320px] flex flex-col gap-16">
      <TransitionLink
        href="/"
        className="reveal font-sans font-medium text-[13px] tracking-[-0.2px] text-neutrallight-700 dark:text-neutraldark-600 hover:text-neutrallight-900 dark:hover:text-neutraldark-900 transition-colors w-fit"
      >
        ← Retour
      </TransitionLink>

      <header className="flex flex-col gap-6">
        <p
          className="reveal font-sans font-medium text-[13px] tracking-[-0.2px] text-neutrallight-700 dark:text-neutraldark-600 uppercase"
        >
          Projet · Mobile · 2026
        </p>
        <h1
          className="reveal text-[44px] sm:text-[56px] leading-[1.05] font-semibold tracking-[-1.5px] text-neutrallight-900 dark:text-neutraldark-900"
        >
          Nestor — l'assistant juridique voix-first des conducteurs routiers.
        </h1>
        <p
          className="reveal font-sans font-medium text-[16px] leading-[1.6] tracking-[-0.3px] text-neutrallight-700 dark:text-neutraldark-600"
        >
          Une réponse juridique fiable en quelques secondes, depuis un quai ou
          une cabine, sans lire un texte ni appeler l'exploitation.
        </p>
      </header>

      {PROJECT_CONTENT.nestor.map((section) => (
        <ProjectSection key={section.id} section={section} />
      ))}

      <section className="flex flex-col gap-6">
        <h2 className="reveal text-[22px] font-medium tracking-[-0.6px] text-neutrallight-900 dark:text-neutraldark-900">
          Écrans
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {SCREENS.map((src, i) => (
            <div
              key={src}
              className="reveal relative aspect-[9/19.5] rounded-xl overflow-hidden bg-neutrallight-200 dark:bg-neutraldark-200"
            >
              <Image
                src={src}
                alt={`Écran Nestor ${i + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 50vw, 33vw"
              />
            </div>
          ))}
        </div>
      </section>
    </PageContent>
  );
}
