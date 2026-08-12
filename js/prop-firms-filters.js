/**
 * MyForexKit — Prop Firm search / filter / sort
 * Pure functions only, no DOM access, so they're unit-testable with plain
 * Node (`node js/prop-firms-filters.test.js`). Operates on PropFirm records
 * from prop-firms-data.js (see its JSDoc for the schema).
 *
 * A firm with a null value for the field being filtered/sorted on is treated
 * as "can't confirm it matches" rather than guessed one way or the other:
 * it's excluded from an active filter, and sorted to the end of rating/
 * price/updated sorts. This keeps "data pending" firms from ever looking
 * like they satisfy a condition they haven't verified.
 */
(function (global) {
  "use strict";

  function norm(s) {
    return typeof s === "string" ? s.trim().toLowerCase() : "";
  }

  /** @param {import('./prop-firms-data.js').PropFirm[]} firms */
  function searchFirms(firms, query) {
    const q = norm(query);
    if (!q) return firms.slice();
    return firms.filter((f) => {
      if (norm(f.name).includes(q)) return true;
      if (Array.isArray(f.platforms) && f.platforms.some((p) => norm(p).includes(q))) return true;
      if (Array.isArray(f.challengeModels) && f.challengeModels.some((c) => norm(c).includes(q))) return true;
      return false;
    });
  }

  /**
   * @param {import('./prop-firms-data.js').PropFirm[]} firms
   * @param {{accountSize?: number|null, platform?: string|null, challengeModel?: string|null,
   *          minProfitSplit?: number|null, maxPrice?: number|null}} filters
   */
  function filterFirms(firms, filters) {
    filters = filters || {};
    return firms.filter((f) => {
      if (filters.accountSize != null) {
        if (!Array.isArray(f.accountSizes) || !f.accountSizes.includes(filters.accountSize)) return false;
      }
      if (filters.platform) {
        if (!Array.isArray(f.platforms) || !f.platforms.some((p) => norm(p) === norm(filters.platform))) return false;
      }
      if (filters.challengeModel) {
        if (!Array.isArray(f.challengeModels) || !f.challengeModels.some((c) => norm(c) === norm(filters.challengeModel))) return false;
      }
      if (filters.minProfitSplit != null) {
        if (typeof f.profitSplit !== "number" || f.profitSplit < filters.minProfitSplit) return false;
      }
      if (filters.maxPrice != null) {
        if (typeof f.challengePrice !== "number" || f.challengePrice > filters.maxPrice) return false;
      }
      return true;
    });
  }

  function compareNullsLast(a, b, pick, dir) {
    const av = pick(a);
    const bv = pick(b);
    const aMissing = av === null || av === undefined;
    const bMissing = bv === null || bv === undefined;
    if (aMissing && bMissing) return 0;
    if (aMissing) return 1;
    if (bMissing) return -1;
    if (av < bv) return dir === "asc" ? -1 : 1;
    if (av > bv) return dir === "asc" ? 1 : -1;
    return 0;
  }

  const SORTERS = {
    recommended: (firms) => firms.slice(),
    rating: (firms) => firms.slice().sort((a, b) => compareNullsLast(a, b, (f) => f.rating, "desc")),
    price: (firms) => firms.slice().sort((a, b) => compareNullsLast(a, b, (f) => f.challengePrice, "asc")),
    name: (firms) => firms.slice().sort((a, b) => a.name.localeCompare(b.name)),
    updated: (firms) => firms.slice().sort((a, b) => compareNullsLast(a, b, (f) => f.lastUpdated, "desc")),
  };

  /** @param {string} sortKey one of "recommended" | "rating" | "price" | "name" | "updated" */
  function sortFirms(firms, sortKey) {
    const sorter = SORTERS[sortKey] || SORTERS.recommended;
    return sorter(firms);
  }

  const MFKPropFirmsFilters = { searchFirms, filterFirms, sortFirms };

  if (typeof module !== "undefined" && module.exports) module.exports = MFKPropFirmsFilters;
  else global.MFKPropFirmsFilters = MFKPropFirmsFilters;
})(typeof window !== "undefined" ? window : globalThis);
