import { record } from "./contracts";

const NORMAL_POLL_MS = 15_000;
const MAX_POLL_MS = 300_000;

export function pollDelay(consecutiveFailures: number): number {
  return Math.min(
    NORMAL_POLL_MS * 2 ** Math.min(consecutiveFailures, 5),
    MAX_POLL_MS,
  );
}

/** Electron may serialize HTTP failures as an Error message rather than fields. */
export function authenticationFailure(error: unknown): boolean {
  if (record(error)) {
    const status = error.status ?? error.statusCode;
    if (status === 401 || status === 403) return true;
  }
  const text = error instanceof Error ? error.message : String(error ?? "");
  return /\b(?:401|403)(?=[: \t]|$)|\bno_cookie\b|\bunauthenticated\b|silent sign-in for this gateway failed|OAuth session partition is unavailable/i.test(
    text,
  );
}

/**
 * Hermes 1.0 scopes a plugin's REST to the agent it is being used for. An agent
 * whose home does not have this plugin installed answers 404 `Plugin not found`,
 * which is neither a sign-in failure nor an offline gateway.
 */
export function pluginUnavailable(error: unknown): boolean {
  let text = error instanceof Error ? error.message : String(error ?? "");
  if (record(error)) {
    const status = error.status ?? error.statusCode;
    if (status === 404 && /plugin not found/i.test(text)) return true;
    if (typeof error.detail === "string") text += ` ${error.detail}`;
  }
  return /\b404\b.*plugin not found|plugin not found/i.test(text);
}
