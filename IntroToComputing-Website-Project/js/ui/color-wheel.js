// Color wheel picker
'use strict';

// Create a color wheel inside the given element
function createColorWheel(host, { color = '#d9a5b3', onChange } = {}) {
  host.innerHTML = `
    <div class="wheel-wrap"><canvas width="220" height="220" aria-label="Colour wheel. Drag to choose a colour." role="img"></canvas></div>
    <div class="wheel-side">
      <div class="wheel-preview"><span class="swatch-big" data-sw></span>
        <div><div class="wheel-name" data-name></div>
        <input class="input hex" data-hex maxlength="7" spellcheck="false" aria-label="Hex colour code"></div></div>
      <label class="range-label"><span>Lightness</span>
        <input type="range" min="6" max="96" value="50" data-light aria-label="Lightness"></label>
      <div class="presets" data-presets></div>
      <slot-extra></slot-extra>
    </div>`;

  // Wheel canvas and controls
  const canvas = $('canvas', host),
    ctx = canvas.getContext('2d');
  const S = canvas.width,
    R = S / 2;
  const light = $('[data-light]', host),
    hexIn = $('[data-hex]', host);
  // Current color (hue, saturation, lightness)
  const st = { h: 340, s: 0.4, l: 0.7 };
  let cache = { l: -1, c: null };

  // Draw the wheel image for a lightness (cached)
  function wheelBitmap(l) {
    if (cache.l === l) return cache.c;
    const off = document.createElement('canvas');
    off.width = off.height = S;
    const octx = off.getContext('2d');
    const img = octx.createImageData(S, S),
      d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - R,
          dy = y + 0.5 - R,
          dist = Math.hypot(dx, dy),
          i = (y * S + x) * 4;
        if (dist > R - 1) continue;
        let h = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (h < 0) h += 360;
        const [r, g, b] = hslToRgb(h, Math.min(1, dist / (R - 4)), l / 100);
        d[i] = r;
        d[i + 1] = g;
        d[i + 2] = b;
        d[i + 3] = dist > R - 2 ? Math.round(255 * (R - 1 - dist)) : 255;
      }
    }
    octx.putImageData(img, 0, 0);
    cache = { l, c: off };
    return off;
  }

  // Draw the wheel and the picker dot
  function draw() {
    ctx.clearRect(0, 0, S, S);
    ctx.drawImage(wheelBitmap(Math.round(st.l * 100)), 0, 0);
    const a = (st.h * Math.PI) / 180,
      rr = Math.min(1, st.s) * (R - 4);
    const x = R + Math.cos(a) * rr,
      y = R + Math.sin(a) * rr;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fillStyle = hslToHex(st.h, st.s, st.l);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 11.5, 0, Math.PI * 2);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(0,0,0,.45)';
    ctx.stroke();
  }
  // Current color as hex
  const current = () => hslToHex(st.h, st.s, st.l);
  // Update the preview, name, hex box and slider
  function sync(fromUser) {
    const hex = current();
    $('[data-sw]', host).style.background = hex;
    $('[data-name]', host).textContent = colorName(hex);
    if (document.activeElement !== hexIn) hexIn.value = hex;
    light.value = Math.round(st.l * 100);
    draw();
    if (fromUser && onChange) onChange(hex);
  }
  // Set the color from a hex code
  function setHex(hex, fromUser) {
    const [h, s, l] = hexToHsl(hex);
    st.l = l;
    st.s = s;
    if (s > 0.001) st.h = h;
    sync(fromUser);
  }
  // Pick a color from a pointer position
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * S - R,
      y = ((e.clientY - r.top) / r.height) * S - R;
    let h = (Math.atan2(y, x) * 180) / Math.PI;
    if (h < 0) h += 360;
    st.h = h;
    st.s = Math.min(1, Math.hypot(x, y) / (R - 4));
    sync(true);
  }
  // Mouse and touch dragging
  let dragging = false;
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    canvas.setPointerCapture(e.pointerId);
    pick(e);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (dragging) pick(e);
  });
  canvas.addEventListener('pointerup', () => {
    dragging = false;
  });
  canvas.addEventListener('pointercancel', () => {
    dragging = false;
  });
  // Lightness slider and hex box
  light.addEventListener('input', () => {
    st.l = light.value / 100;
    sync(true);
  });
  hexIn.addEventListener('input', () => {
    let v = hexIn.value.trim();
    if (v && v[0] !== '#') v = '#' + v;
    if (/^#[0-9a-f]{6}$/i.test(v)) setHex(v.toLowerCase(), true);
  });
  hexIn.addEventListener('blur', () => {
    hexIn.value = current();
  });

  // Preset color circles
  const presets = [
    '#222222',
    '#f7f7f7',
    '#9a9a9a',
    '#dcc7a1',
    '#7b5237',
    '#d23b3b',
    '#ef8a2f',
    '#f2cf3d',
    '#4c9a56',
    '#2e9a9a',
    '#3d7fd6',
    '#1f2f5c',
    '#8a56c4',
    '#ee8fb3',
  ];
  $('[data-presets]', host).innerHTML = presets
    .map(
      (p) =>
        `<button type="button" class="preset" style="background:${p}" data-preset="${p}" aria-label="${colorName(p)}" title="${colorName(p)}"></button>`,
    )
    .join('');
  $('[data-presets]', host).addEventListener('click', (e) => {
    const b = e.target.closest('[data-preset]');
    if (b) setHex(b.dataset.preset, true);
  });

  // Show the starting color
  setHex(color, false);
  // Functions the form can use
  return { get: current, set: (hex) => setHex(hex, false), slot: $('slot-extra', host) };
}
