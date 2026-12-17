import Image from "next/image";
import { PageContent, ProjectHero, ProjectSection } from "@/components";
import { PROJECT_CONTENT } from "@/lib/projectContent";

const SCREENS = Array.from({ length: 24 }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  return `/nestor/nestor-${n}.png`;
});


export default function NestorProject() {
  return (
    <PageContent className="pb-[320px]">
      <ProjectHero
        slug="nestor"
        specs="Projet · Mobile · 2026"
        title="Nestor — l'assistant juridique voix-first des conducteurs routiers."
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-16">
        <p className="reveal font-sans font-medium text-[16px] leading-[1.6] tracking-[-0.3px] text-neutrallight-700 dark:text-neutraldark-600">
          {"Une réponse juridique fiable en quelques secondes, depuis un quai ou une cabine, sans lire un texte ni appeler l'exploitation."}
        </p>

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
      </div>
    </PageContent>
  );
}
