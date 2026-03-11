/**
 * Text to QR - Options page
 */

const DEFAULT_OPTIONS = {
  format: "auto",
  size: 256,
  colorDark: "#000000",
  colorLight: "#ffffff",
};

function showStatus(msg, duration = 2000) {
  const el = document.getElementById("status");
  el.textContent = msg;
  if (duration) setTimeout(() => (el.textContent = ""), duration);
}

function loadOptions() {
  chrome.storage.local.get(["options"], (result) => {
    const opts = { ...DEFAULT_OPTIONS, ...result.options };

    document.querySelector(`input[name="format"][value="${opts.format}"]`).checked = true;
    document.querySelector(`input[name="size"][value="${String(opts.size)}"]`).checked = true;
    document.getElementById("colorDark").value = opts.colorDark;
    document.getElementById("colorDarkHex").value = opts.colorDark;
    document.getElementById("colorLight").value = opts.colorLight;
    document.getElementById("colorLightHex").value = opts.colorLight;
  });
}

function saveOptions() {
  const format = document.querySelector('input[name="format"]:checked').value;
  const size = parseInt(document.querySelector('input[name="size"]:checked').value, 10);
  const colorDark = document.getElementById("colorDarkHex").value || "#000000";
  const colorLight = document.getElementById("colorLightHex").value || "#ffffff";

  const options = {
    format,
    size,
    colorDark: /^#[0-9a-fA-F]{6}$/.test(colorDark) ? colorDark : "#000000",
    colorLight: /^#[0-9a-fA-F]{6}$/.test(colorLight) ? colorLight : "#ffffff",
  };

  chrome.storage.local.set({ options }, () => {
    document.getElementById("colorDark").value = options.colorDark;
    document.getElementById("colorLight").value = options.colorLight;
    showStatus("Settings saved.");
  });
}

function resetOptions() {
  chrome.storage.local.set({ options: DEFAULT_OPTIONS }, () => {
    loadOptions();
    showStatus("Reset to defaults.");
  });
}

// Sync color picker with hex input
document.getElementById("colorDark").addEventListener("input", (e) => {
  document.getElementById("colorDarkHex").value = e.target.value;
});
document.getElementById("colorLight").addEventListener("input", (e) => {
  document.getElementById("colorLightHex").value = e.target.value;
});

document.getElementById("colorDarkHex").addEventListener("input", (e) => {
  const v = e.target.value;
  if (/^#[0-9a-fA-F]{6}$/.test(v)) document.getElementById("colorDark").value = v;
});
document.getElementById("colorLightHex").addEventListener("input", (e) => {
  const v = e.target.value;
  if (/^#[0-9a-fA-F]{6}$/.test(v)) document.getElementById("colorLight").value = v;
});

document.getElementById("save").addEventListener("click", saveOptions);
document.getElementById("reset").addEventListener("click", resetOptions);

loadOptions();
