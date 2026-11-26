/**
 * MyForexKit — automatic exchange rates for pip-value conversion.
 * Daily reference rates fetched in the visitor's browser from public, key-less providers
 * (Frankfurter / ECB first, open.er-api.com as fallback). Cached for 6 hours in localStorage.
 * These are reference rates, not live broker quotes; the UI lets the trader override them.
 * getRate(from, to) resolves { rate, date, source } = how many `to` units one `from` unit buys.
 */
(function (global) {
  "use strict";
  const TTL = 6 * 3600 * 1000;
  const mem = {};

  function readCache(key) {
    try { const c = JSON.parse(localStorage.getItem(key)); if (c && Date.now() - c.ts < TTL) return c.v; } catch (e) {}
    return null;
  }
  function writeCache(key, v) { try { localStorage.setItem(key, JSON.stringify({ ts: Date.now(), v })); } catch (e) {} }

  function fetchJson(url) {
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), 7000) : null;
    return fetch(url, ctl ? { signal: ctl.signal } : undefined)
      .then((r) => { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .finally(() => timer && clearTimeout(timer));
  }

  const providers = [
    (f, t) => fetchJson("https://api.frankfurter.dev/v1/latest?base=" + f + "&symbols=" + t)
      .then((j) => ({ rate: j.rates[t], date: j.date, source: "BCE" })),
    (f, t) => fetchJson("https://open.er-api.com/v6/latest/" + f)
      .then((j) => ({ rate: j.rates[t], date: (j.time_last_update_utc || "").slice(5, 16), source: "open.er-api.com" })),
  ];

  function getRate(from, to) {
    from = String(from || "").toUpperCase(); to = String(to || "").toUpperCase();
    if (!from || !to) return Promise.reject(new Error("bad currency"));
    if (from === to) return Promise.resolve({ rate: 1, date: "", source: "" });
    const key = "mfk_fx_" + from + to;
    if (mem[key]) return mem[key];
    const hit = readCache(key);
    if (hit) return (mem[key] = Promise.resolve(hit));
    const attempt = (i) => {
      if (i >= providers.length) return Promise.reject(new Error("no provider"));
      return providers[i](from, to)
        .then((r) => { if (!(r.rate > 0) || !isFinite(r.rate)) throw new Error("bad rate"); return r; })
        .catch(() => attempt(i + 1));
    };
    const p = attempt(0).then((r) => { writeCache(key, r); return r; });
    mem[key] = p;
    p.catch(() => { delete mem[key]; });
    return p;
  }
  global.MFKFx = { getRate };
})(window);
