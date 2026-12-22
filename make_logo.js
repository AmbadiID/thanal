const fs = require('fs');
const zlib = require('zlib');

// 512x512 High-Quality PNG Logo with Rose-Orange Gradient, White Circle, Green Leaf & Red Heart
const w = 512, h = 512;
const raw = Buffer.alloc((w * 4 + 1) * h);

for (let y = 0; y < h; y++) {
  const rowStart = y * (w * 4 + 1);
  raw[rowStart] = 0;
  for (let x = 0; x < w; x++) {
    const idx = rowStart + 1 + x * 4;
    // Rounded corners mask
    const rCorner = 110;
    let inside = true;
    if (x < rCorner && y < rCorner && Math.hypot(x - rCorner, y - rCorner) > rCorner) inside = false;
    if (x > w - rCorner && y < rCorner && Math.hypot(x - (w - rCorner), y - rCorner) > rCorner) inside = false;
    if (x < rCorner && y > h - rCorner && Math.hypot(x - rCorner, y - (h - rCorner)) > rCorner) inside = false;
    if (x > w - rCorner && y > h - rCorner && Math.hypot(x - (w - rCorner), y - (h - rCorner)) > rCorner) inside = false;

    if (!inside) {
      raw[idx] = 0; raw[idx + 1] = 0; raw[idx + 2] = 0; raw[idx + 3] = 0;
      continue;
    }

    // Rose (#f43f5e) to Orange (#fb923c) Gradient
    let r = Math.round(244 + (251 - 244) * (x / w));
    let g = Math.round(63 + (146 - 63) * (y / h));
    let b = Math.round(94 + (60 - 94) * (x / w));

    // White Center Circle
    const dx = x - 256, dy = y - 245;
    if (dx * dx + dy * dy <= 145 * 145) {
      r = 255; g = 255; b = 255;

      // Emerald Leaf (തണൽ ഇല)
      const lx = (dx + 28) / 55, ly = (dy + 10) / 85;
      if (lx * lx + ly * ly <= 1 && (lx + ly) < 0.8) {
        r = 5; g = 150; b = 105;
      }

      // Rose Heart (സ്നേഹത്തിന്റെ ഹൃദയം)
      const hx = (dx - 35) / 48, hy = -(dy - 15) / 48;
      const heartEq = Math.pow(hx * hx + hy * hy - 1, 3) - hx * hx * Math.pow(hy, 3);
      if (heartEq <= 0) {
        r = 225; g = 29; b = 72;
      }
    }

    raw[idx] = r; raw[idx + 1] = g; raw[idx + 2] = b; raw[idx + 3] = 255;
  }
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const name = Buffer.from(type);
  const crc = Buffer.alloc(4);
  let c = 0xffffffff;
  for (const byte of Buffer.concat([name, data])) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crc.writeUInt32BE((c ^ 0xffffffff) >>> 0, 0);
  return Buffer.concat([len, name, data, crc]);
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
ihdr[8] = 8; ihdr[9] = 6;

const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(raw)),
  chunk('IEND', Buffer.alloc(0))
]);

fs.writeFileSync('public/logo.png', png);
console.log('Thanal PNG Logo Ready!');
