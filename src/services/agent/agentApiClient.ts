export interface ApiCallResult<T> {
  ok: boolean;
  data: T | null;
  error?: string;
  rateLimited?: boolean;
}

const REQUEST_TIMEOUT_MS = 22_000;
const RETRY_DELAY_MS = 650;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export async function checkAiBackendHealth(): Promise<{
  reachable: boolean;
  aiAvailable: boolean;
}> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5_000);
  try {
    const res = await fetch('/api/gemini', { method: 'GET', signal: controller.signal });
    if (!res.ok) return { reachable: false, aiAvailable: false };
    const json = (await res.json()) as { aiAvailable?: boolean };
    return { reachable: true, aiAvailable: Boolean(json.aiAvailable) };
  } catch {
    return { reachable: false, aiAvailable: false };
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function postAgentAction<T>(
  payload: Record<string, unknown>,
  retries = 1
): Promise<ApiCallResult<T>> {
  let lastError = 'NETWORK_ERROR';

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (res.status === 429) {
        return { ok: false, data: null, error: 'RATE_LIMIT_EXCEEDED', rateLimited: true };
      }

      if (res.status === 503) {
        return { ok: false, data: null, error: 'GEMINI_API_KEY_NOT_CONFIGURED' };
      }

      if (res.status === 502 || res.status === 504) {
        lastError = `HTTP_${res.status}`;
        if (attempt < retries) {
          await sleep(RETRY_DELAY_MS * (attempt + 1));
          continue;
        }
        return { ok: false, data: null, error: lastError };
      }

      if (!res.ok) {
        return { ok: false, data: null, error: `HTTP_${res.status}` };
      }

      const json = (await res.json()) as { ok?: boolean; data?: T; error?: string };
      if (!json.ok || !json.data) {
        return { ok: false, data: null, error: json.error ?? 'EMPTY_AI_RESPONSE' };
      }

      return { ok: true, data: json.data };
    } catch (err) {
      lastError =
        err instanceof Error && err.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR';
      if (attempt < retries) {
        await sleep(RETRY_DELAY_MS * (attempt + 1));
        continue;
      }
    } finally {
      window.clearTimeout(timer);
    }
  }

  return { ok: false, data: null, error: lastError };
}
