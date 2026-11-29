// fetch with timeout, retry/backoff and a politeness delay between requests.
let last = 0;
export async function polite(url, { retries = 3, delayMs = 1200, timeoutMs = 20000, headers = {}, method = "GET", body } = {}) {
  let lastErr;
  for (let i = 0; i <= retries; i++) {
    const wait = Math.max(0, last + delayMs - Date.now());
    if (wait) await new Promise((r) => setTimeout(r, wait));
    last = Date.now();
    try {
      const res = await fetch(url, {
        method, body,
        headers: { "User-Agent": "DarklightSEOAgent/1.0 (+https://www.darklightchess.com)", ...headers },
        signal: AbortSignal.timeout(timeoutMs),
        redirect: "follow",
      });
      if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
      return res;
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 500 * 2 ** i));
    }
  }
  throw lastErr;
}
