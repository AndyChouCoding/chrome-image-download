# Image Harvester — Chrome Extension

A Chrome extension that scans any webpage for images, auto-triggers lazy loading, and batch downloads everything as a timestamped ZIP file.

---

## Features

- **Auto lazy load** — scrolls the page to trigger lazy-loaded images before scanning
- **Smart filtering** — skips images smaller than 100×100 px (icons, spacers, thumbnails)
- **Deduplication** — same URL is never downloaded twice
- **100-image cap** — takes the first 100 qualifying images
- **Batch ZIP download** — all images packed into one ZIP with a single click
- **Timestamp naming** — files named `YYYYMMDD_HHMMSS_NNN.ext` for easy sorting
- **Preview grid** — 4-column thumbnail grid in popup; click any thumbnail to open full image
- **Progress bar** — real-time scroll progress during lazy load phase
- **CORS-safe** — images that can't be fetched are silently skipped without breaking the batch

---

## Installation (Local / Development)

> No Chrome Web Store account needed.

1. Clone or download this repository
   ```bash
   git clone https://github.com/AndyChouCoding/chrome-image-download.git
   ```

2. Open Chrome and navigate to
   ```
   chrome://extensions/
   ```

3. Enable **Developer mode** (toggle in the top-right corner)

4. Click **Load unpacked** and select the project folder

5. The Image Harvester icon will appear in your Chrome toolbar

---

## Usage

1. Navigate to any webpage
2. Click the **Image Harvester** icon in the toolbar
3. Click **Scan Page**
   - The extension scrolls the page to the bottom (triggering lazy-loaded images)
   - Progress is shown in real time
   - The page scrolls back to your original position when done
4. A grid of found images appears in the popup
   - Click any thumbnail to preview the original image in a new tab
5. Click **Download ZIP** to download all images as a single ZIP file

---

## Output Format

```
images_20260415_134523.zip
  ├── 20260415_134523_001.jpg
  ├── 20260415_134523_002.png
  ├── 20260415_134523_003.webp
  └── ...
```

Timestamp format: `YYYYMMDD_HHMMSS`

---

## How It Works

```
User clicks Scan
  → content.js scrolls page (SCROLL_STEP = 75% viewport, 350ms delay)
  → collects all <img> with naturalWidth/Height ≥ 100px
  → deduplicates URLs, caps at 100
  → returns list to popup

User clicks Download ZIP
  → background.js fetches each image (host_permissions bypass CORS)
  → JSZip packs all blobs
  → base64 data URL passed to chrome.downloads API
  → ZIP saved to default Downloads folder
```

---

## Limitations

| Case | Behavior |
|------|----------|
| `chrome://` or extension pages | Cannot scan (Chrome security restriction) |
| CSS `background-image` | Not captured (only `<img>` tags) |
| `<canvas>` / `<video>` frames | Not captured |
| Cross-origin images blocked by server | Silently skipped in ZIP |
| Images inside `<iframe>` | Not captured (cross-origin restriction) |
| Images > 100 found | Only first 100 are taken |

---

## Project Structure

```
chrome-image-harvester/
├── manifest.json     # Extension config (Manifest V3)
├── background.js     # Service worker: fetch images + ZIP creation
├── content.js        # Lazy load trigger + image collection
├── popup.html        # Thumbnail grid UI
├── popup.js          # Popup logic and state management
└── jszip.min.js      # Bundled JSZip 3.10.1 (no CDN dependency)
```

---

## Tech Stack

- **Manifest V3** Chrome Extension API
- **chrome.scripting** + **content scripts** for page interaction
- **JSZip 3.10.1** for ZIP creation
- **chrome.downloads** API for file saving
- No build step, no external dependencies at runtime

---

## Browser Compatibility

| Browser | Support |
|---------|---------|
| Chrome 95+ | ✅ Full support |
| Edge 95+ | ✅ Full support (Chromium-based) |
| Firefox | ❌ Manifest V3 differences |
| Safari | ❌ Not supported |

---

## Git Workflow

This project uses **Gitflow**:

- `main` — stable releases (tagged)
- `develop` — integration branch
- `feature/*` — individual features

---

## License

MIT
