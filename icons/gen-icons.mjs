// Gera os PNGs do TimeX a partir dos SVGs (usa sharp).
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = dirname(fileURLToPath(import.meta.url));
const std = readFileSync(join(dir, 'timex-icon.svg'));
const mask = readFileSync(join(dir, 'timex-maskable.svg'));

const jobs = [
  { src: std,  size: 192, out: 'icon-192.png' },
  { src: std,  size: 512, out: 'icon-512.png' },
  { src: mask, size: 512, out: 'icon-maskable-512.png' },
  { src: std,  size: 180, out: 'apple-touch-icon.png' }, // iOS
];

for (const j of jobs) {
  await sharp(j.src, { density: 384 })
    .resize(j.size, j.size)
    .png()
    .toFile(join(dir, j.out));
  console.log('ok', j.out, j.size + 'px');
}
