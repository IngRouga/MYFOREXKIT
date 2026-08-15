/**
 * MyForexKit — Individual prop firm page (/prop-firms/firm/index.html?slug=)
 * Static template + query-string "route", same pattern this project already
 * uses for /blog/post/index.html?slug=. Renders exclusively from
 * js/prop-firms-data.js — a null field always renders as "Data pending".
 */
(function () {
  "use strict";

  function getSlug() {
    return new URLSearchParams(window.location.search).get("slug");
  }

  function init(opts) {
    const root = (opts && opts.root) || "./";
    const t = (k) => (window.MFKi18n ? window.MFKi18n.t(k) : k);

    const slug = getSlug();
    const firm = slug ? window.MFKPropFirmsData.getFirmBySlug(slug) : null;

    const contentEl = document.getElementById("firm-content");
    const notFoundEl = document.getElementById("firm-not-found");

    if (!firm) {
      contentEl.style.display = "none";
      notFoundEl.style.display = "";
      document.title = t("firm_not_found_title") + " — MyForexKit";
      return;
    }

    notFoundEl.style.display = "none";
    contentEl.style.display = "";

    function money(n) {
      return n == null ? null : "$" + n.toLocaleString("en-US");
    }
    function fact(label, value, extraClass) {
      const v = value == null || value === "" ? `<span class="v pending">${t("data_pending")}</span>` : `<span class="v">${value}</span>`;
      return `<div class="firm-fact${extraClass ? " " + extraClass : ""}"><div class="l">${label}</div>${v}</div>`;
    }
    function badgeFact(label, items) {
      const body = Array.isArray(items) && items.length
        ? `<div class="pf-badge-list">${items.map((i) => `<span class="pf-badge">${i}</span>`).join("")}</div>`
        : `<span class="v pending">${t("data_pending")}</span>`;
      return `<div class="firm-fact"><div class="l">${label}</div>${body}</div>`;
    }
    function boolText(v) {
      if (v === null || v === undefined) return null;
      if (typeof v === "string") return v;
      return v ? t("value_allowed") : t("value_not_allowed");
    }
    function initials(name) {
      return name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
    }

    function render() {
      // Hero
      document.getElementById("firm-breadcrumb-name").textContent = firm.name;
      document.getElementById("firm-name-h1").textContent = firm.name;
      document.getElementById("firm-description").textContent = firm.description || t("data_pending");
      document.getElementById("firm-logo-slot").innerHTML = firm.logo
        ? `<div class="pf-logo"><img src="${firm.logo}" alt="${firm.name} logo"></div>`
        : `<div class="pf-logo">${initials(firm.name)}</div>`;

      // Overview
      document.getElementById("firm-overview-grid").innerHTML = [
        badgeFact(t("firm_challenge_models"), firm.challengeModels),
        fact(t("filter_size"), Array.isArray(firm.accountSizes) && firm.accountSizes.length ? firm.accountSizes.map(money).join(" · ") : null),
        fact(t("firm_platforms"), Array.isArray(firm.platforms) && firm.platforms.length ? firm.platforms.join(", ") : null),
        fact(t("firm_payout_frequency"), firm.payoutFrequency),
        fact(t("firm_country_restrictions"), firm.countryRestrictions),
      ].join("");

      // Pricing — startingPriceDisplay (e.g. "€79") takes priority over the
      // numeric challengePrice, since the challenge fee currency isn't always USD.
      // Shown as a visually prominent highlight card with its variance note.
      const priceDisplay = firm.startingPriceDisplay || money(firm.challengePrice);
      const priceWithNote = priceDisplay && firm.pricingNote
        ? `${priceDisplay}<span class="price-note">${firm.pricingNote}</span>`
        : priceDisplay;
      document.getElementById("firm-pricing-grid").innerHTML = [
        fact(t("starting_price_label"), priceWithNote, "price-highlight"),
        fact(t("firm_profit_target"), firm.profitTarget),
        fact(t("firm_daily_drawdown"), firm.dailyDrawdown),
        fact(t("firm_max_drawdown"), firm.maximumDrawdown),
        fact(t("filter_profitsplit"), typeof firm.profitSplit === "number" ? firm.profitSplit + "%" : null),
      ].join("");

      // Trading rules
      document.getElementById("firm-rules-grid").innerHTML = [
        fact(t("firm_news_trading"), boolText(firm.newsTrading)),
        fact(t("firm_weekend_holding"), boolText(firm.weekendHolding)),
        fact(t("firm_expert_advisors"), boolText(firm.expertAdvisors)),
        fact(t("firm_copy_trading"), boolText(firm.copyTrading)),
      ].join("");

      // Pros / cons
      document.getElementById("firm-pros-list").innerHTML =
        Array.isArray(firm.pros) && firm.pros.length
          ? firm.pros.map((p) => `<li>${p}</li>`).join("")
          : `<li class="pending" style="font-style:italic; color:var(--slate-light);">${t("data_pending")}</li>`;
      document.getElementById("firm-cons-list").innerHTML =
        Array.isArray(firm.cons) && firm.cons.length
          ? firm.cons.map((c) => `<li>${c}</li>`).join("")
          : `<li class="pending" style="font-style:italic; color:var(--slate-light);">${t("data_pending")}</li>`;

      // FAQ
      document.getElementById("firm-faq-list").innerHTML =
        Array.isArray(firm.faq) && firm.faq.length
          ? firm.faq.map((f) => `<div class="firm-faq-item"><div class="q">${f.question}</div><div class="a">${f.answer}</div></div>`).join("")
          : `<p style="color:var(--slate); font-size:14.5px;">${t("data_pending")}</p>`;

      document.getElementById("firm-last-updated").textContent = `${t("label_last_updated")}: ${firm.lastUpdated || t("data_pending")}`;

      // Sidebar — company summary card (no rating/score shown anywhere)
      document.getElementById("firm-sidebar-name").textContent = firm.name;
      document.getElementById("firm-sidebar-founded").textContent = firm.founded || t("data_pending");
      document.getElementById("firm-sidebar-hq").textContent = firm.headquartersLocation || t("data_pending");
      document.getElementById("firm-sidebar-countries").textContent = firm.countryRestrictions
        ? firm.countryRestrictions + (firm.countryRestrictionsNote ? "*" : "")
        : t("data_pending");
      document.getElementById("firm-sidebar-countries-note").textContent = firm.countryRestrictionsNote ? `*${firm.countryRestrictionsNote}` : "";

      function setCta(el, label) {
        if (firm.affiliateLink) {
          el.textContent = label;
          el.href = firm.affiliateLink;
          el.style.opacity = "";
          el.style.pointerEvents = "";
          el.removeAttribute("aria-disabled");
        } else {
          el.href = "#";
          el.style.opacity = "0.5";
          el.style.pointerEvents = "none";
          el.setAttribute("aria-disabled", "true");
          el.textContent = t("data_pending");
        }
      }
      setCta(document.getElementById("firm-cta"), t("btn_start_challenge").replace("{name}", firm.name));
      setCta(document.getElementById("firm-cta-secondary"), t("firm_official_website"));

      // SEO
      const title = `${firm.name} — ${t("propfirms_h1")} | MyForexKit`;
      const desc = firm.description || `Compare ${firm.name}'s funded trading program: pricing, rules and trading conditions on MyForexKit.`;
      const canonical = `https://myforexkit.com/prop-firms/firm/index.html?slug=${encodeURIComponent(firm.slug)}`;
      document.title = title;
      document.getElementById("firm-meta-desc").setAttribute("content", desc);
      document.getElementById("firm-canonical").setAttribute("href", canonical);
      document.getElementById("firm-og-title").setAttribute("content", title);
      document.getElementById("firm-og-desc").setAttribute("content", desc);
      document.getElementById("firm-og-url").setAttribute("content", canonical);

      renderStructuredData(firm, canonical, desc);
    }

    function renderStructuredData(firm, canonical, desc) {
      const existing = document.getElementById("firm-jsonld");
      if (existing) existing.remove();
      // Only accurate, non-fabricated fields are included — no invented
      // reviews or ratings, per project policy.
      const data = { "@context": "https://schema.org", "@type": "FinancialService", name: firm.name, url: canonical, description: desc };
      if (firm.officialWebsite) data.sameAs = [firm.officialWebsite];
      if (firm.logo) data.logo = firm.logo;
      if (firm.founded) data.foundingDate = String(firm.founded);
      if (firm.headquartersLocation) data.location = { "@type": "Place", name: firm.headquartersLocation };
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "firm-jsonld";
      script.textContent = JSON.stringify(data);
      document.head.appendChild(script);
    }

    render();
    document.querySelectorAll(".lang-toggle button").forEach((b) => b.addEventListener("click", () => setTimeout(render, 0)));
  }

  window.MFKPropFirmsFirm = { init };
})();
