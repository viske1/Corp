import { ReactNode } from "react";
import { ProjectBackdrop } from "@/components/ProjectBackdrop";
import { TopSettings } from "@/components/TopSettings";

// Shared by every project page, so the settings button stays in place when
// going from one project to another. The background spans the whole page.
export default function ProjectsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <TopSettings />
      <ProjectBackdrop>{children}</ProjectBackdrop>
    </>
  );
}
