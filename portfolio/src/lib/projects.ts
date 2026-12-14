export type Project = {
  name: string;
  description: string;
  // Suffix of the assets in /public/img: bg_app_<slug>.jpg, img_icon_<slug>.png
  slug: string;
  href: string;
};

export const PROJECTS: Project[] = [
  {
    name: "Nestor",
    description:
      "L'assistant juridique voix-first des conducteurs routiers. Une réponse juridique fiable en quelques secondes, depuis un quai ou une cabine, sans lire un texte ni appeler l'exploitation.",
    slug: "nestor",
    href: "/projects/nestor",
  },
  {
    name: "biiim Solution",
    description: "Description à venir.",
    slug: "biiim",
    href: "/projects/biiim",
  },
  {
    name: "RapidTrigger",
    description: "Description à venir.",
    slug: "rapidtrigger",
    href: "/projects/rapidtrigger",
  },
];
