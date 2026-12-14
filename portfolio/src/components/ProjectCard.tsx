import Image from "next/image";
import { TransitionLink } from "./PageTransition";

type ProjectCardProps = {
  name: string;
  description: string;
  // Suffix of the assets in /public/img: bg_app_<slug>.jpg, img_icon_<slug>.png
  slug: string;
  href?: string;
};

// Full-width horizontal project card: title + description on the left, app
// icon on the right. Background = radial gradient + app texture at 25%, with
// an inner shadow and a black fade over the bottom half.
export function ProjectCard({
  name,
  description,
  slug,
  href,
}: ProjectCardProps) {
  const className =
    "group relative isolate flex items-center justify-between gap-8 sm:gap-12 overflow-hidden rounded-[40px] sm:rounded-[52px] p-8 sm:p-12 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.5)]";
  const style = {
    background: "radial-gradient(circle at center, #141414 0%, #000000 100%)",
  };

  const content = (
    <>
      <Image
        src={`/img/bg_app_${slug}.jpg`}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 672px"
        className="-z-10 object-cover opacity-25 transition-transform duration-700 group-hover:scale-105"
      />

      <div className="flex flex-col gap-2 min-w-0">
        <h3 className="text-white text-[32px] leading-[1.1] font-semibold tracking-[-1px]">
          {name}
        </h3>
        <p className="text-white/60 text-[16px] leading-[1.45] font-medium tracking-[-0.3px]">
          {description}
        </p>
      </div>

      <Image
        src={`/img/img_icon_${slug}.png`}
        alt={`Icône ${name}`}
        width={128}
        height={128}
        className="shrink-0 w-20 h-20 sm:w-32 sm:h-32 drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)]"
      />

      {/* Inner shadow, above the texture. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_4px_60px_0_rgba(0,0,0,0.45)]"
      />

      {/* Black fade over the bottom half, on top of the content. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
        style={{
          background:
            "linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%)",
        }}
      />
    </>
  );

  if (!href) {
    return (
      <div className={className} style={style}>
        {content}
      </div>
    );
  }

  return (
    <TransitionLink href={href} className={className} style={style}>
      {content}
    </TransitionLink>
  );
}
