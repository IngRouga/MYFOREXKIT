const assert = require("assert");
const F = require("./prop-firms-filters.js");
let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log("  ok  - " + name); }
  catch (e) { console.error("FAIL - " + name); console.error(e); process.exitCode = 1; }
}

// Synthetic fixtures for testing the filter/sort/search engine only —
// not real firm data, never rendered in the app.
function firm(overrides) {
  return Object.assign({
    id: "x", slug: "x", name: "X", logo: null, officialWebsite: null, affiliateLink: null,
    description: null, rating: null, accountSizes: null, challengeModels: null, challengePrice: null,
    profitTarget: null, dailyDrawdown: null, maximumDrawdown: null, profitSplit: null, platforms: null,
    payoutFrequency: null, newsTrading: null, weekendHolding: null, expertAdvisors: null, copyTrading: null,
    countryRestrictions: null, pros: null, cons: null, lastUpdated: null,
  }, overrides);
}

const firms = [
  firm({ id: "a", slug: "alpha", name: "Alpha Prime", rating: 4.5, challengePrice: 200, profitSplit: 80,
    accountSizes: [10000, 25000], challengeModels: ["2-step"], platforms: ["MT5"], lastUpdated: "2026-02-01" }),
  firm({ id: "b", slug: "bravo", name: "Bravo Funding", rating: 4.8, challengePrice: 100, profitSplit: 90,
    accountSizes: [25000, 50000], challengeModels: ["1-step", "instant"], platforms: ["MT4", "MT5"], lastUpdated: "2026-03-15" }),
  firm({ id: "c", slug: "charlie", name: "Charlie Trade", rating: null, challengePrice: null, profitSplit: null,
    accountSizes: null, challengeModels: null, platforms: null, lastUpdated: null }), // fully "data pending"
];

console.log("Search");
test("finds by name substring, case-insensitive", () => {
  const r = F.searchFirms(firms, "bravo");
  assert.strictEqual(r.length, 1);
  assert.strictEqual(r[0].id, "b");
});
test("finds by platform", () => {
  const r = F.searchFirms(firms, "MT5");
  assert.deepStrictEqual(r.map((f) => f.id).sort(), ["a", "b"]);
});
test("finds by challenge model", () => {
  const r = F.searchFirms(firms, "instant");
  assert.strictEqual(r.length, 1);
  assert.strictEqual(r[0].id, "b");
});
test("empty query returns all firms", () => {
  assert.strictEqual(F.searchFirms(firms, "").length, 3);
});
test("no match returns empty array", () => {
  assert.strictEqual(F.searchFirms(firms, "zzz-nonexistent").length, 0);
});
test("data-pending firm never matches a search term it has no data for", () => {
  const r = F.searchFirms(firms, "MT4");
  assert.ok(!r.some((f) => f.id === "c"));
});

console.log("\nFilters");
test("account size filter narrows results", () => {
  const r = F.filterFirms(firms, { accountSize: 10000 });
  assert.deepStrictEqual(r.map((f) => f.id), ["a"]);
});
test("platform filter narrows results", () => {
  const r = F.filterFirms(firms, { platform: "MT4" });
  assert.deepStrictEqual(r.map((f) => f.id), ["b"]);
});
test("challenge model filter narrows results", () => {
  const r = F.filterFirms(firms, { challengeModel: "2-step" });
  assert.deepStrictEqual(r.map((f) => f.id), ["a"]);
});
test("min profit split filter", () => {
  const r = F.filterFirms(firms, { minProfitSplit: 85 });
  assert.deepStrictEqual(r.map((f) => f.id), ["b"]);
});
test("max price filter", () => {
  const r = F.filterFirms(firms, { maxPrice: 150 });
  assert.deepStrictEqual(r.map((f) => f.id), ["b"]);
});
test("combining filters is an AND", () => {
  const r = F.filterFirms(firms, { platform: "MT5", maxPrice: 150 });
  assert.deepStrictEqual(r.map((f) => f.id), ["b"]);
});
test("no filters returns everything unchanged", () => {
  assert.strictEqual(F.filterFirms(firms, {}).length, 3);
});
test("data-pending firm is excluded by any active filter, not guessed into matching", () => {
  const r = F.filterFirms(firms, { accountSize: 10000 });
  assert.ok(!r.some((f) => f.id === "c"));
});

console.log("\nSorting");
test("recommended preserves original order", () => {
  const r = F.sortFirms(firms, "recommended");
  assert.deepStrictEqual(r.map((f) => f.id), ["a", "b", "c"]);
});
test("rating sorts descending, nulls last", () => {
  const r = F.sortFirms(firms, "rating");
  assert.deepStrictEqual(r.map((f) => f.id), ["b", "a", "c"]);
});
test("price sorts ascending, nulls last", () => {
  const r = F.sortFirms(firms, "price");
  assert.deepStrictEqual(r.map((f) => f.id), ["b", "a", "c"]);
});
test("name sorts alphabetically", () => {
  const r = F.sortFirms(firms, "name");
  assert.deepStrictEqual(r.map((f) => f.id), ["a", "b", "c"]);
});
test("updated sorts most-recent first, nulls last", () => {
  const r = F.sortFirms(firms, "updated");
  assert.deepStrictEqual(r.map((f) => f.id), ["b", "a", "c"]);
});
test("sorting never mutates the input array", () => {
  const before = firms.map((f) => f.id);
  F.sortFirms(firms, "price");
  assert.deepStrictEqual(firms.map((f) => f.id), before);
});
test("unknown sort key falls back to recommended", () => {
  const r = F.sortFirms(firms, "not-a-real-key");
  assert.deepStrictEqual(r.map((f) => f.id), ["a", "b", "c"]);
});

console.log(`\n${passed} tests passed.`);
