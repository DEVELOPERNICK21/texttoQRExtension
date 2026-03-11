# Text to QR

A browser extension that turns selected text into a QR code. Select → right-click → Create QR Code.

**Works in:** Chrome, Edge, Brave, Firefox (Manifest V3)

## How to use

1. Select any text on a webpage (URL, WiFi credentials, contact info, plain text)
2. Right-click → **Create QR Code**
3. A popup opens with the generated QR code
4. **Copy** (image to clipboard) or **Download** (PNG file)

## Features

- **Zero friction** — No signup, no accounts, no tracking
- **Client-side only** — QR codes generated locally, nothing leaves your browser
- **Smart format** — Auto-detects URLs, WiFi strings, vCards; encodes as-is otherwise
- **Customizable** — Size (192/256/320px), colors (dark/light modules)
- **Copy & download** — One-click copy to clipboard or save as PNG

## Install (development)

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this folder

## Settings

Click the ⚙ icon in the popup, or open the extension options from the extensions page.

- **Format:** Auto-detect (default) or plain text
- **Size:** Small (192px), Medium (256px), Large (320px)
- **Colors:** Dark and light module colors (hex)

## Permissions

- `contextMenus` — Add "Create QR Code" to right-click menu
- `activeTab` — Access current tab (minimal)
- `storage` — Save settings and pass selected text to popup

No network requests. No analytics. No data collection.
