/**
 * MyForexKit — searchable instrument picker (category tabs + type-ahead + keyboard navigation).
 * Vanilla JS, no dependencies. Usage: MFKPicker.mount(rootEl, { items, value, onSelect })
 */
(function (global) {
  "use strict";
  const CATS = ["all", "forex", "metal", "crypto", "stock"];
  const t = (k) => (global.MFKi18n ? global.MFKi18n.t(k) : k);
  const norm = (x) => String(x || "").toLowerCase().replace(/[\s/\-_.]/g, "");

  function mount(root, opts) {
    const items = opts.items;
    let cat = "all", active = -1, shown = [];
    root.classList.add("picker");
    root.innerHTML =
      '<div class="picker-tabs" role="tablist">' +
      CATS.map((c) => '<button type="button" role="tab" data-cat="' + c + '" data-i18n="cat_' + c + '"></button>').join("") +
      "</div>" +
      '<input type="text" class="picker-input" role="combobox" aria-expanded="false" aria-autocomplete="list" autocomplete="off" autocapitalize="characters" spellcheck="false" data-i18n-placeholder="picker_search">' +
      '<ul class="picker-list" role="listbox" hidden></ul>';
    const input = root.querySelector(".picker-input");
    const list = root.querySelector(".picker-list");
    const tabs = root.querySelectorAll("[data-cat]");
    input.id = opts.inputId || "pair";
    list.id = input.id + "-list";
    input.setAttribute("aria-controls", list.id);
    if (global.MFKi18n) global.MFKi18n.applyTranslations();

    function setTabs() { tabs.forEach((b) => { const on = b.dataset.cat === cat; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); }); }
    function filter(q) {
      const n = norm(q);
      return items.filter((i) => (cat === "all" || i.type === cat) &&
        (!n || norm(i.symbol).includes(n) || norm(i.name).includes(n) || norm(i.search).includes(n)));
    }
    function render(q) {
      shown = filter(q).sort((a, b) => {
        const n = norm(q); if (!n) return 0;
        return (norm(a.symbol).startsWith(n) ? 0 : 1) - (norm(b.symbol).startsWith(n) ? 0 : 1);
      });
      active = shown.length ? 0 : -1;
      list.innerHTML = shown.length
        ? shown.map((i, k) => '<li role="option" id="' + list.id + "-" + k + '" data-i="' + k + '"><b>' + i.symbol + "</b><span>" + i.name +
            '</span><em>' + t("cat_" + i.type) + "</em></li>").join("")
        : '<li class="empty">' + t("picker_empty") + "</li>";
      mark();
    }
    function mark() {
      list.querySelectorAll("li[data-i]").forEach((li) => li.classList.toggle("act", +li.dataset.i === active));
      const el = list.querySelector(".act");
      if (el) { el.scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", el.id); }
    }
    function open() { render(input.dataset.typed === "1" ? input.value : ""); list.hidden = false; input.setAttribute("aria-expanded", "true"); }
    function close() { list.hidden = true; input.setAttribute("aria-expanded", "false"); input.dataset.typed = "0"; }
    function choose(i) {
      if (!i) return;
      input.value = i.symbol; close();
      if (opts.onSelect) opts.onSelect(i);
    }

    tabs.forEach((b) => b.addEventListener("click", () => { cat = b.dataset.cat; setTabs(); input.focus(); render(input.dataset.typed === "1" ? input.value : ""); list.hidden = false; input.setAttribute("aria-expanded", "true"); }));
    input.addEventListener("focus", () => { input.select(); open(); });
    input.addEventListener("click", () => { if (list.hidden) open(); });
    input.addEventListener("input", () => { input.dataset.typed = "1"; render(input.value); list.hidden = false; input.setAttribute("aria-expanded", "true"); if (opts.onType) opts.onType(input.value); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); if (list.hidden) open(); else { active = Math.min(shown.length - 1, active + 1); mark(); } }
      else if (e.key === "ArrowUp") { e.preventDefault(); active = Math.max(0, active - 1); mark(); }
      else if (e.key === "Enter") { if (!list.hidden && shown[active]) { e.preventDefault(); choose(shown[active]); } }
      else if (e.key === "Escape") { close(); }
      else if (e.key === "Tab") { close(); }
    });
    list.addEventListener("mousedown", (e) => {
      const li = e.target.closest("li[data-i]");
      if (li) { e.preventDefault(); choose(shown[+li.dataset.i]); }
    });
    document.addEventListener("mousedown", (e) => { if (!root.contains(e.target)) close(); });
    document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest(".lang-toggle") && !list.hidden) setTimeout(() => render(input.dataset.typed === "1" ? input.value : ""), 0); });

    setTabs();
    if (opts.value) input.value = opts.value;
    return { input, setValue(v) { input.value = v; }, getValue() { return input.value; } };
  }
  global.MFKPicker = { mount };
})(window);
