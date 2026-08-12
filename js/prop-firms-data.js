/**
 * MyForexKit — Prop Firm data layer
 *
 * Single source of truth for prop-firm information. UI components read from
 * this file only — no prop-firm facts are ever hardcoded in HTML/JS views.
 *
 * NEVER INVENT DATA. Every field below is either verified information or an
 * explicit `null` ("data pending"). UI code must render a "Data pending"
 * state for any null field instead of guessing or fabricating a value.
 * This mirrors the FX-rate rule in calculations.js: don't guess, say so.
 *
 * @typedef {Object} PropFirm
 * @property {string} id                     Stable internal id
 * @property {string} slug                   URL slug, e.g. "ftmo"
 * @property {string} name                   Display name (never translated)
 * @property {string|null} logo              Path/URL to logo asset
 * @property {string|null} officialWebsite   Firm's own website
 * @property {string|null} affiliateLink     Outbound link used by "Visit" CTAs (never shown raw in the UI)
 * @property {string|null} description       Short description for cards/hero
 * @property {number|null} rating            MyForexKit score, 0–5
 * @property {number[]|null} accountSizes    Challenge account sizes in USD, e.g. [10000, 25000]
 * @property {string[]|null} challengeModels e.g. ["1-step", "2-step", "instant"]
 * @property {number|null} challengePrice    Starting challenge price in USD
 * @property {string|null} profitTarget      e.g. "Phase 1: 10% / Phase 2: 5%"
 * @property {string|null} dailyDrawdown     e.g. "5%"
 * @property {string|null} maximumDrawdown   e.g. "10%"
 * @property {number|null} profitSplit       Max trader profit split, percent (0–100)
 * @property {string[]|null} platforms       e.g. ["MT4", "MT5", "cTrader"]
 * @property {string|null} payoutFrequency   e.g. "Bi-weekly"
 * @property {boolean|null} newsTrading      Allowed during news events
 * @property {boolean|null} weekendHolding   Allowed to hold positions over the weekend
 * @property {boolean|null} expertAdvisors   Allowed
 * @property {boolean|null} copyTrading      Allowed
 * @property {string|null} countryRestrictions Free text, e.g. "Not available to US residents"
 * @property {string[]|null} pros
 * @property {string[]|null} cons
 * @property {string|null} lastUpdated       ISO date string (YYYY-MM-DD) the data was last verified
 * @property {{question:string, answer:string}[]|null} faq  Firm-specific FAQ entries (additive field, not in the base required set — still never fabricated)
 */

(function (global) {
  "use strict";

  /** @returns {PropFirm} a firm record with every unknown field explicitly "data pending" (null) */
  function pendingFirm(id, slug, name) {
    return {
      id,
      slug,
      name,
      logo: null,
      officialWebsite: null,
      affiliateLink: null,
      description: null,
      rating: null,
      accountSizes: null,
      challengeModels: null,
      challengePrice: null,
      profitTarget: null,
      dailyDrawdown: null,
      maximumDrawdown: null,
      profitSplit: null,
      platforms: null,
      payoutFrequency: null,
      newsTrading: null,
      weekendHolding: null,
      expertAdvisors: null,
      copyTrading: null,
      countryRestrictions: null,
      pros: null,
      cons: null,
      lastUpdated: null,
      faq: null,
    };
  }

  // Architecture is ready for all 10 firms; no verified pricing/rules/ratings
  // have been entered yet for any of them, so every record is "data pending"
  // until real, sourced data is added here.
  const PROP_FIRMS = [
    pendingFirm("ftmo", "ftmo", "FTMO"),
    pendingFirm("the5ers", "the5ers", "The5ers"),
    pendingFirm("fundednext", "fundednext", "FundedNext"),
    pendingFirm("fundingpips", "fundingpips", "FundingPips"),
    pendingFirm("funderpro", "funderpro", "FunderPro"),
    pendingFirm("blueguardian", "blue-guardian", "Blue Guardian"),
    pendingFirm("fxify", "fxify", "FXIFY"),
    pendingFirm("alphacapitalgroup", "alpha-capital-group", "Alpha Capital Group"),
    pendingFirm("goatfundedtrader", "goat-funded-trader", "Goat Funded Trader"),
    pendingFirm("holaprime", "hola-prime", "Hola Prime"),
  ];

  function getFirmBySlug(slug) {
    return PROP_FIRMS.find((f) => f.slug === slug) || null;
  }

  function getFirmById(id) {
    return PROP_FIRMS.find((f) => f.id === id) || null;
  }

  const MFKPropFirmsData = { firms: PROP_FIRMS, getFirmBySlug, getFirmById };

  if (typeof module !== "undefined" && module.exports) module.exports = MFKPropFirmsData;
  else global.MFKPropFirmsData = MFKPropFirmsData;
})(typeof window !== "undefined" ? window : globalThis);
