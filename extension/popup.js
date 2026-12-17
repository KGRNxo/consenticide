"use strict";
const globalToggle = document.getElementById("global");
const siteToggle = document.getElementById("site");
const hostLabel = document.getElementById("host");
const countLabel = document.getElementById("count");
const collapseToggle = document.getElementById("collapse");
const collapseCountLabel = document.getElementById("collapse-count");
let currentHost = "";

async function init() {
  const settings = await chrome.storage.local.get({ enabled: true, whitelist: [], collapseAds: true });
  globalToggle.checked = settings.enabled !== false;
  collapseToggle.checked = settings.collapseAds !== false;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.url) {
    try { currentHost = new URL(tab.url).hostname; } catch (_) { currentHost = ""; }
  }
  hostLabel.textContent = currentHost || "keine Website";
  siteToggle.checked = currentHost !== "" && !settings.whitelist.includes(currentHost);
  siteToggle.disabled = currentHost === "";
  if (tab && tab.id != null) {
    const response = await chrome.runtime.sendMessage(
      { type: "cbb-get-count", tabId: tab.id }).catch(() => null);
    countLabel.textContent = String(response && response.count ? response.count : 0);
    collapseCountLabel.textContent =
      String(response && response.collapseCount ? response.collapseCount : 0);
  }
}

globalToggle.addEventListener("change", async () => {
  await chrome.storage.local.set({ enabled: globalToggle.checked });
});

siteToggle.addEventListener("change", async () => {
  if (!currentHost) return;
  const settings = await chrome.storage.local.get({ whitelist: [] });
  const whitelist = new Set(settings.whitelist);
  if (siteToggle.checked) whitelist.delete(currentHost);
  else whitelist.add(currentHost);
  await chrome.storage.local.set({ whitelist: [...whitelist] });
});

init();

collapseToggle.addEventListener("change", async () => {
  await chrome.storage.local.set({ collapseAds: collapseToggle.checked });
});
