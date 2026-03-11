/**
 * Text to QR - Background service worker
 * Opens popup window with selected text for QR generation.
 */

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "generateQR",
    title: "Create QR Code",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== "generateQR") return;

  const text = (info.selectionText || "").trim();
  if (!text) return;

  // Store in session, then open popup window (more reliable than action.openPopup)
  chrome.storage.session.set({ selectedText: text }, () => {
    chrome.windows.create({
      url: chrome.runtime.getURL("popup.html"),
      type: "popup",
      width: 420,
      height: 560,
    });
  });
});
