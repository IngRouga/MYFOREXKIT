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
    function fact(label, value) {
      const v = value == null || value === "" ? `<span class="v pending">${t("data_pending")}</span>` : `<span class="v">${value}</span>`;
      return `<div class="firm-fact"><div class="l">${label}</div>${v}</div>`;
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
      const scoreHtml = typeof firm.rating === "number"
        ? `<span class="pf-score">★ ${firm.rating.toFixed(1)} <span style="opacity:.7; font-weight:600;">${t("score_label")}</span></span>`
        : `<span class="pf-badge-pending">${t("score_label")}: ${t("score_coming_soon")}</span>`;
      document.getElementById("firm-score-slot").innerHTML = scoreHtml;

      // Overview
      document.getElementById("firm-overview-grid").innerHTML = [
        fact(t("firm_challenge_models"), Array.isArray(firm.challengeModels) && firm.challengeModels.length ? firm.challengeModels.join(", ") : null),
        fact(t("filter_size"), Array.isArray(firm.accountSizes) && firm.accountSizes.length ? firm.accountSizes.map(money).join(" · ") : null),
        fact(t("firm_platforms"), Array.isArray(firm.platforms) && firm.platforms.length ? firm.platforms.join(", ") : null),
        fact(t("firm_payout_frequency"), firm.payoutFrequency),
        fact(t("firm_country_restrictions"), firm.countryRestrictions),
      ].join("");

      // Pricing — startingPriceDisplay (e.g. "From €79") takes priority over the
      // numeric challengePrice, since the challenge fee currency isn't always USD.
      const priceDisplay = firm.startingPriceDisplay || money(firm.challengePrice);
      const priceWithNote = priceDisplay && firm.pricingNote
        ? `${priceDisplay}<br><span style="font-size:11.5px; font-weight:600; color:var(--slate-light);">${firm.pricingNote}</span>`
        : priceDisplay;
      document.getElementById("firm-pricing-grid").innerHTML = [
        fact(t("starting_price_label"), priceWithNote),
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

      // Sidebar
      document.getElementById("firm-sidebar-score").innerHTML = scoreHtml;
      document.getElementById("firm-sidebar-desc").textContent = firm.description || t("data_pending");
      const cta = document.getElementById("firm-cta");
      cta.textContent = `${t("btn_visit_prefix")} ${firm.name}`;
      if (firm.affiliateLink) {
        cta.href = firm.affiliateLink;
        cta.style.opacity = "";
        cta.style.pointerEvents = "";
        cta.removeAttribute("aria-disabled");
      } else {
        cta.href = "#";
        cta.style.opacity = "0.5";
        cta.style.pointerEvents = "none";
        cta.setAttribute("aria-disabled", "true");
        cta.textContent = t("data_pending");
      }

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
