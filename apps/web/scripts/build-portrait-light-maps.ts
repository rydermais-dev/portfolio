import sharp from 'sharp';
import { join } from 'node:path';

// Rebuild the directional lighting textures when the portrait depth map changes.
const directory = join(import.meta.dir, '../public/images');
const size = 512;
const { data } = await sharp(join(directory, 'hero-portrait-depth.webp'))
  .resize(size, size).greyscale().blur(3).raw().toBuffer({ resolveWithObject: true });
const height = (x: number, y: number) => data[Math.max(0, Math.min(size - 1, y)) * size + Math.max(0, Math.min(size - 1, x))] / 255;
const directions = { left: [-.15,.38], right: [1.15,.38], top: [.5,-.2], bottom: [.5,1.2] } as const;

for (const [name, [lx, ly]] of Object.entries(directions)) {
  const pixels = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const nx = (height(x - 1, y) - height(x + 1, y)) * 12;
    const ny = (height(x, y - 1) - height(x, y + 1)) * 12;
    const normal = Math.hypot(nx, ny, 1);
    const dx = lx - x / size, dy = ly - y / size, dz = .38;
    const light = Math.hypot(dx, dy, dz);
    const diffuse = Math.max(0, (nx * dx + ny * dy + dz) / (normal * light));
    const half = Math.hypot(dx / light, dy / light, dz / light + 1);
    const specular = Math.max(0, (nx * dx / light + ny * dy / light + dz / light + 1) / (normal * half)) ** 12;
    const alpha = Math.min(1, Math.max(0, diffuse - .52) * .7 + specular * .32);
    const i = (y * size + x) * 4;
    pixels[i] = pixels[i + 1] = pixels[i + 2] = 255;
    pixels[i + 3] = Math.round(alpha * 255);
  }
  await sharp(pixels, { raw: { width:size, height:size, channels:4 } })
    .webp({ lossless:true }).toFile(join(directory, `hero-portrait-light-${name}.webp`));
}
