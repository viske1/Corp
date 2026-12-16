"use client";

import { MultitaskBar } from "./MultitaskBar";
import { PlayerBar } from "./PlayerBar";
import { ProjectsBar } from "./ProjectsBar";

// Bottom navigation, mounted once in the root layout so it persists across
// pages: the MultitaskBar and the project switcher, always available, and
// the read-aloud player above them while a project is being read.
export function BottomBar() {
  return (
    <div className="fixed bottom-[94px] left-1/2 -translate-x-1/2 z-40 flex items-center gap-2">
      <MultitaskBar />
      <ProjectsBar />
      {/* Above the bars, out of the flow: the navigation stays put when the
          player appears. Centred by this wrapper, since the player animates
          its own `translate`. */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2">
        <PlayerBar />
      </div>
    </div>
  );
}
