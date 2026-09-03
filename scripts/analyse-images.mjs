// Diagnostic pass over the supplied photo pack. The images were cut from
// contact sheets, so most carry white padding, baked-in rounded corners and a
// sliver of the neighbouring frame. This reports the real content bounds and
// any interior white gutters so the crops in build-images.mjs are measured
// rather than guessed. Run: node scripts/analyse-images.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC = path.join(process.cwd(), 'content', 'source', 'images');
const WHITE = 236; // a pixel at/above this on every channel counts as padding

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return walk(p);
    return /\.(jpe?g|png)$/i.test(e.name) ? [p] : [];
  });
}

/** Fraction of non-white pixels per column and per row. */
function profiles(data, width, height, channels) {
  const cols = new Float64Array(width);
  const rows = new Float64Array(height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;
      const ink = data[i] < WHITE || data[i + 1] < WHITE || data[i + 2] < WHITE;
      if (ink) { cols[x] += 1; rows[y] += 1; }
    }
  }
  for (let x = 0; x < width; x++) cols[x] /= height;
  for (let y = 0; y < height; y++) rows[y] /= width;
  return { cols, rows };
}

/** Contiguous runs where the profile stays below `t`. */
function gaps(profile, t, minRun) {
  const out = [];
  let start = -1;
  for (let i = 0; i < profile.length; i++) {
    const empty = profile[i] < t;
    if (empty && start < 0) start = i;
    if ((!empty || i === profile.length - 1) && start >= 0) {
      const end = empty ? i : i - 1;
      if (end - start + 1 >= minRun) out.push([start, end]);
      start = -1;
    }
  }
  return out;
}

const files = walk(SRC).filter((f) => !/00_|09_/.test(f));
for (const file of files) {
  const img = sharp(file);
  const meta = await img.metadata();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { cols, rows } = profiles(data, info.width, info.height, info.channels);

  const colGaps = gaps(cols, 0.08, Math.max(4, Math.round(info.width * 0.012)));
  const rowGaps = gaps(rows, 0.08, Math.max(4, Math.round(info.height * 0.012)));
  const interior = colGaps.filter(([s, e]) => s > info.width * 0.06 && e < info.width * 0.94);

  const left = colGaps.find(([s]) => s === 0)?.[1] ?? -1;
  const right = colGaps.find(([, e]) => e === info.width - 1)?.[0] ?? info.width;
  const top = rowGaps.find(([s]) => s === 0)?.[1] ?? -1;
  const bottom = rowGaps.find(([, e]) => e === info.height - 1)?.[0] ?? info.height;

  const rel = path.relative(SRC, file).replace(/\\/g, '/');
  const panels = interior.length ? ` panels=${interior.length + 1} gutters=${JSON.stringify(interior)}` : '';
  console.log(
    `${rel.padEnd(46)} ${meta.width}x${meta.height}  ` +
    `pad L${left + 1} R${info.width - right} T${top + 1} B${info.height - bottom}${panels}`,
  );
}
