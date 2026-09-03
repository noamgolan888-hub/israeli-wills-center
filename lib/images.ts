import fs from 'node:fs';
import path from 'node:path';

export interface ImageAsset {
  id: string;
  alt: string;
  category: string;
  width: number;
  height: number;
  aspect: number;
  /** Widths actually generated for this asset, ascending. */
  widths: number[];
}

let cache: Map<string, ImageAsset> | null = null;

function load(): Map<string, ImageAsset> {
  if (cache) return cache;
  const file = path.join(process.cwd(), 'content', 'images.json');
  const list = JSON.parse(fs.readFileSync(file, 'utf8')) as ImageAsset[];
  cache = new Map(list.map((i) => [i.id, i]));
  return cache;
}

export const getImage = (id: string): ImageAsset | undefined => load().get(id);
export const getAllImages = (): ImageAsset[] => [...load().values()];

/** Throws at build time rather than shipping a broken <img>. */
export function requireImage(id: string): ImageAsset {
  const asset = getImage(id);
  if (!asset) throw new Error(`Unknown image id "${id}". Run \`npm run images\`.`);
  return asset;
}
