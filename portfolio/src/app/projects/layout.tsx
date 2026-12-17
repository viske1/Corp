import { ReactNode } from "react";
import { TopSettings } from "@/components/TopSettings";

// Shared by every project page, so the settings button stays in place when
// going from one project to another.
export default function ProjectsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <TopSettings />
      {children}
    </>
  );
}
