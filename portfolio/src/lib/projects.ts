export type Project = {
  name: string;
  description: string;
  // Suffix of the assets in /public/img: bg_app_<slug>.jpg, img_icon_<slug>.png
  slug: string;
  href: string;
  // Short line shown under the name in the project switcher.
  tagline: string;
  // Switcher icons in /public/img: plain glass at rest, glass on its app
  // background on hover.
  glassIcon: string;
  glassBgIcon: string;
  // Logo at the top of the project page; the glass icon when not set.
  heroIcon?: string;
  // Solid silhouette of heroIcon, cutting its backdrop blur to the logo's
  // shape (the glass PNG is too transparent to mask with).
  heroMask?: string;
  // heroIcon already drawn sheared (Figma skew baked in): shown as is,
  // wider, instead of being sheared in CSS.
  heroSheared?: boolean;
  // Accent colour of the app icon, as "r g b" (for coloured glows).
  color: string;
};

export const PROJECTS: Project[] = [
  {
    name: "Nestor",
    description:
      "L'assistant juridique voix-first des conducteurs routiers. Une réponse juridique fiable en quelques secondes, depuis un quai ou une cabine, sans lire un texte ni appeler l'exploitation.",
    slug: "nestor",
    href: "/projects/nestor",
    tagline: "L'assistant juridique voix-first.",
    glassIcon: "/img/img_icon_nestor_glass.png",
    glassBgIcon: "/img/img_icon_nestor_glass_bg.png",
    heroIcon: "/img/glass_nestor.png",
    heroMask: "/img/glass_nestor_mask.png",
    heroSheared: true,
    color: "132 160 60",
  },
  {
    name: "biiim Solution",
    description:
      "Le TMS des transporteurs routiers, augmenté par l'IA. Commandes, tournées en temps réel et copilotes IA réunis dans une seule application d'exploitation.",
    slug: "biiim",
    href: "/projects/biiim",
    tagline: "Le TMS augmenté par l'IA.",
    glassIcon: "/img/img_icon_biiim_solution_glass.png",
    glassBgIcon: "/img/img_icon_biiim_solution_glass_bg.png",
    heroIcon: "/img/glass_biiim_solution.png",
    heroMask: "/img/glass_biiim_solution_mask.png",
    color: "70 120 190",
  },
  {
    name: "RapidTrigger",
    description:
      "Tous les raccourcis du Mac au même endroit. Voir, créer et auditer chaque combinaison sans fouiller les réglages de chaque application.",
    slug: "rapidtrigger",
    href: "/projects/rapidtrigger",
    tagline: "Les raccourcis du Mac, réunis.",
    glassIcon: "/img/img_icon_rapidTrigger_glass.png",
    glassBgIcon: "/img/img_icon_rapidTrigger_glass_bg.png",
    heroIcon: "/img/glass_rapidTrigger.png",
    heroMask: "/img/glass_rapidTrigger_mask.png",
    color: "130 80 190",
  },
];
