/**
 * MyForexKit — Prop Firm directory page (/prop-firms/index.html)
 * Renders cards from js/prop-firms-data.js through the pure helpers in
 * js/prop-firms-filters.js. No firm data is hardcoded here — every fact
 * shown comes from the data layer, and a null field always renders as
 * "Data pending" rather than being guessed or hidden.
 */
(function () {
  "use strict";

  function init(opts) {
    const root = (opts && opts.root) || "./";
    const ALL_FIRMS = window.MFKPropFirmsData.firms;
    const F = window.MFKPropFirmsFilters;
    const MAX_COMPARE = 3;

    const t = (k) => (window.MFKi18n ? window.MFKi18n.t(k) : k);
    const lang = () => (window.MFKi18n ? window.MFKi18n.getLang() : "en");

    const els = {
      search: document.getElementById("pf-search"),
      sort: document.getElementById("pf-sort"),
      filterSize: document.getElementById("filter-size"),
      filterPlatform: document.getElementById("filter-platform"),
      filterChallenge: document.getElementById("filter-challenge"),
      filterProfitSplit: document.getElementById("filter-profitsplit"),
      filterPrice: document.getElementById("filter-price"),
      clear: document.getElementById("pf-clear"),
      totalCount: document.getElementById("pf-total-count"),
      resultCount: document.getElementById("pf-result-count"),
      grid: document.getElementById("pf-grid"),
      empty: document.getElementById("pf-empty"),
      compareTray: document.getElementById("pf-compare-tray"),
      compareChips: document.getElementById("pf-compare-chips"),
      compareBtn: document.getElementById("pf-compare-btn"),
      compareOverlay: document.getElementById("pf-compare-overlay"),
      compareClose: document.getElementById("pf-compare-close"),
      compareTable: document.getElementById("pf-compare-table"),
    };

    const state = {
      query: "",
      sort: "recommended",
      filters: { accountSize: null, platform: null, challengeModel: null, minProfitSplit: null, maxPrice: null },
      compareIds: [],
    };

    function uniqueSorted(values) {
      return Array.from(new Set(values)).sort((a, b) => (typeof a === "number" ? a - b : String(a).localeCompare(String(b))));
    }

    // Filter dropdown options are derived from real firm data only — an
    // option only appears once at least one firm actually has that value.
    function populateDynamicFilterOptions() {
      const sizes = uniqueSorted(ALL_FIRMS.flatMap((f) => f.accountSizes || []));
      const platforms = uniqueSorted(ALL_FIRMS.flatMap((f) => f.platforms || []));
      const challenges = uniqueSorted(ALL_FIRMS.flatMap((f) => f.challengeModels || []));

      sizes.forEach((s) => {
        const opt = document.createElement("option");
        opt.value = String(s);
        opt.textContent = "$" + s.toLocaleString("en-US");
        els.filterSize.appendChild(opt);
      });
      platforms.forEach((p) => {
        const opt = document.createElement("option");
        opt.value = p;
        opt.textContent = p;
        els.filterPlatform.appendChild(opt);
      });
      challenges.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        els.filterChallenge.appendChild(opt);
      });
    }

    function money(n) {
      return n == null ? null : "$" + n.toLocaleString("en-US");
    }

    function pendingSpan() {
      return `<span class="pf-badge-pending">${t("data_pending")}</span>`;
    }

    function initials(name) {
      return name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
    }

    function firmLogo(firm) {
      if (firm.logo) return `<div class="pf-logo"><img src="${firm.logo}" alt="${firm.name} logo"></div>`;
      return `<div class="pf-logo">${initials(firm.name)}</div>`;
    }

    function scoreBadge(firm) {
      if (typeof firm.rating === "number") {
        return `<span class="pf-score">★ ${firm.rating.toFixed(1)}</span>`;
      }
      return `<span class="pf-badge-pending">${t("score_coming_soon")}</span>`;
    }

    function statValue(value) {
      return value == null ? `<span class="v pending">${t("data_pending")}</span>` : `<span class="v">${value}</span>`;
    }

    function buildCard(firm) {
      const checked = state.compareIds.includes(firm.id);
      const disableCheck = !checked && state.compareIds.length >= MAX_COMPARE;
      const accountSizesText = Array.isArray(firm.accountSizes) && firm.accountSizes.length
        ? firm.accountSizes.map(money).join(" · ")
        : null;
      const platformsText = Array.isArray(firm.platforms) && firm.platforms.length ? firm.platforms.join(", ") : null;
      // startingPriceDisplay (pre-formatted, e.g. "From €79") takes priority over the
      // numeric challengePrice — the fee currency isn't always USD, so the numeric
      // field alone can't be trusted to render correctly.
      const priceText = firm.startingPriceDisplay || money(firm.challengePrice);
      const splitText = typeof firm.profitSplit === "number" ? firm.profitSplit + "%" : null;
      const updatedText = firm.lastUpdated || null;
      const visitBtn = firm.affiliateLink
        ? `<a href="${firm.affiliateLink}" class="btn btn-primary" target="_blank" rel="nofollow sponsored noopener" data-i18n="btn_visit_firm">${t("btn_visit_firm")}</a>`
        : `<span class="btn btn-secondary" aria-disabled="true" style="opacity:.5;cursor:not-allowed;">${t("data_pending")}</span>`;

      return `
      <div class="propfirm-card" data-firm-id="${firm.id}">
        <div class="pf-card-top">
          <div class="pf-card-identity">
            ${firmLogo(firm)}
            <div>
              <div class="pf-name">${firm.name}</div>
              <label class="pf-compare-check">
                <input type="checkbox" class="pf-compare-input" data-firm-id="${firm.id}" ${checked ? "checked" : ""} ${disableCheck ? "disabled" : ""} title="${disableCheck ? t("compare_max_msg") : ""}">
                <span data-i18n="btn_compare">${t("btn_compare")}</span>
              </label>
            </div>
          </div>
          ${scoreBadge(firm)}
        </div>

        <div class="pf-stats-grid">
          <div class="pf-stat"><div class="l">${t("starting_price_label")}</div>${statValue(priceText)}</div>
          <div class="pf-stat"><div class="l">${t("filter_size")}</div>${statValue(accountSizesText)}</div>
          <div class="pf-stat"><div class="l">${t("filter_profitsplit")}</div>${statValue(splitText)}</div>
          <div class="pf-stat"><div class="l">${t("firm_platforms")}</div>${statValue(platformsText)}</div>
        </div>

        <div class="pf-updated">${t("label_last_updated")}: ${updatedText || t("data_pending")}</div>

        <div class="pf-card-actions">
          <a href="${root}prop-firms/firm/index.html?slug=${encodeURIComponent(firm.slug)}" class="btn btn-secondary" data-i18n="btn_view_details">${t("btn_view_details")}</a>
          ${visitBtn}
        </div>
      </div>`;
    }

    function currentResults() {
      let list = F.searchFirms(ALL_FIRMS, state.query);
      list = F.filterFirms(list, state.filters);
      list = F.sortFirms(list, state.sort);
      return list;
    }

    function renderGrid() {
      const results = currentResults();
      els.totalCount.textContent = String(ALL_FIRMS.length);
      els.resultCount.textContent = String(results.length);
      if (results.length === 0) {
        els.grid.style.display = "none";
        els.empty.style.display = "";
      } else {
        els.grid.style.display = "";
        els.empty.style.display = "none";
        els.grid.innerHTML = results.map(buildCard).join("");
      }
      wireCardEvents();
    }

    function wireCardEvents() {
      els.grid.querySelectorAll(".pf-compare-input").forEach((input) => {
        input.addEventListener("change", () => {
          const id = input.dataset.firmId;
          if (input.checked) {
            if (state.compareIds.length >= MAX_COMPARE) {
              input.checked = false;
              return;
            }
            state.compareIds.push(id);
          } else {
            state.compareIds = state.compareIds.filter((x) => x !== id);
          }
          renderCompareTray();
          renderGrid();
        });
      });
    }

    function renderCompareTray() {
      if (state.compareIds.length === 0) {
        els.compareTray.classList.remove("show");
        return;
      }
      els.compareTray.classList.add("show");
      els.compareChips.innerHTML = state.compareIds
        .map((id) => {
          const firm = ALL_FIRMS.find((f) => f.id === id);
          return `<span class="compare-tray-chip">${firm.name}<button type="button" data-remove-id="${id}" aria-label="Remove">✕</button></span>`;
        })
        .join("");
      els.compareChips.querySelectorAll("button[data-remove-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.compareIds = state.compareIds.filter((x) => x !== btn.dataset.removeId);
          renderCompareTray();
          renderGrid();
        });
      });
      els.compareBtn.textContent = `${t("btn_compare_selected")} (${state.compareIds.length}/${MAX_COMPARE})`;
    }

    function boolCell(v) {
      if (v === null || v === undefined) return `<td class="pending">${t("data_pending")}</td>`;
      if (typeof v === "string") return `<td>${v}</td>`;
      return `<td>${v ? t("value_allowed") : t("value_not_allowed")}</td>`;
    }
    function textCell(v) {
      return v === null || v === undefined ? `<td class="pending">${t("data_pending")}</td>` : `<td>${v}</td>`;
    }

    function renderCompareTable() {
      const firms = state.compareIds.map((id) => ALL_FIRMS.find((f) => f.id === id));
      const rows = [
        { label: t("filter_size"), get: (f) => (Array.isArray(f.accountSizes) && f.accountSizes.length ? f.accountSizes.map(money).join(" · ") : null), cell: textCell },
        { label: t("starting_price_label"), get: (f) => f.startingPriceDisplay || money(f.challengePrice), cell: textCell },
        { label: t("firm_profit_target"), get: (f) => f.profitTarget, cell: textCell },
        { label: t("firm_daily_drawdown"), get: (f) => f.dailyDrawdown, cell: textCell },
        { label: t("firm_max_drawdown"), get: (f) => f.maximumDrawdown, cell: textCell },
        { label: t("filter_profitsplit"), get: (f) => (typeof f.profitSplit === "number" ? f.profitSplit + "%" : null), cell: textCell },
        { label: t("firm_platforms"), get: (f) => (Array.isArray(f.platforms) && f.platforms.length ? f.platforms.join(", ") : null), cell: textCell },
        { label: t("firm_payout_frequency"), get: (f) => f.payoutFrequency, cell: textCell },
        { label: t("firm_news_trading"), get: (f) => f.newsTrading, cell: boolCell },
        { label: t("firm_weekend_holding"), get: (f) => f.weekendHolding, cell: boolCell },
        { label: t("firm_expert_advisors"), get: (f) => f.expertAdvisors, cell: boolCell },
      ];
      const headerRow = `<tr><th></th>${firms.map((f) => `<th>${f.name}</th>`).join("")}</tr>`;
      const bodyRows = rows
        .map((r) => `<tr><th>${r.label}</th>${firms.map((f) => r.cell(r.get(f))).join("")}</tr>`)
        .join("");
      els.compareTable.innerHTML = headerRow + bodyRows;
    }

    function openCompareModal() {
      if (state.compareIds.length === 0) return;
      renderCompareTable();
      els.compareOverlay.classList.add("show");
    }
    function closeCompareModal() {
      els.compareOverlay.classList.remove("show");
    }

    function readFiltersFromControls() {
      state.filters.accountSize = els.filterSize.value ? Number(els.filterSize.value) : null;
      state.filters.platform = els.filterPlatform.value || null;
      state.filters.challengeModel = els.filterChallenge.value || null;
      state.filters.minProfitSplit = els.filterProfitSplit.value ? Number(els.filterProfitSplit.value) : null;
      state.filters.maxPrice = els.filterPrice.value ? Number(els.filterPrice.value) : null;
    }

    function clearFilters() {
      state.query = "";
      state.sort = "recommended";
      state.filters = { accountSize: null, platform: null, challengeModel: null, minProfitSplit: null, maxPrice: null };
      els.search.value = "";
      els.sort.value = "recommended";
      els.filterSize.value = "";
      els.filterPlatform.value = "";
      els.filterChallenge.value = "";
      els.filterProfitSplit.value = "";
      els.filterPrice.value = "";
      renderGrid();
    }

    function wireControls() {
      els.search.addEventListener("input", () => {
        state.query = els.search.value;
        renderGrid();
      });
      els.sort.addEventListener("change", () => {
        state.sort = els.sort.value;
        renderGrid();
      });
      [els.filterSize, els.filterPlatform, els.filterChallenge, els.filterProfitSplit, els.filterPrice].forEach((el) => {
        el.addEventListener("change", () => {
          readFiltersFromControls();
          renderGrid();
        });
      });
      els.clear.addEventListener("click", clearFilters);
      els.compareBtn.addEventListener("click", openCompareModal);
      els.compareClose.addEventListener("click", closeCompareModal);
      els.compareOverlay.addEventListener("click", (e) => {
        if (e.target === els.compareOverlay) closeCompareModal();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeCompareModal();
      });
      document.querySelectorAll(".lang-toggle button").forEach((b) =>
        b.addEventListener("click", () => setTimeout(() => { renderGrid(); renderCompareTray(); }, 0))
      );
    }

    populateDynamicFilterOptions();
    wireControls();
    renderGrid();
    renderCompareTray();
  }

  window.MFKPropFirms = { init };
})();
