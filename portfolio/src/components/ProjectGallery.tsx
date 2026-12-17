import Image from "next/image";

export type Shot = {
  src: string;
  caption: string;
  // Zoomed crops: shown whole on a neutral background instead of cropped.
  contain?: boolean;
};

const caption =
  "font-sans font-medium text-[12px] tracking-[-0.1px] text-neutrallight-700 dark:text-neutraldark-600";
const frame =
  "relative overflow-hidden rounded-xl border-[1px] border-neutrallight-300 dark:border-borderdark-900 bg-neutrallight-200 dark:bg-neutraldark-200";

// Screenshots of a project section: the first one full width, the rest in a
// two-column grid, each with its caption.
export function ProjectGallery({ shots, name }: { shots: Shot[]; name: string }) {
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

      {rest.length > 0 && (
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
      )}
    </div>
  );
}
