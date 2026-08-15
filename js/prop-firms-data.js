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
 * @property {number|null} founded           Year the firm was established (additive field)
 * @property {string|null} headquartersLocation e.g. "Prague, Czech Republic" (additive field)
 * @property {number|null} rating            MyForexKit score, 0–5
 * @property {number[]|null} accountSizes    Challenge account sizes in USD, e.g. [10000, 25000]
 * @property {string[]|null} challengeModels e.g. ["1-step", "2-step", "instant"]
 * @property {number|null} challengePrice    Starting challenge price, numeric (used for sort/filter only)
 * @property {string|null} startingPriceDisplay Pre-formatted starting price text for display, e.g. "From €79" (additive field — overrides challengePrice's numeric formatting when set, since the challenge fee currency isn't always USD)
 * @property {string|null} pricingNote       Short qualifier shown near the price, e.g. "Prices vary by account size and challenge model." (additive field)
 * @property {string|null} profitTarget      e.g. "Phase 1: 10% / Phase 2: 5%"
 * @property {string|null} dailyDrawdown     e.g. "5%"
 * @property {string|null} maximumDrawdown   e.g. "10%"
 * @property {number|null} profitSplit       Max trader profit split, percent (0–100)
 * @property {string[]|null} platforms       e.g. ["MT4", "MT5", "cTrader"]
 * @property {string|null} payoutFrequency   e.g. "Bi-weekly", or "See official website." when the exact policy isn't verified
 * @property {boolean|string|null} newsTrading      true/false, or a qualifying string (e.g. "See official rules.") when the real answer isn't a flat yes/no
 * @property {boolean|string|null} weekendHolding   true/false, or a qualifying string (e.g. "Depends on account type.")
 * @property {boolean|string|null} expertAdvisors   true/false, or a qualifying string
 * @property {boolean|string|null} copyTrading      true/false, or a qualifying string
 * @property {string|null} countryRestrictions Free text, e.g. "Not available to US residents"
 * @property {string|null} countryRestrictionsNote Short footnote/caveat shown next to countryRestrictions (additive field)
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
      founded: null,
      headquartersLocation: null,
      rating: null,
      accountSizes: null,
      challengeModels: null,
      challengePrice: null,
      startingPriceDisplay: null,
      pricingNote: null,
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
      countryRestrictionsNote: null,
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
    {
      id: "ftmo",
      slug: "ftmo",
      name: "FTMO",
      logo: null,
      officialWebsite: "https://ftmo.com",
      // Primary/secondary CTAs both use this affiliate link per instruction —
      // the official website is kept only as an internal verification reference.
      affiliateLink: "https://trader.ftmo.com/?affiliates=FypCReubxtmumxBXkioa",
      description: "FTMO is a proprietary trading firm established in 2015 that offers evaluation programs for traders seeking access to simulated funded trading accounts.",
      founded: 2015,
      headquartersLocation: "Prague, Czech Republic",
      rating: null, // MyForexKit doesn't display a rating for any firm yet — never a guessed score.
      accountSizes: [10000, 25000, 50000, 100000, 200000],
      challengeModels: ["FTMO Challenge 1-Step", "FTMO Challenge 2-Step"],
      challengePrice: 79,
      startingPriceDisplay: "€79",
      pricingNote: "Prices vary depending on account size and challenge model.",
      profitTarget: "2-Step: Phase 1 – 10%, Phase 2 – 5% (1-Step target not independently verified — see official FTMO website).",
      dailyDrawdown: "5% (2-Step model)",
      maximumDrawdown: "10%",
      profitSplit: 90,
      platforms: ["MetaTrader 4", "MetaTrader 5", "cTrader", "DXtrade", "Match-Trader"],
      payoutFrequency: "See official FTMO website.",
      newsTrading: "See official FTMO rules.",
      weekendHolding: "Depends on account type.",
      expertAdvisors: "Allowed under FTMO rules.",
      copyTrading: "Allowed only within FTMO Terms and Conditions.",
      countryRestrictions: "Available in more than 140 countries",
      countryRestrictionsNote: "Subject to applicable restrictions. See FTMO's official website.",
      pros: [
        "Established since 2015",
        "Up to $200,000 account size",
        "Up to 90% profit split",
        "Multiple trading platforms",
        "No time limit on current challenge structure",
        "Available in more than 140 countries",
      ],
      cons: [
        "Evaluation fee required",
        "Risk rules must be respected",
        "Terms and Conditions apply",
      ],
      lastUpdated: "2026-08-15",
      faq: [
        { question: "What challenge models does FTMO offer?", answer: "FTMO offers the FTMO Challenge 1-Step and the FTMO Challenge 2-Step." },
        { question: "How much does the FTMO Challenge cost?", answer: "Prices start from €79 and vary by account size and challenge model." },
        { question: "What is FTMO's maximum profit split?", answer: "Traders can earn up to a 90% profit split." },
        { question: "What are FTMO's drawdown limits?", answer: "On the 2-Step model, the maximum daily loss is 5% and the maximum overall loss is 10%." },
        { question: "Are Expert Advisors (EAs) allowed?", answer: "Yes, Expert Advisors are allowed under FTMO's rules." },
        { question: "Is copy trading allowed?", answer: "Copy trading is allowed only within FTMO's Terms and Conditions." },
      ],
    },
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
