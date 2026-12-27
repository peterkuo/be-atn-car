// Bespoke minimal car profile + percentage badge icon for BE Company Car VAA/ATN.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, cx, cy, hw, hh, r) {
  const dx = Math.max(0, Math.abs(x - cx) - (hw - r));
  const dy = Math.max(0, Math.abs(y - cy) - (hh - r));
  return dx * dx + dy * dy <= r * r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0x345747;
  const fg = 0xf5f3ec;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;

      // Minimalist geometric sedan profile + twin wheels + subtle road baseline
      const lowerBody = inRoundedRect(u, v, 0.50, 0.57, 0.30, 0.085, 0.04);
      const cabin = u >= 0.28 && u <= 0.67 && v >= 0.37 && v <= 0.51 &&
        inRoundedRect(u, v, 0.475, 0.44, 0.195, 0.075, 0.055);
      const wheelL = Math.hypot(u - 0.33, v - 0.655);
      const wheelR = Math.hypot(u - 0.67, v - 0.655);
      const inWheelCutout = wheelL < 0.088 || wheelR < 0.088;
      const inWheelRim = (wheelL < 0.068 && wheelL > 0.032) || (wheelR < 0.068 && wheelR > 0.032);
      const roadLine = Math.abs(v - 0.77) < 0.014 && u >= 0.18 && u <= 0.82;

      const ink = (((lowerBody || cabin) && !inWheelCutout) || inWheelRim || roadLine);
      data.writeUIntBE(ink ? fg : bg, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
