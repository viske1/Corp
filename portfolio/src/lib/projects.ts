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
    glassBgIcon: "/img/img_icon_biiim_solution_glass_bg.png",
  },
  {
    name: "biiim Solution",
    description: "Description à venir.",
    slug: "biiim",
    href: "/projects/biiim",
    tagline: "Accroche à venir.",
    glassIcon: "/img/img_icon_biiim_solution_glass.png",
    glassBgIcon: "/img/img_icon_nestor_glass_bg.png",
  },
  {
    name: "RapidTrigger",
    description: "Description à venir.",
    slug: "rapidtrigger",
    href: "/projects/rapidtrigger",
    tagline: "Accroche à venir.",
    glassIcon: "/img/img_icon_rapidTrigger_glass.png",
    glassBgIcon: "/img/img_icon_rapidTrigger_glass_bg.png",
  },
];
