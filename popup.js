let scannedImages = [];

const badge        = document.getElementById('badge');
const statusText   = document.getElementById('status-text');
const progressTrack = document.getElementById('progress-track');
const progressFill = document.getElementById('progress-fill');
const grid         = document.getElementById('grid');
const empty        = document.getElementById('empty');
const scanBtn      = document.getElementById('scanBtn');
const downloadBtn  = document.getElementById('downloadBtn');

// ── Progress messages from content script ────────────────────

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action !== 'scanProgress') return;

  progressTrack.style.display = 'block';
  progressFill.style.width    = msg.pct + '%';

  if (msg.phase === 'scrolling') {
    statusText.textContent = `正在滾動頁面觸發 lazy load… ${msg.pct}%`;
  } else if (msg.phase === 'collecting') {
    statusText.textContent = '正在收集圖片…';
  }
});

// ── Scan ─────────────────────────────────────────────────────

scanBtn.addEventListener('click', async () => {
  setScanState('scanning');

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  try {
    const images = await chrome.tabs.sendMessage(tab.id, { action: 'scan' });
    scannedImages = images || [];
    renderResults(scannedImages);
  } catch (err) {
    setStatus('無法掃描此頁面（請確認非 chrome:// 頁面）', false);
    setScanState('idle');
  }
});

// ── Download ──────────────────────────────────────────────────

downloadBtn.addEventListener('click', async () => {
  if (!scannedImages.length) return;

  setScanState('downloading');

  const timestamp = formatTimestamp(new Date());

  const result = await chrome.runtime.sendMessage({
    action:    'download',
    images:    scannedImages,
    timestamp,
  });

  if (result?.success !== undefined) {
    setStatus(`完成！成功 ${result.success} 張，失敗 ${result.failed} 張`, true);
  }

  setScanState('done');
});

// ── Render grid ───────────────────────────────────────────────

function renderResults(images) {
  grid.innerHTML  = '';
  progressTrack.style.display = 'none';
  progressFill.style.width    = '0%';

  if (!images.length) {
    grid.style.display  = 'none';
    empty.style.display = 'flex';
    badge.textContent   = '0 images';
    badge.classList.remove('has-images');
    setStatus('掃描完成，找不到符合條件的圖片', false);
    setScanState('idle');
    return;
  }

  grid.style.display  = 'grid';
  empty.style.display = 'none';

  images.forEach((img) => {
    const thumb = document.createElement('div');
    thumb.className = 'thumb';
    thumb.title     = `${img.width} × ${img.height}`;

    const el  = document.createElement('img');
    el.src    = img.src;
    el.loading = 'lazy';

    const dim = document.createElement('div');
    dim.className   = 'dim';
    dim.textContent = `${img.width}×${img.height}`;

    thumb.appendChild(el);
    thumb.appendChild(dim);
    thumb.addEventListener('click', () => chrome.tabs.create({ url: img.src }));
    grid.appendChild(thumb);
  });

  const capped = images.length === 100 ? '100 (上限)' : `${images.length}`;
  badge.textContent = `${capped} images`;
  badge.classList.add('has-images');
  setStatus(`找到 ${images.length} 張圖片，點縮圖可預覽`, true);
  setScanState('done');
}

// ── UI helpers ────────────────────────────────────────────────

function setScanState(state) {
  switch (state) {
    case 'scanning':
      scanBtn.disabled     = true;
      downloadBtn.disabled = true;
      scanBtn.textContent  = 'Scanning…';
      break;
    case 'downloading':
      downloadBtn.disabled    = true;
      downloadBtn.textContent = 'Packing…';
      break;
    case 'done':
      scanBtn.disabled        = false;
      scanBtn.textContent     = 'Re-scan';
      downloadBtn.disabled    = !scannedImages.length;
      downloadBtn.textContent = 'Download ZIP';
      break;
    case 'idle':
      scanBtn.disabled        = false;
      scanBtn.textContent     = 'Scan Page';
      downloadBtn.disabled    = true;
      downloadBtn.textContent = 'Download ZIP';
      break;
  }
}

function setStatus(text, active) {
  statusText.textContent = text;
  statusText.style.color = active ? '#a1a1aa' : '#52525b';
}

// ── Timestamp ─────────────────────────────────────────────────

function formatTimestamp(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}
