// Selektoren gängiger Consent-Management-Plattformen (CMP).
// Diese Datei ist die pflegbare Liste: neue Banner hier ergänzen.
// Kein Selektor klickt etwas an, alle dienen nur dem Ausblenden.
"use strict";
globalThis.CBB_SELECTORS = [
  // OneTrust
  "#onetrust-consent-sdk", "#onetrust-banner-sdk", "#onetrust-pc-sdk",
  ".onetrust-pc-dark-filter", "#ot-sdk-btn-floating",
  // Cookiebot
  "#CybotCookiebotDialog", "#CybotCookiebotDialogBodyUnderlay",
  "#CookiebotWidget", ".CybotCookiebotDialogActive",
  // Usercentrics
  "#usercentrics-root", "#usercentrics-cmp-ui", "uc-cmp-ui",
  "[data-testid='uc-default-wall']", ".uc-banner",
  // Sourcepoint
  "div[id^='sp_message_container']", ".sp_message_container",
  "iframe[id^='sp_message_iframe']", "[id^='sp_message_container_']",
  // Didomi
  "#didomi-host", "#didomi-notice", ".didomi-popup-container",
  "#didomi-popup", ".didomi-notice-banner",
  // Quantcast / IAB TCF
  ".qc-cmp2-container", "#qc-cmp2-container", ".qc-cmp2-summary-buttons",
  "#iab-consent-dialog", ".iab-consent-dialog",
  // TrustArc
  "#truste-consent-track", "#truste-consent-content", ".truste_overlay",
  "#consent_blackbar", "#truste-consent-button",
  // Google Funding Choices / AdSense
  ".fc-consent-root", ".fc-dialog-overlay", ".fc-dialog-container",
  "div[class^='fc-'][class*='consent']",
  // Borlabs Cookie (WordPress)
  "#BorlabsCookieBox", ".BorlabsCookie", "#borlabs-cookie",
  // Complianz (WordPress)
  "#cmplz-cookiebanner-container", ".cmplz-cookiebanner",
  ".cmplz-manage-consent-container",
  // CookieYes / Cookie Law Info
  ".cky-consent-container", ".cky-overlay", "#cky-consent",
  "#cookie-law-info-bar", ".cli-modal-backdrop", "#cliSettingsPopup",
  // Osano
  ".osano-cm-window", ".osano-cm-dialog", ".osano-cm-widget",
  // Klaro
  ".klaro .cookie-modal", ".klaro .cookie-notice", "#klaro",
  // consentmanager.net
  "#cmpbox", "#cmpbox2", ".cmpbox", "#cmpwrapper", ".cmpboxBG",
  // etracker
  "#et-consent-wrapper", ".et-consent",
  // CCM19
  "#ccm-widget", ".ccm-root", "[id^='ccm-']",
  // Real Cookie Banner (WordPress)
  ".rcb-banner", "#real-cookie-banner", ".real-cookie-banner",
  // Weitere verbreitete CMPs und Plugins
  "#cookieConsent", "#cookie-consent", ".cookie-consent",
  "#cookieBanner", "#cookie-banner", ".cookie-banner",
  "#cookieNotice", "#cookie-notice", ".cookie-notice",
  "#cookieBar", ".cookie-bar", "#cookiebar", ".cookiebar",
  "#gdpr-banner", ".gdpr-banner", "#gdpr-consent", ".gdpr-consent",
  "#privacy-banner", ".privacy-banner", "#consent-banner", ".consent-banner",
  "#consent-dialog", ".consent-dialog", "#consent-popup", ".consent-popup",
  "#cookie-popup", ".cookie-popup", "#cookie-modal", ".cookie-modal",
  "#cookie-overlay", ".cookie-overlay", "#consent-overlay", ".consent-overlay",
  "#eu-cookie", ".eu-cookie", "#eupopup", ".eupopup-container",
  ".cc-window", ".cc-banner", ".cc-overlay", // Cookie Consent (Osano/insites)
  "#termly-code-snippet-support", ".termly-consent-banner",
  "#iubenda-cs-banner", ".iubenda-cs-container", // iubenda
  "#axeptio_overlay", "#axeptio_main_button", // Axeptio
  ".tarteaucitronRoot", "#tarteaucitronAlertBig", // tarteaucitron
  "#cookiescript_injected", "#cookiescript_badge", // CookieScript
  ".hs-cookie-notification-position-bottom", "#hs-eu-cookie-confirmation", // HubSpot
  ".wpcc-container", ".wpcc-banner", // WP Cookie Consent
  "#moove_gdpr_cookie_info_bar", "#moove_gdpr_cookie_modal", // Moove GDPR
  ".pum-overlay[data-cookie]", "#gdpr-cookie-message",
  ".cookie-notice-container", "#cn-notice-text", "#cookie-notice",
  ".js-cookie-consent", "#js-cookie-consent",
  "[data-cookie-consent]", "[data-consent-banner]",
  "[aria-label*='cookie' i][role='dialog']",
  "[aria-label*='consent' i][role='dialog']",
  "[aria-label*='Einwilligung' i][role='dialog']",
  "[aria-describedby*='cookie' i][role='alertdialog']"
];

// Gezielte Werbe-Container, deren Leerflächen eingeklappt werden.
// Keine pauschalen Muster wie [class*="ad"], die "download" oder "header" treffen.
globalThis.CBB_AD_SELECTORS = [
  "[id^='div-gpt-ad']", "ins.adsbygoogle", ".adsbygoogle",
  ".ad-container", ".ad-slot", ".ad-wrapper", ".ad-banner", ".ad-box",
  ".adunit", ".ad-unit", "[data-ad-slot]", "[data-ad-client]",
  ".werbung-container", ".werbe-container", ".anzeige-container",
  ".werbung", ".anzeige", "#werbung", "#anzeige",
  ".taboola", "[id^='taboola-']", ".trc_related_container",
  ".outbrain", "[data-widget-id][class*='outbrain']", ".OUTBRAIN",
  ".mgid", "[id^='mgid-']", ".revcontent", "[data-revcontent]",
  "iframe[src*='doubleclick.net']", "iframe[src*='googlesyndication']",
  "iframe[id^='google_ads_iframe']", "[id^='google_ads_iframe']",
  ".dfp-ad", ".gpt-ad", ".ad-placeholder", ".advertisement",
  ".advertising", "[aria-label='Werbung']", "[aria-label='Advertisement']"
];
