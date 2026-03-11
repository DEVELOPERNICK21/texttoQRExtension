/**
 * Text to QR - Popup logic
 * Reads selection, applies format, generates QR, handles copy/download.
 */

const MAX_QR_BYTES = 2953; // QR alphanumeric capacity
const DEFAULT_OPTIONS = {
  format: "auto",
  size: 256,
  colorDark: "#000000",
  colorLight: "#ffffff",
};

let qrInstance = null;
let dataUrl = null;

async function getSelectedText() {
  return new Promise((resolve) => {
    chrome.storage.session.get(["selectedText"], (result) => {
      resolve((result.selectedText || "").trim());
    });
  });
}

async function getOptions() {
  return new Promise((resolve) => {
    chrome.storage.local.get(["options"], (result) => {
      resolve({ ...DEFAULT_OPTIONS, ...result.options });
    });
  });
}

function transformText(text, format) {
  if (!text) return "";
  const trimmed = text.trim();
  if (format === "plain") return trimmed;

  // Auto-detect: URL, WiFi, vCard-like
  if (format === "auto") {
    if (/^https?:\/\/\S+$/i.test(trimmed)) return trimmed;
    if (/^WIFI:/i.test(trimmed)) return trimmed;
    if (/^BEGIN:VCARD/i.test(trimmed)) return trimmed;
    return trimmed;
  }

  return trimmed;
}

function showError(msg) {
  const el = document.getElementById("error");
  const msgEl = document.getElementById("errorMessage");
  msgEl.textContent = msg;
  el.classList.remove("hidden");
  document.getElementById("content").classList.add("hidden");
  document.getElementById("empty").classList.add("hidden");
}

function showEmpty() {
  document.getElementById("error").classList.add("hidden");
  document.getElementById("content").classList.add("hidden");
  document.getElementById("empty").classList.remove("hidden");
}

function showContent() {
  document.getElementById("error").classList.add("hidden");
  document.getElementById("empty").classList.add("hidden");
  document.getElementById("content").classList.remove("hidden");
}

function truncatePreview(text, maxLen = 50) {
  if (!text) return "";
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 3) + "…";
}

async function generateQR(text, options) {
  const container = document.getElementById("qrContainer");
  container.innerHTML = "";

  const toEncode = transformText(text, options.format);
  if (!toEncode) {
    showEmpty();
    return;
  }

  const byteLength = new TextEncoder().encode(toEncode).length;
  if (byteLength > MAX_QR_BYTES) {
    showError(`Text is too long (${byteLength} bytes). QR codes support up to ~${MAX_QR_BYTES} bytes.`);
    return;
  }

  try {
    qrInstance = new QRCode(container, {
      text: toEncode,
      width: options.size,
      height: options.size,
      colorDark: options.colorDark,
      colorLight: options.colorLight,
      correctLevel: QRCode.CorrectLevel.M,
    });

    // Wait for canvas to be ready (makeImage is async in some browsers)
    await new Promise((r) => setTimeout(r, 100));

    dataUrl = qrInstance.getDataURL ? qrInstance.getDataURL() : null;
    if (!dataUrl) {
      const canvas = container.querySelector("canvas");
      if (canvas) dataUrl = canvas.toDataURL("image/png");
    }

    document.getElementById("preview").textContent = truncatePreview(toEncode);
    showContent();
  } catch (err) {
    showError(err.message || "Failed to generate QR code.");
  }
}

async function copyToClipboard() {
  if (!dataUrl) return;
  try {
    const blob = await (await fetch(dataUrl)).blob();
    await navigator.clipboard.write([
      new ClipboardItem({ "image/png": blob }),
    ]);
    const btn = document.getElementById("copy");
    const orig = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(() => (btn.textContent = orig), 1500);
  } catch (err) {
    console.error("Copy failed:", err);
  }
}

function downloadPNG() {
  if (!dataUrl) return;
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = "qrcode.png";
  a.click();
}

async function init() {
  const text = await getSelectedText();
  const options = await getOptions();

  if (!text) {
    showEmpty();
    return;
  }

  await generateQR(text, options);
}

document.getElementById("copy").addEventListener("click", copyToClipboard);
document.getElementById("download").addEventListener("click", downloadPNG);

init();
