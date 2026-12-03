import { resolve, sep } from 'node:path';
import sharp from 'sharp';

const publicDirectory = resolve('public');
const cache = new Map<string, Promise<string | null>>();

/** A tiny still preserves a capture's colours without downloading/decoding its animation as a backdrop. */
export function ambientImage(source: string): Promise<string | null> {
  if (!source.startsWith('/') || source.startsWith('//')) return Promise.resolve(null);
  let path: string;
  try {
    path = resolve(publicDirectory, `.${decodeURIComponent(new URL(source, 'https://local.invalid').pathname)}`);
  } catch {
    return Promise.resolve(null);
  }
  if (!path.startsWith(`${publicDirectory}${sep}`)) return Promise.resolve(null);
  let result = cache.get(path);
  if (!result) {
    result = sharp(path, { animated: false })
      .resize({ width: 96, withoutEnlargement: true })
      .webp({ quality: 45 })
      .toBuffer()
      .then((buffer) => `data:image/webp;base64,${buffer.toString('base64')}`)
      .catch(() => null);
    cache.set(path, result);
  }
  return result;
}
