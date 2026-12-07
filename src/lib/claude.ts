import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { env, hasAi } from "./env";

let client: Anthropic | null = null;

export function claude(): Anthropic {
  if (!hasAi) {
    throw new Error("ANTHROPIC_API_KEY is not set, so AI features are disabled.");
  }
  client ??= new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  return client;
}

export const MODEL = env.ANTHROPIC_MODEL;

/** Marks the end of a static prompt prefix so repeat calls reuse the cache. */
export const CACHE = { type: "ephemeral" } as const;
