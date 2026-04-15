importScripts('jszip.min.js');

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.action === 'download') {
    handleDownload(msg.images, msg.timestamp).then(sendResponse);
    return true;
  }
});

// ── Download handler ──────────────────────────────────────────

async function handleDownload(images, timestamp) {
  const zip     = new JSZip();
  let   success = 0;
  let   failed  = 0;

  await Promise.allSettled(
    images.map(async (img, i) => {
      try {
        const res  = await fetch(img.src);
        const blob = await res.blob();
        const ext  = resolveExtension(img.src, blob.type);
        const name = `${timestamp}_${String(i + 1).padStart(3, '0')}.${ext}`;
        zip.file(name, blob);
        success++;
      } catch {
        failed++;
      }
    })
  );

  // Use base64 data URL — avoids blob URL limitations in MV3 service workers
  const base64  = await zip.generateAsync({ type: 'base64' });
  const dataUrl = `data:application/zip;base64,${base64}`;

  await chrome.downloads.download({
    url:      dataUrl,
    filename: `images_${timestamp}.zip`,
    saveAs:   false,
  });

  return { success, failed, total: images.length };
}

// ── Helpers ───────────────────────────────────────────────────

function resolveExtension(url, mimeType) {
  const MIME = {
    'image/jpeg': 'jpg',
    'image/png':  'png',
    'image/webp': 'webp',
    'image/gif':  'gif',
    'image/avif': 'avif',
    'image/svg+xml': 'svg',
  };
  if (MIME[mimeType]) return MIME[mimeType];

  const urlExt = url.split('?')[0].split('.').pop().toLowerCase();
  const VALID  = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'avif'];
  if (VALID.includes(urlExt)) return urlExt === 'jpeg' ? 'jpg' : urlExt;

  return 'jpg';
}
