// Blendet Cookie-/Consent-Banner aus. Klickt nichts an, erteilt keine Einwilligung.
"use strict";
(() => {
  const HIDE_CLASS = "cbb-hidden";
  const COLLAPSE_CLASS = "cbb-collapsed";
  // Nur eigenständige Werbe-Tokens, kein "download"/"header".
  const AD_NAME_PATTERN = /(^|[-_ ])(ad|ads|advert|advertising|advertisement|werbung|werbe|anzeige|adslot|ad-slot|banner-ad)([-_ ]|$)/i;
  const AD_LABELS = /^(werbung|anzeige|advertisement|advertising|ad|ads|sponsored|gesponsert)$/i;
  const KEYWORDS = [
    "cookie", "cookies", "consent", "einwilligung", "datenschutz-einstellungen",
    "privacy settings", "privacy choices", "gdpr", "dsgvo", "tracking",
    "wir verwenden cookies", "we use cookies", "utilizamos cookies",
    "nous utilisons des cookies", "gebruiken cookies", "usiamo i cookie"
  ];
  const BUTTON_WORDS = [
    "alle akzeptieren", "akzeptieren", "accept all", "accept", "ablehnen",
    "reject all", "reject", "nur notwendige", "only necessary",
    "einstellungen", "settings", "zustimmen", "agree", "allow all",
    "alle zulassen", "auswahl speichern", "save choices"
  ];
  const NAME_PATTERN = /(cookie|consent|gdpr|dsgvo|einwilligung|privacy[-_]?(banner|notice|dialog|popup)|cc[-_]?banner|cmp[-_]?(banner|dialog|box))/i;

  let enabled = true;
  let collapseAds = true;
  let hiddenCount = 0;
  let collapseCount = 0;
  let styleEl = null;
  let observer = null;
  let scanTimer = 0;
  const counted = new WeakSet();
  const collapsedCounted = new WeakSet();

  function buildCss() {
    let selectors = (globalThis.CBB_SELECTORS || []).join(",\n");
    if (collapseAds) {
      selectors += ",\n" + (globalThis.CBB_AD_SELECTORS || []).join(",\n") +
        ",\n." + COLLAPSE_CLASS;
    }
    return selectors +
      ",\n." + HIDE_CLASS +
      " { display: none !important; visibility: hidden !important;" +
      " opacity: 0 !important; pointer-events: none !important; }\n" +
      // Scroll-Sperren aufheben, die Banner auf html/body setzen.
      "html.cbb-unlock, body.cbb-unlock { overflow: auto !important;" +
      " position: static !important; height: auto !important; }";
  }

  function report() {
    try {
      chrome.runtime.sendMessage({ type: "cbb-count", count: hiddenCount, collapseCount });
    } catch (_) { /* Erweiterung neu geladen, Seite noch alt */ }
  }

  function countMatches(root) {
    if (!root.querySelectorAll) return;
    for (const el of root.querySelectorAll((globalThis.CBB_SELECTORS || []).join(","))) {
      if (!counted.has(el)) { counted.add(el); hiddenCount++; }
    }
  }

  function unlockScroll() {
    for (const el of [document.documentElement, document.body]) {
      if (!el) continue;
      const style = getComputedStyle(el);
      const locked = style.overflow === "hidden" || style.overflowY === "hidden" ||
        (el === document.body && style.position === "fixed");
      if (locked) el.classList.add("cbb-unlock");
    }
    // Inline-Sperren direkt entfernen, falls Klassen nicht greifen.
    for (const el of [document.documentElement, document.body]) {
      if (!el) continue;
      if (el.style.overflow === "hidden") el.style.removeProperty("overflow");
      if (el.style.overflowY === "hidden") el.style.removeProperty("overflow-y");
    }
  }

  function looksLikeBanner(el) {
    if (!(el instanceof HTMLElement) || counted.has(el)) return false;
    if (el === document.body || el === document.documentElement) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width < 200 || rect.height < 40) return false;
    if (rect.width > innerWidth * 0.98 && rect.height > innerHeight * 0.98) {
      // Vollbild-Container nur mit klarem Namen oder Dialog-Rolle.
      const name = (el.id + " " + el.className);
      if (!NAME_PATTERN.test(name) && el.getAttribute("role") !== "dialog" &&
          el.getAttribute("role") !== "alertdialog") return false;
    }
    const style = getComputedStyle(el);
    const positioned = style.position === "fixed" || style.position === "sticky" ||
      el.getAttribute("role") === "dialog" || el.getAttribute("role") === "alertdialog";
    if (!positioned) return false;
    const name = (el.id + " " + (typeof el.className === "string" ? el.className : "") +
      " " + (el.getAttribute("aria-label") || ""));
    const text = (el.innerText || "").slice(0, 2000).toLowerCase();
    const hasKeyword = KEYWORDS.some((k) => text.includes(k));
    if (!hasKeyword) return false;
    const buttons = el.querySelectorAll("button, a, [role='button'], input[type='button']");
    let hasChoice = false;
    for (const b of buttons) {
      const label = (b.innerText || b.value || b.getAttribute("aria-label") || "").toLowerCase();
      if (BUTTON_WORDS.some((w) => label.includes(w))) { hasChoice = true; break; }
    }
    return hasChoice || NAME_PATTERN.test(name);
  }

  function hideHeuristic(root) {
    const candidates = root.querySelectorAll(
      "div, section, aside, dialog, [role='dialog'], [role='alertdialog']");
    let changed = false;
    for (const el of candidates) {
      if (looksLikeBanner(el)) {
        el.classList.add(HIDE_CLASS);
        counted.add(el);
        hiddenCount++;
        changed = true;
      }
    }
    return changed;
  }


  function isEmptyAdContainer(el) {
    if (!(el instanceof HTMLElement)) return false;
    if (el === document.body || el === document.documentElement) return false;
    const name = el.id + " " + (typeof el.className === "string" ? el.className : "");
    if (!AD_NAME_PATTERN.test(name)) return false;
    const rect = el.getBoundingClientRect();
    if (rect.height < 40 || rect.width < 100) return false;
    const text = (el.innerText || "").trim();
    if (text && !AD_LABELS.test(text)) return false;
    // Sichtbare echte Inhalte schützen; Platzhalter-iframes/-Bilder nicht.
    for (const media of el.querySelectorAll("img, video, canvas")) {
      const r = media.getBoundingClientRect();
      const placeholder = media.tagName === "IMG" &&
        (!media.currentSrc || media.naturalWidth <= 1 || AD_LABELS.test(media.alt || ""));
      if (r.width > 10 && r.height > 10 && !placeholder) return false;
    }
    for (const link of el.querySelectorAll("a[href]")) {
      if ((link.innerText || "").trim() && !AD_LABELS.test(link.innerText.trim())) return false;
    }
    return true;
  }

  function collapseEmptyAds(root) {
    if (!collapseAds || !root.querySelectorAll) return false;
    let changed = false;
    const known = (globalThis.CBB_AD_SELECTORS || []).join(",");
    if (known) {
      for (const el of root.querySelectorAll(known)) {
        if (!collapsedCounted.has(el)) {
          collapsedCounted.add(el); collapseCount++; changed = true;
        }
      }
    }
    for (const el of root.querySelectorAll("div, section, aside, ins")) {
      if (collapsedCounted.has(el) || el.classList.contains(COLLAPSE_CLASS)) continue;
      if (isEmptyAdContainer(el)) {
        el.classList.add(COLLAPSE_CLASS);
        collapsedCounted.add(el);
        collapseCount++;
        changed = true;
      }
    }
    return changed;
  }

  function scan() {
    if (!enabled || !document.documentElement) return;
    countMatches(document);
    let changed = document.body ? hideHeuristic(document) : false;
    if (document.body) changed = collapseEmptyAds(document) || changed;
    unlockScroll();
    if (changed || hiddenCount > 0 || collapseCount > 0) report();
  }

  function scheduleScan() {
    if (scanTimer) return;
    scanTimer = setTimeout(() => { scanTimer = 0; scan(); }, 150);
  }

  function start() {
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "cbb-style";
      styleEl.textContent = buildCss();
    }
    (document.head || document.documentElement).appendChild(styleEl);
    if (!observer) {
      observer = new MutationObserver((mutations) => {
        // Eigene Änderungen ignorieren, sonst Endlosschleife.
        const relevant = mutations.some((m) =>
          m.target !== styleEl &&
          !(m.target instanceof HTMLElement && (m.target.classList.contains(HIDE_CLASS) || m.target.classList.contains(COLLAPSE_CLASS))) &&
          m.attributeName !== "class");
        if (relevant) scheduleScan();
      });
    }
    observer.observe(document.documentElement, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ["style"]
    });
    scan();
    // Manche CMPs erscheinen erst Sekunden später.
    setTimeout(scan, 1000);
    setTimeout(scan, 3000);
  }

  function stop() {
    if (styleEl) styleEl.remove();
    if (observer) observer.disconnect();
    for (const el of document.querySelectorAll("." + HIDE_CLASS)) {
      el.classList.remove(HIDE_CLASS);
    }
    for (const el of document.querySelectorAll("." + COLLAPSE_CLASS)) {
      el.classList.remove(COLLAPSE_CLASS);
    }
    document.documentElement.classList.remove("cbb-unlock");
    if (document.body) document.body.classList.remove("cbb-unlock");
  }

  function apply(settings) {
    const host = location.hostname;
    const whitelisted = (settings.whitelist || []).includes(host);
    const shouldRun = settings.enabled !== false && !whitelisted;
    const shouldCollapse = settings.collapseAds !== false;
    if (shouldRun === enabled && shouldCollapse === collapseAds &&
        styleEl && styleEl.isConnected) return;
    enabled = shouldRun;
    collapseAds = shouldCollapse;
    if (!collapseAds) {
      for (const el of document.querySelectorAll("." + COLLAPSE_CLASS)) {
        el.classList.remove(COLLAPSE_CLASS);
      }
    }
    if (styleEl) styleEl.textContent = buildCss();
    if (enabled) start(); else stop();
  }

  // Sofort mit CSS starten, Einstellungen danach anwenden. So ist das
  // Banner vor dem ersten Paint weg, falls die Seite nicht deaktiviert ist.
  start();
  chrome.storage.local.get({ enabled: true, whitelist: [], collapseAds: true }, (settings) => {
    if (!chrome.runtime.lastError) apply(settings);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    chrome.storage.local.get({ enabled: true, whitelist: [], collapseAds: true }, (settings) => {
      if (!chrome.runtime.lastError) apply(settings);
    });
  });
  document.addEventListener("DOMContentLoaded", scan, { once: true });
})();
