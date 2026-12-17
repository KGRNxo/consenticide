// Zähler ausgeblendeter Banner je Tab. Keine Telemetrie, nichts verlässt den Browser.
"use strict";
const counts = new Map();

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "cbb-count" && sender.tab && sender.tab.id != null) {
    const previous = counts.get(sender.tab.id) || { count: 0, collapseCount: 0 };
    counts.set(sender.tab.id, {
      count: Math.max(previous.count, message.count || 0),
      collapseCount: Math.max(previous.collapseCount, message.collapseCount || 0)
    });
  }
  if (message.type === "cbb-get-count") {
    const entry = counts.get(message.tabId) || { count: 0, collapseCount: 0 };
    sendResponse(entry);
  }
  return false;
});

chrome.tabs.onRemoved.addListener((tabId) => counts.delete(tabId));
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === "loading") counts.delete(tabId);
});
