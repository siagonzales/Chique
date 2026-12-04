// Photo helpers
'use strict';

// Read an image file
async function loadBitmap(file) {
  if (window.createImageBitmap) {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch (e) {
      /* fall through */
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read that image'));
    };
    img.src = url;
  });
}

// Resize and compress a photo (target is under about 260 KB)
async function compressImage(file, maxDim = 900, quality = 0.74) {
  const bmp = await loadBitmap(file);
  const w0 = bmp.width || bmp.naturalWidth,
    h0 = bmp.height || bmp.naturalHeight;
  let q = quality,
    dim = maxDim,
    dataUrl = '';
  for (let i = 0; i < 4; i++) {
    const scale = Math.min(1, dim / Math.max(w0, h0));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w0 * scale));
    c.height = Math.max(1, Math.round(h0 * scale));
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    dataUrl = c.toDataURL('image/jpeg', q);
    if (dataUrl.length * 0.75 < 260000) break;
    q = Math.max(0.5, q - 0.08);
    dim = Math.round(dim * 0.85);
  }
  if (bmp.close) bmp.close();
  return { dataUrl, before: file.size, after: Math.round(dataUrl.length * 0.75) };
}

// Find the main color of a photo
function dominantColor(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const S = 48;
      const c = document.createElement('canvas');
      c.width = c.height = S;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, S, S);
      const px = ctx.getImageData(0, 0, S, S).data;
      const pts = [];
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const i = (y * S + x) * 4;
          if (px[i + 3] < 200) continue;
          const r = px[i],
            g = px[i + 1],
            b = px[i + 2];
          const l = (Math.max(r, g, b) + Math.min(r, g, b)) / 510;
          const dist = Math.hypot(x - S / 2, y - S / 2) / (S / 2);
          let w = 1 + 2 * Math.max(0, 1 - dist);
          if (l > 0.93 || l < 0.06) w *= 0.3;
          pts.push([r, g, b, w]);
        }
      }
      if (!pts.length) return resolve(null);
      const buckets = new Map();
      pts.forEach(([r, g, b, w]) => {
        const k = (r >> 6) * 16 + (g >> 6) * 4 + (b >> 6);
        const e = buckets.get(k) || { w: 0, r: 0, g: 0, b: 0 };
        e.w += w;
        e.r += r * w;
        e.g += g * w;
        e.b += b * w;
        buckets.set(k, e);
      });
      let best = null;
      buckets.forEach((e) => {
        if (!best || e.w > best.w) best = e;
      });
      const c0 = [best.r / best.w, best.g / best.w, best.b / best.w];
      let sw = 0,
        sr = 0,
        sg = 0,
        sb = 0;
      pts.forEach(([r, g, b, w]) => {
        if (Math.hypot(r - c0[0], g - c0[1], b - c0[2]) < 70) {
          sw += w;
          sr += r * w;
          sg += g * w;
          sb += b * w;
        }
      });
      resolve(sw ? rgbToHex(sr / sw, sg / sw, sb / sw) : rgbToHex(...c0));
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}
