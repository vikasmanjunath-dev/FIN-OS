/** `fetch` that gives up after `ms`, so a dead or very slow server ends in the screen's offline message instead of a wait with no end. */
export function timedFetch(ms = 15000, base: typeof fetch = (...a) => fetch(...a)): typeof fetch {
  return async (input, init) => {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), ms);
    const outer = init?.signal;
    if (outer?.aborted) stop.abort();
    outer?.addEventListener?.('abort', () => stop.abort());
    try { return await base(input, { ...init, signal: stop.signal }); } finally { clearTimeout(timer); }
  };
}
