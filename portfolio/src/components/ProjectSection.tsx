import { ReactNode } from "react";
import type { ContentSection } from "@/lib/projectContent";

const h2 =
  "text-[22px] font-medium tracking-[-0.6px] text-neutrallight-900 dark:text-neutraldark-900";
const h3 =
  "font-sans font-semibold text-[15px] tracking-[-0.3px] text-neutrallight-900 dark:text-neutraldark-900";
const text =
  "font-sans font-medium text-[14px] leading-[1.7] tracking-[-0.3px] text-neutrallight-700 dark:text-neutraldark-600";

// One written section of a project page: title, optional paragraph, optional
// titled points, then any extra content (a gallery…). Each block reveals on
// its own as it scrolls into view.
export function ProjectSection({
  section,
  children,
}: {
  section: ContentSection;
  children?: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-6">
      <div className="reveal flex flex-col gap-4">
        <h2 className={h2}>{section.title}</h2>
        {section.body && <p className={text}>{section.body}</p>}
      </div>
      {section.points && (
        <div className="flex flex-col gap-6">
          {section.points.map((p) => (
            <div key={p.title} className="reveal flex flex-col gap-2">
              <h3 className={h3}>{p.title}</h3>
              <p className={text}>{p.body}</p>
            </div>
          ))}
        </div>
      )}
      {children}
    </section>
  );
}
