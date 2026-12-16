import { NextRequest } from "next/server";
import { speechSegments } from "@/lib/speech";

// Text-to-speech proxy for the project read-aloud. The Gradium key stays on
// the server; the browser only asks for a segment of a project's content by
// slug and index, so this can't be used to voice arbitrary text.

const GRADIUM_URL = "https://api.gradium.ai/api/speech/tts";
// Arnaud — French catalog voice, low and firm. Override with GRADIUM_VOICE_ID.
const DEFAULT_VOICE = "aXMVwiUhITMrwPzd";

const FORMATS = {
  opus: "audio/ogg",
  wav: "audio/wav",
} as const;
type Format = keyof typeof FORMATS;

// Generated audio, kept in memory: the content rarely changes, and each
// generation costs time and quota. Keyed by the text itself, so editing the
// content naturally invalidates it.
const MAX_CACHED = 400;
const cache = new Map<string, ArrayBuffer>();

// Gradium's plan caps simultaneous generations (2 on the free plan): extra
// requests wait their turn instead of being refused, and a segment already
// being generated is shared rather than requested twice.
const MAX_CONCURRENT = Number(process.env.GRADIUM_MAX_CONCURRENT) || 2;
let running = 0;
const queue: (() => void)[] = [];
const inflight = new Map<string, Promise<ArrayBuffer>>();

async function withSlot<T>(task: () => Promise<T>): Promise<T> {
  if (running >= MAX_CONCURRENT) {
    await new Promise<void>((resolve) => queue.push(resolve));
  }
  running++;
  try {
    return await task();
  } finally {
    running--;
    queue.shift()?.();
  }
}

function remember(key: string, audio: ArrayBuffer) {
  if (cache.size >= MAX_CACHED) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, audio);
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const slug = params.get("slug") ?? "";
  const index = Number(params.get("i"));
  const format: Format = params.get("format") === "wav" ? "wav" : "opus";

  const segment = Number.isInteger(index)
    ? speechSegments(slug)[index]
    : undefined;
  if (!segment) {
    return Response.json({ error: "Segment inconnu." }, { status: 404 });
  }

  const apiKey = process.env.GRADIUM_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "GRADIUM_API_KEY manquante côté serveur." },
      { status: 500 },
    );
  }
  const voice = process.env.GRADIUM_VOICE_ID || DEFAULT_VOICE;

  const headers = {
    "Content-Type": FORMATS[format],
    "Cache-Control": "public, max-age=86400",
  };

  const key = `${voice}:${format}:${segment.text}`;
  const cached = cache.get(key);
  if (cached) return new Response(cached, { headers });

  let pending = inflight.get(key);
  if (!pending) {
    pending = withSlot(() => synthesize(segment.text, voice, format, apiKey));
    inflight.set(key, pending);
    pending
      .then((audio) => remember(key, audio))
      .catch(() => {})
      .finally(() => inflight.delete(key));
  }

  let audio: ArrayBuffer;
  try {
    audio = await pending;
  } catch {
    return Response.json(
      { error: "La synthèse vocale a échoué." },
      { status: 502 },
    );
  }
  return new Response(audio, { headers });
}

async function synthesize(
  text: string,
  voice: string,
  format: Format,
  apiKey: string,
): Promise<ArrayBuffer> {
  const upstream = await fetch(GRADIUM_URL, {
    method: "POST",
    headers: { "x-api-key": apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      voice_id: voice,
      output_format: format,
      only_audio: true,
      // French reading of numbers, abbreviations and symbols.
      json_config: JSON.stringify({ rewrite_rules: "fr" }),
    }),
  });
  if (!upstream.ok) {
    const detail = await upstream.text().catch(() => "");
    console.error(`Gradium TTS ${upstream.status}: ${detail}`);
    throw new Error(`Gradium ${upstream.status}`);
  }
  return upstream.arrayBuffer();
}
