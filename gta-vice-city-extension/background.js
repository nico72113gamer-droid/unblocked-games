/**
 * background.js — Service worker for GTA: Vice City Chrome Extension
 */

chrome.runtime.onInstalled.addListener(() => {
  console.log("GTA: Vice City Unblocked Extension installed successfully.");
});

// Listener for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "launchWindow") {
    const width = 1280;
    const height = 760;
    const left = Math.round((screen.availWidth - width) / 2);
    const top = Math.round((screen.availHeight - height) / 2);

    chrome.windows.create({
      url: request.url || "https://schoolbros.uk/games/gta-vc/play/?fullscreen=1",
      type: "popup",
      width: width,
      height: height,
      left: left,
      top: top,
      focused: true
    });
    sendResponse({ status: "ok" });
  } else if (request.action === "launchTab") {
    chrome.tabs.create({
      url: request.url || "https://schoolbros.uk/games/gta-vc/"
    });
    sendResponse({ status: "ok" });
  }
  return true;
});
