import { PROJECT_CONTENT } from "./projectContent";

// Read-aloud of a project's written content, split into short segments.
// Gradium generates speech at about half real time, so short segments let
// the first one start quickly while the next ones are prepared during
// playback. The same split runs on the server (which only accepts a slug and
// a segment index, never free text) and in the browser (to follow the
// section being read).

export type SpeechSegment = {
  text: string;
  // Index of the content section the segment belongs to.
  section: number;
  // Title of the part being read: the point's, or else the section's.
  label: string;
};

const MAX_SEGMENT = 260;

// Sentences, keeping their final punctuation.
const sentences = (text: string) =>
  text.match(/[^.!?…]+(?:[.!?…]+|$)/g)?.map((s) => s.trim()).filter(Boolean) ??
  [text];

// Groups consecutive sentences up to MAX_SEGMENT characters. A sentence
// longer than that stays whole: cutting it mid-way would break the prosody.
function group(text: string): string[] {
  const out: string[] = [];
  let current = "";
  for (const s of sentences(text)) {
    if (current && current.length + 1 + s.length > MAX_SEGMENT) {
      out.push(current);
      current = s;
    } else {
      current = current ? `${current} ${s}` : s;
    }
  }
  if (current) out.push(current);
  return out;
}

// Titles are read as their own short sentence before what follows.
const asSentence = (title: string) =>
  /[.!?…:]$/.test(title) ? title : `${title}.`;

const cache = new Map<string, SpeechSegment[]>();

export function speechSegments(slug: string): SpeechSegment[] {
  const cached = cache.get(slug);
  if (cached) return cached;

  const segments: SpeechSegment[] = [];
  (PROJECT_CONTENT[slug] ?? []).forEach((section, index) => {
    const push = (text: string, label = section.title) =>
      segments.push({ text, section: index, label });

    // The very first segment is kept to the title and one sentence: it's
    // the one the listener waits for, so it should be quick to generate.
    const opening = segments.length === 0;
    const [lead, ...after] = sentences(section.body ?? "");
    const [first, ...rest] = opening
      ? [lead, ...group(after.join(" "))].filter(Boolean)
      : group(section.body ?? "");
    push(first ? `${asSentence(section.title)} ${first}` : asSentence(section.title));
    rest.forEach((t) => push(t));

    for (const point of section.points ?? []) {
      const [head, ...tail] = group(point.body);
      push(`${asSentence(point.title)} ${head ?? ""}`.trim(), point.title);
      tail.forEach((t) => push(t, point.title));
    }
  });

  cache.set(slug, segments);
  return segments;
}
