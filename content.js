const MIN_SIZE   = 100;   // px — both width and height must exceed this
const MAX_IMAGES = 100;
const SCROLL_STEP_RATIO = 0.75;   // fraction of viewport per step
const SCROLL_DELAY_MS   = 350;    // wait between scroll steps

// ── Messaging ─────────────────────────────────────────────────

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.action === 'scan') {
    runScan().then(sendResponse);
    return true; // keep port open for async response
  }
});

// ── Main scan flow ────────────────────────────────────────────

async function runScan() {
  sendProgress('scrolling', 0);
  await triggerLazyLoad();

  sendProgress('collecting', 100);
  const images = collectImages();

  return images;
}

// ── Lazy load trigger ─────────────────────────────────────────

async function triggerLazyLoad() {
  const originalY   = window.scrollY;
  const totalHeight = document.documentElement.scrollHeight;
  const viewportH   = window.innerHeight;
  const step        = viewportH * SCROLL_STEP_RATIO;
  let pos = 0;

  while (pos < totalHeight) {
    window.scrollTo({ top: pos, behavior: 'instant' });
    const pct = Math.min(99, Math.round((pos / totalHeight) * 100));
    sendProgress('scrolling', pct);
    await delay(SCROLL_DELAY_MS);
    pos += step;
  }

  // scroll back to origin
  window.scrollTo({ top: originalY, behavior: 'instant' });
  await delay(400);
}

// ── Image collection ──────────────────────────────────────────

function collectImages() {
  const imgs   = document.querySelectorAll('img');
  const seen   = new Set();
  const result = [];

  for (const img of imgs) {
    const src = img.currentSrc || img.src;

    // Skip empty, data URIs (inline icons), and blob URLs
    if (!src || src.startsWith('data:') || src.startsWith('blob:')) continue;

    // Skip duplicates
    if (seen.has(src)) continue;

    // Skip unloaded images (naturalWidth = 0 means not yet decoded)
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (w < MIN_SIZE || h < MIN_SIZE) continue;

    seen.add(src);
    result.push({ src, width: w, height: h });

    if (result.length >= MAX_IMAGES) break;
  }

  return result;
}

// ── Helpers ───────────────────────────────────────────────────

function sendProgress(phase, pct) {
  chrome.runtime.sendMessage({ action: 'scanProgress', phase, pct }).catch(() => {});
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}
