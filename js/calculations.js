/**
 * MyForexKit — Calculation Engine (v3, simplified)
 * Pure, framework-free functions for the 3 core tools:
 * Lot Size Calculator, Risk Calculator, Trading Sessions.
 *
 * FX RATES: never invented. Any pair whose quote currency differs from
 * the trader's account currency requires an explicit exchangeRate input.
 * The UI asks the trader for a current rate instead of guessing one —
 * this is the integration point for a live FX-rate provider.
 */
(function (global) {
  "use strict";

  // ---------- Supported pairs ----------
  // contractSize: standard lot size in base-currency units (100,000 for FX, 100 for XAU/USD).
  const PAIRS = [
    { symbol: "EUR/USD", quote: "USD", contractSize: 100000 },
    { symbol: "GBP/USD", quote: "USD", contractSize: 100000 },
    { symbol: "USD/JPY", quote: "JPY", contractSize: 100000 },
    { symbol: "USD/CHF", quote: "CHF", contractSize: 100000 },
    { symbol: "AUD/USD", quote: "USD", contractSize: 100000 },
    { symbol: "NZD/USD", quote: "USD", contractSize: 100000 },
    { symbol: "USD/CAD", quote: "CAD", contractSize: 100000 },
    { symbol: "EUR/GBP", quote: "GBP", contractSize: 100000 },
    { symbol: "EUR/JPY", quote: "JPY", contractSize: 100000 },
    { symbol: "GBP/JPY", quote: "JPY", contractSize: 100000 },
    { symbol: "GBP/CHF", quote: "CHF", contractSize: 100000 },
    { symbol: "EUR/CHF", quote: "CHF", contractSize: 100000 },
    { symbol: "AUD/JPY", quote: "JPY", contractSize: 100000 },
    { symbol: "CAD/JPY", quote: "JPY", contractSize: 100000 },
    { symbol: "NZD/JPY", quote: "JPY", contractSize: 100000 },
    { symbol: "XAU/USD", quote: "USD", contractSize: 100 },
    { symbol: "EUR/AUD", quote: "AUD", contractSize: 100000 },
    { symbol: "EUR/CAD", quote: "CAD", contractSize: 100000 },
    { symbol: "EUR/NZD", quote: "NZD", contractSize: 100000 },
    { symbol: "GBP/AUD", quote: "AUD", contractSize: 100000 },
    { symbol: "GBP/CAD", quote: "CAD", contractSize: 100000 },
    { symbol: "GBP/NZD", quote: "NZD", contractSize: 100000 },
    { symbol: "AUD/CAD", quote: "CAD", contractSize: 100000 },
    { symbol: "AUD/CHF", quote: "CHF", contractSize: 100000 },
    { symbol: "AUD/NZD", quote: "NZD", contractSize: 100000 },
    { symbol: "CAD/CHF", quote: "CHF", contractSize: 100000 },
    { symbol: "NZD/CAD", quote: "CAD", contractSize: 100000 },
    { symbol: "NZD/CHF", quote: "CHF", contractSize: 100000 },
    { symbol: "CHF/JPY", quote: "JPY", contractSize: 100000 },
  ];

  // Searchable metadata. Forex pairs and XAU/USD are quoted in pips.
  const CURRENCY_NAMES = {
    EUR: "Euro", USD: "US Dollar dollar americain", GBP: "British Pound livre sterling", JPY: "Japanese Yen yen",
    CHF: "Swiss Franc franc suisse", CAD: "Canadian Dollar dollar canadien", AUD: "Australian Dollar dollar australien",
    NZD: "New Zealand Dollar dollar neo-zelandais",
  };
  PAIRS.forEach((p) => {
    const [b, q] = p.symbol.split("/");
    if (p.symbol === "XAU/USD") {
      p.type = "metal"; p.name = "Gold Or"; p.search = "gold or xau";
    } else {
      p.type = "forex"; p.name = b + " / " + q; p.search = (CURRENCY_NAMES[b] || "") + " " + (CURRENCY_NAMES[q] || "");
    }
    p.stopMode = "pips";
  });

  // Non-forex instruments: stop loss is a PRICE distance (no pips). Contract sizes are
  // typical defaults only — they differ between brokers, so the UI lets the trader edit them.
  const asset = (symbol, name, type, contractSize) => ({ symbol, name, search: name, type, quote: "USD", contractSize, stopMode: "price" });
  const ASSETS = [
    asset("XAG/USD", "Silver Argent", "metal", 5000),
    asset("BTC/USD", "Bitcoin", "crypto", 1), asset("ETH/USD", "Ethereum", "crypto", 1),
    asset("SOL/USD", "Solana", "crypto", 1), asset("XRP/USD", "XRP Ripple", "crypto", 1),
    asset("BNB/USD", "BNB Binance Coin", "crypto", 1), asset("ADA/USD", "Cardano", "crypto", 1),
    asset("DOGE/USD", "Dogecoin", "crypto", 1), asset("LTC/USD", "Litecoin", "crypto", 1),
    asset("DOT/USD", "Polkadot", "crypto", 1), asset("AVAX/USD", "Avalanche", "crypto", 1),
    asset("LINK/USD", "Chainlink", "crypto", 1),
    asset("AAPL", "Apple", "stock", 1), asset("MSFT", "Microsoft", "stock", 1),
    asset("NVDA", "NVIDIA", "stock", 1), asset("TSLA", "Tesla", "stock", 1),
    asset("AMZN", "Amazon", "stock", 1), asset("GOOGL", "Alphabet Google", "stock", 1),
    asset("META", "Meta Facebook", "stock", 1), asset("NFLX", "Netflix", "stock", 1),
    asset("AMD", "Advanced Micro Devices", "stock", 1), asset("JPM", "JPMorgan Chase", "stock", 1),
  ];
  const INSTRUMENTS = PAIRS.concat(ASSETS);

  function findPair(symbol) {
    if (typeof symbol !== "string") return null;
    const cleaned = symbol.trim().toUpperCase().replace(/\s/g, "");
    return PAIRS.find((p) => p.symbol.replace("/", "") === cleaned.replace("/", "")) || null;
  }

  function normSymbol(x) { return String(x || "").trim().toUpperCase().replace(/[\s/]/g, ""); }
  function findInstrument(symbol) {
    if (typeof symbol !== "string") return null;
    const c = normSymbol(symbol);
    return INSTRUMENTS.find((p) => normSymbol(p.symbol) === c) || null;
  }

  function pipSizeForPair(symbol) {
    const p = findPair(symbol);
    if (!p) return null;
    if (p.symbol === "XAU/USD") return 0.01;
    return p.quote === "JPY" ? 0.01 : 0.0001;
  }

  function isFiniteNumber(n) {
    return typeof n === "number" && Number.isFinite(n);
  }
  function toNumberOrNull(v) {
    if (v === "" || v === null || v === undefined) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  function round(value, decimals) {
    const f = Math.pow(10, decimals);
    return Math.round((value + Number.EPSILON) * f) / f;
  }

  /** Pip value per 1.00 standard lot, expressed in the pair's quote currency. */
  function pipValuePerLotInQuoteCurrency(symbol, contractSize) {
    const p = findPair(symbol);
    const pipSize = pipSizeForPair(symbol);
    if (!p || pipSize === null) return null;
    const cs = isFiniteNumber(contractSize) && contractSize > 0 ? contractSize : p.contractSize;
    return pipSize * cs;
  }

  /**
   * Converts pip value from quote currency into the trader's account currency.
   * Returns { value, needsRate }. If quote === account currency, no conversion needed.
   * Otherwise requires exchangeRate = units of account currency per 1 unit of quote currency.
   */
  function pipValuePerLotInAccountCurrency(symbol, accountCurrency, exchangeRate, contractSize) {
    const p = findPair(symbol);
    const pipValueQuote = pipValuePerLotInQuoteCurrency(symbol, contractSize);
    if (!p || pipValueQuote === null) return { value: null, needsRate: false, error: "invalid_pair" };
    const acct = (accountCurrency || "").trim().toUpperCase();
    if (p.quote === acct) return { value: pipValueQuote, needsRate: false, error: null };
    if (!isFiniteNumber(exchangeRate) || exchangeRate <= 0) return { value: null, needsRate: true, error: null };
    return { value: pipValueQuote * exchangeRate, needsRate: false, error: null };
  }

  /**
   * For price-quoted instruments (crypto, stocks, silver): value of a 1.00 move in price for one lot,
   * in the account currency. Needs an exchange rate when the account currency is not the quote currency.
   */
  function valuePerPriceUnitPerLot(symbol, accountCurrency, exchangeRate, contractSize) {
    const p = findInstrument(symbol);
    if (!p || p.stopMode !== "price") return { value: null, needsRate: false, error: "invalid_pair" };
    const cs = isFiniteNumber(contractSize) && contractSize > 0 ? contractSize : p.contractSize;
    const acct = (accountCurrency || "").trim().toUpperCase();
    if (p.quote === acct) return { value: cs, needsRate: false, error: null };
    if (!isFiniteNumber(exchangeRate) || exchangeRate <= 0) return { value: null, needsRate: true, error: null };
    return { value: cs * exchangeRate, needsRate: false, error: null };
  }

  // ---------- 1. Lot Size Calculator ----------
  function computeLotSize({ accountBalance, riskPercent, stopLossPips, pipValuePerLot, contractSize, lotDecimals, unitsDecimals }) {
    if (!isFiniteNumber(accountBalance) || accountBalance <= 0) {
      return { ok: false, error: "balance" };
    }
    if (!isFiniteNumber(riskPercent) || riskPercent <= 0 || riskPercent > 100) {
      return { ok: false, error: "riskPercent" };
    }
    if (!isFiniteNumber(stopLossPips) || stopLossPips <= 0) {
      return { ok: false, error: "stopLoss" };
    }
    if (!isFiniteNumber(pipValuePerLot) || pipValuePerLot <= 0) {
      return { ok: false, error: "pipValue" };
    }
    const riskAmount = accountBalance * (riskPercent / 100);
    const riskPerLot = stopLossPips * pipValuePerLot;
    if (riskPerLot <= 0) return { ok: false, error: "pipValue" };
    const positionSizeLots = riskAmount / riskPerLot;
    const cs = isFiniteNumber(contractSize) && contractSize > 0 ? contractSize : 100000;
    const units = positionSizeLots * cs;
    const ld = isFiniteNumber(lotDecimals) ? lotDecimals : 2;
    const ud = isFiniteNumber(unitsDecimals) ? unitsDecimals : 0;
    return {
      ok: true,
      riskAmount: round(riskAmount, 2),
      positionSizeLots: round(positionSizeLots, ld),
      units: round(units, ud),
      pipValuePerLot: round(pipValuePerLot, 4),
    };
  }

  // ---------- 2. Risk Calculator ----------
  function computeRisk({ accountBalance, riskPercent }) {
    if (!isFiniteNumber(accountBalance) || accountBalance <= 0) return { ok: false, error: "balance" };
    if (!isFiniteNumber(riskPercent) || riskPercent <= 0 || riskPercent > 100) return { ok: false, error: "riskPercent" };
    const riskAmount = accountBalance * (riskPercent / 100);
    const remainingBalance = accountBalance - riskAmount;
    const remainingPercent = 100 - riskPercent;
    return {
      ok: true,
      riskAmount: round(riskAmount, 2),
      remainingBalance: round(remainingBalance, 2),
      remainingPercent: round(remainingPercent, 2),
      riskPercent: riskPercent,
    };
  }

  // ---------- 3. Trading Sessions ----------
  // DST-safe: uses Intl + IANA tz database, never a fixed UTC offset.
  const SESSIONS = [
    { key: "sydney", name: "Sydney", nameFr: "Sydney", timeZone: "Australia/Sydney", openHour: 8, closeHour: 17 },
    { key: "tokyo", name: "Tokyo", nameFr: "Tokyo", timeZone: "Asia/Tokyo", openHour: 9, closeHour: 18 },
    { key: "london", name: "London", nameFr: "Londres", timeZone: "Europe/London", openHour: 8, closeHour: 17 },
    { key: "newyork", name: "New York", nameFr: "New York", timeZone: "America/New_York", openHour: 8, closeHour: 17 },
  ];

  function zonedHourMinute(date, timeZone) {
    const fmt = new Intl.DateTimeFormat("en-US", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false });
    const parts = fmt.formatToParts(date);
    const h = Number(parts.find((p) => p.type === "hour").value);
    const m = Number(parts.find((p) => p.type === "minute").value);
    return { hour: h === 24 ? 0 : h, minute: m };
  }

  function computeSessions(now) {
    return SESSIONS.map((s) => {
      const { hour, minute } = zonedHourMinute(now, s.timeZone);
      const minutesNow = hour * 60 + minute;
      const openMin = s.openHour * 60;
      const closeMin = s.closeHour * 60;
      const isOpen = minutesNow >= openMin && minutesNow < closeMin;
      let minutesToNextEvent, nextEvent;
      if (isOpen) {
        minutesToNextEvent = closeMin - minutesNow;
        nextEvent = "close";
      } else if (minutesNow < openMin) {
        minutesToNextEvent = openMin - minutesNow;
        nextEvent = "open";
      } else {
        minutesToNextEvent = 24 * 60 - minutesNow + openMin;
        nextEvent = "open";
      }
      return {
        key: s.key, name: s.name, nameFr: s.nameFr, timeZone: s.timeZone,
        openHour: s.openHour, closeHour: s.closeHour,
        localHour: hour, localMinute: minute, isOpen, minutesToNextEvent, nextEvent,
      };
    });
  }

  const MFK = {
    PAIRS, INSTRUMENTS, findPair, findInstrument, valuePerPriceUnitPerLot, pipSizeForPair,
    pipValuePerLotInQuoteCurrency, pipValuePerLotInAccountCurrency,
    computeLotSize, computeRisk, computeSessions, zonedHourMinute,
    toNumberOrNull, round, SESSIONS,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = MFK;
  else global.MFK = MFK;
})(typeof window !== "undefined" ? window : globalThis);
