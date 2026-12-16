"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { speechSegments } from "./speech";

// One read-aloud player for the whole site: starting a project stops any
// other. Segments are fetched from /api/tts a couple ahead of the one
// playing, so playback flows while the next ones are generated.

export type SpeechStatus = "idle" | "loading" | "playing" | "paused" | "error";

type State = {
  slug: string | null;
  status: SpeechStatus;
  // Content section of the segment being read (-1 when nothing is).
  section: number;
};

// Gradium's free plan allows two concurrent generations.
const PREFETCH = 2;

let state: State = { slug: null, status: "idle", section: -1 };
const listeners = new Set<() => void>();
const setState = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const IDLE: State = { slug: null, status: "idle", section: -1 };

let audio: HTMLAudioElement | null = null;
let index = 0;
let urls = new Map<number, Promise<string>>();
let aborter: AbortController | null = null;
// Bumped on every stop/start, so late async work from a previous run is
// ignored.
let run = 0;

const format = () =>
  audio?.canPlayType('audio/ogg; codecs="opus"') ? "opus" : "wav";

async function loadSegment(slug: string, i: number, signal?: AbortSignal) {
  const src = `/api/tts?slug=${slug}&i=${i}&format=${format()}`;
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(src, { signal });
    if (res.ok) return URL.createObjectURL(await res.blob());
    // One retry after a short pause, for a transient upstream failure.
    if (attempt >= 1) throw new Error(`TTS ${res.status}`);
    await new Promise((r) => setTimeout(r, 1200));
  }
}

function fetchSegment(slug: string, i: number): Promise<string> {
  let url = urls.get(i);
  if (!url) {
    url = loadSegment(slug, i, aborter?.signal);
    // Avoid unhandled rejections for prefetches that end up unused.
    url.catch(() => {});
    urls.set(i, url);
  }
  return url;
}

async function playSegment(slug: string, i: number) {
  const current = run;
  const segments = speechSegments(slug);
  if (i >= segments.length) {
    stopSpeech();
    return;
  }
  index = i;
  setState({ section: segments[i].section });

  // The current segment first, so it gets a generation slot before the
  // ones prepared ahead.
  const pending = fetchSegment(slug, i);
  for (let k = 1; k <= PREFETCH && i + k < segments.length; k++) {
    fetchSegment(slug, i + k);
  }

  let src: string;
  try {
    if (state.status !== "paused") setState({ status: "loading" });
    src = await pending;
  } catch {
    if (current === run) setState({ status: "error" });
    return;
  }
  if (current !== run || !audio) return;

  audio.src = src;
  // Paused while this segment was loading: stay paused on it.
  if (state.status === "paused") return;
  try {
    await audio.play();
    if (current === run) setState({ status: "playing" });
  } catch {
    if (current === run) setState({ status: "paused" });
  }
}

export function stopSpeech() {
  run++;
  aborter?.abort();
  aborter = null;
  if (audio) {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  }
  urls.forEach((u) => u.then(URL.revokeObjectURL, () => {}));
  urls = new Map();
  setState(IDLE);
}

function startSpeech(slug: string) {
  stopSpeech();
  if (!audio) {
    audio = new Audio();
    audio.preload = "auto";
    audio.addEventListener("ended", () => {
      if (state.slug) playSegment(state.slug, index + 1);
    });
  }
  aborter = new AbortController();
  setState({ slug, status: "loading", section: -1 });
  playSegment(slug, 0);
}

function toggleSpeech(slug: string) {
  if (state.slug !== slug || state.status === "idle" || state.status === "error") {
    startSpeech(slug);
    return;
  }
  if (state.status === "paused") {
    setState({ status: "playing" });
    if (audio?.src) audio.play().catch(() => setState({ status: "paused" }));
    return;
  }
  // Playing or loading: pause (a loading segment stays paused once ready).
  audio?.pause();
  setState({ status: "paused" });
}

// Warms the first segment (server cache, then browser HTTP cache) so that
// pressing play starts almost at once. Called when the reading view opens.
const warmed = new Set<string>();
export function warmSpeech(slug: string) {
  if (warmed.has(slug) || speechSegments(slug).length === 0) return;
  warmed.add(slug);
  const probe = new Audio();
  const fmt = probe.canPlayType('audio/ogg; codecs="opus"') ? "opus" : "wav";
  fetch(`/api/tts?slug=${slug}&i=0&format=${fmt}`).catch(() => {
    warmed.delete(slug);
  });
}

export function useProjectSpeech(slug: string) {
  const current = useSyncExternalStore(subscribe, () => state, () => IDLE);
  const mine = current.slug === slug;

  // Leaving the page (or unmounting the card) ends its reading.
  useEffect(
    () => () => {
      if (state.slug === slug) stopSpeech();
    },
    [slug],
  );

  return {
    status: mine ? current.status : ("idle" as SpeechStatus),
    section: mine ? current.section : -1,
    // Speaking, about to, or paused mid-reading.
    active: mine && current.status !== "idle" && current.status !== "error",
    toggle: useCallback(() => toggleSpeech(slug), [slug]),
    stop: useCallback(() => {
      if (state.slug === slug) stopSpeech();
    }, [slug]),
  };
}
