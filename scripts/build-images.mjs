// Turns the supplied photo pack into the responsive assets the site uses.
//
// The pack was cut from contact sheets: nearly every file carries white
// padding, baked-in rounded corners and often a sliver of the neighbouring
// frame. Each image is therefore segmented on its white gutters and only the
// intended panel is kept, before deriving AVIF/WebP/JPEG at four widths.
//
// Run: npm run images

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'content', 'source', 'images');
const STOCK = path.join(ROOT, 'content', 'source', 'stock');
const OUT = path.join(ROOT, 'public', 'images');
const WHITE = 236;
const WIDTHS = [400, 800, 1200, 1600, 2000];

/**
 * `panel` picks which segment to keep once the frame is split on its white
 * gutters (0-based, left to right). `box` overrides detection entirely.
 * `reject` documents files that cannot be used at all.
 */
const MANIFEST = [
  // --- hero / family -----------------------------------------------------
  { id: 'couple-60', src: '01_Hero_משפחה/hero_couple_60.jpg', alt: 'זוג בשנות השישים לחייהם יושב יחד בסלון ומחייך', category: 'משפחה' },
  { id: 'living-room', src: '01_Hero_משפחה/hero_living_room.jpg', alt: 'סלון מואר בבית פרטי עם חלון גדול', category: 'בית' },
  { id: 'tel-aviv', src: '01_Hero_משפחה/hero_tel_aviv.jpg', alt: 'קו החוף של תל אביב עם מגדלי מגורים', category: 'ישראל' },
  { id: 'hands-support', src: '01_Hero_משפחה/hero_olive_light.jpg', panel: 1, alt: 'ידיים של בני משפחה אוחזות זו בזו', category: 'משפחה' },
  { id: 'olive-light', src: '01_Hero_משפחה/hero_olive_light.jpg', panel: 0, alt: 'עץ זית בשעת אור רכה', category: 'ישראל' },
  {
    id: 'hands-generations', src: '01_Hero_משפחה/hero_hands_generations.jpg',
    reject: 'הקובץ אינו תצלום אלא גזירה מוגדלת ומטושטשת של קונספט הלוגו. לא ניתן לשימוש.',
  },

  // --- drafting a will ---------------------------------------------------
  { id: 'consultation-two-women', src: '02_עריכת_צוואה/consultation_two_women.jpg', alt: 'שתי נשים בשיחת ייעוץ מעל מסמך בסלון', category: 'עריכת צוואה' },
  { id: 'couple-documents', src: '02_עריכת_צוואה/couple_documents.jpg', alt: 'זוג מבוגר קורא מסמכים יחד מול מחשב נייד', category: 'עריכת צוואה' },

  // --- blended families --------------------------------------------------
  { id: 'couple-portrait', src: '03_פרק_ב_ומשפחה/couple_portrait.jpg', alt: 'זוג בגיל העמידה מחובק ומחייך בבית', category: 'פרק ב' },
  { id: 'parents-children', src: '03_פרק_ב_ומשפחה/parents_children.jpg', alt: 'הורים וילדים מחובקים בסלון הבית', category: 'פרק ב' },

  // --- property ----------------------------------------------------------
  { id: 'will-and-house', src: '04_דירות_ונכסים/will_and_house.jpg', alt: 'דגם בית קטן לצד ערימת מסמכים ועט', category: 'דירות ונכסים' },
  { id: 'apartment-building', src: '04_דירות_ונכסים/apartment_building.jpg', panel: 0, alt: 'בניין מגורים ישראלי מודרני עם מרפסות', category: 'דירות ונכסים' },
  { id: 'israeli-living-room', src: '04_דירות_ונכסים/israeli_living_room.jpg', panel: 0, alt: 'סלון מרווח בדירה ישראלית עם חלונות גדולים', category: 'דירות ונכסים' },
  { id: 'city-property', src: '04_דירות_ונכסים/city_property.jpg', alt: 'מבט על שכונת מגורים עירונית', category: 'דירות ונכסים' },

  // --- objections --------------------------------------------------------
  // Panel 0 leaves a white edge and half a wall; boxed tight onto the gavel.
  { id: 'inheritance-dispute', src: '05_התנגדויות/inheritance_dispute.jpg', panel: 0, alt: 'שני צדדים בשיחה מתוחה מעל מסמכים במשרד', category: 'התנגדויות' },
  { id: 'legal-documents', src: '05_התנגדויות/legal_documents_gavel.jpg', panel: 0, alt: 'מסמך משפטי ופטיש שופטים על שולחן עבודה', category: 'התנגדויות' },

  // --- capacity and medical ---------------------------------------------
  { id: 'doctor-senior-man', src: '06_כשירות_ורפואה/doctor_senior_man.jpg', alt: 'רופא משוחח עם מטופל מבוגר במרפאה', category: 'כשירות' },
  { id: 'caregiver-senior-woman', src: '06_כשירות_ורפואה/caregiver_senior_woman.jpg', alt: 'מטפלת מגישה כוס מים לאישה מבוגרת בסלון', category: 'כשירות' },
  { id: 'nursing-home-care', src: '06_כשירות_ורפואה/nursing_home_care.jpg', alt: 'איש מבוגר בכיסא גלגלים מול חלון בבית אבות', category: 'בית אבות' },
  { id: 'hospital-room', src: '06_כשירות_ורפואה/hospital_room.jpg', alt: 'חדר אשפוז שקט עם מיטה סיעודית', category: 'בית חולים' },
  { id: 'medical-form', src: '06_כשירות_ורפואה/medical_form.jpg', panel: 0, alt: 'טופס רפואי על לוח כתיבה לצד סטטוסקופ', category: 'כשירות' },

  // --- digital assets ----------------------------------------------------
  { id: 'digital-assets-phone', src: '07_דיגיטל_וחול/digital_assets_phone.jpg', panel: 1, alt: 'יד מחזיקה טלפון חכם עם אפליקציות פיננסיות', category: 'נכסים דיגיטליים' },
  { id: 'laptop-phone', src: '07_דיגיטל_וחול/laptop_phone.jpg', alt: 'מחשב נייד פתוח על שולחן עבודה לצד ספל', category: 'נכסים דיגיטליים' },
  { id: 'cyber-cloud', src: '07_דיגיטל_וחול/cyber_cloud.jpg', alt: 'איור ענן מאובטח מעל מחשב נייד', category: 'נכסים דיגיטליים' },

  // --- meeting where it suits the client ---------------------------------
  // The source file carries a navy banner with baked-in text across the top and
  // three sub-photos beneath it (gutters measured at x=299-307 and x=578-589).
  // Only the left-hand photo, below the banner, shows a meeting in a home.
  { id: 'meeting-at-home', src: '10_פגישה_במקום_שנוח_לכם/meeting_at_home.jpg', box: { left: 6, top: 44, width: 287, height: 405 }, alt: 'פגישה עם עורך דין לעריכת צוואה בבית הלקוח', category: 'פגישה' },
  { id: 'meeting-at-nursing-home', src: '10_פגישה_במקום_שנוח_לכם/meeting_at_nursing_home.jpg', alt: 'פגישה עם אישה מבוגרת בבית אבות לצורך עריכת צוואה', category: 'פגישה' },
];


/**
 * Licensed stock photography (Pexels License: free for commercial use, no
 * attribution required). These replace the original AI-generated pack, which
 * topped out at 700px and shipped several unusable frames. Originals are
 * 1800px, so the hero no longer has to hide softness behind the overlay.
 * `stock: true` means the file is clean — no contact-sheet cropping needed.
 */
const STOCK_MANIFEST = [
  // People
  { id: 'hero-family', src: 'hero-family.jpg', stock: true, alt: 'סבתא מחזיקה תינוק מוקפת בבנות המשפחה בסלון, וחלה על השולחן', category: 'משפחה' },
  { id: 'family-generations', src: 'family-generations.jpg', stock: true, alt: 'משפחה משלושה דורות יושבת יחד על ספה ומביטה בתינוק', category: 'משפחה' },
  { id: 'family-table', src: 'family-table.jpg', stock: true, alt: 'בני משפחה משלושה דורות סביב שולחן ארוחה משותפת', category: 'פרק ב' },
  { id: 'couple-senior', src: 'couple-senior.jpg', stock: true, alt: 'בני זוג מבוגרים מחובקים ורגועים בסלון ביתם', category: 'פרק ב' },
  { id: 'home-consultation', src: 'home-consultation.jpg', stock: true, alt: 'עורך דין יושב בגובה העיניים עם בני זוג מבוגרים בסלון ומציג מסמכים', category: 'פגישה' },
  { id: 'lawyer-senior-woman', src: 'lawyer-senior-woman.jpg', stock: true, alt: 'אישה מבוגרת בפגישה בביתה מעיינת במסמך יחד עם עורך דין', category: 'פגישה' },
  { id: 'meeting-at-cafe', src: 'meeting-at-cafe.jpg', stock: true, alt: 'פגישה שקטה בבית קפה עם פנקס ועט על השולחן', category: 'פגישה' },
  { id: 'doctor-senior', src: 'doctor-senior.jpg', stock: true, alt: 'איש מבוגר עומד ומשוחח עם אשת מקצוע רפואית במרפאה', category: 'כשירות' },

  // Documents and objects
  { id: 'will-document', src: 'will-document.jpg', stock: true, alt: 'מסמך כתוב בכתב יד עם נוצת כתיבה וחתימה, על שולחן עץ כהה', category: 'עריכת צוואה' },
  { id: 'formal-document', src: 'formal-document.jpg', stock: true, alt: 'יד אוחזת עט מעל מסמך משפטי רשמי עם חותם מוטבע', category: 'עריכת צוואה' },
  { id: 'signing-will', src: 'signing-will.jpg', stock: true, alt: 'חתימה בעט על מסמך, ידיו של אדם בחליפה', category: 'עריכת צוואה' },
  { id: 'notary-stamp', src: 'notary-stamp.jpg', stock: true, alt: 'חותם נוטריוני מעץ עם בסיס זהב על שולחן עבודה לצד מעטפות', category: 'צוואה נוטריונית' },
  { id: 'notary-sealing', src: 'notary-sealing.jpg', stock: true, alt: 'ידיים מטביעות חותם זהב בשעווה אדומה על מסמך', category: 'צוואה נוטריונית' },
  { id: 'gavel', src: 'gavel.jpg', stock: true, alt: 'פטיש שופטים שחור עם טבעת זהב על משטח כהה', category: 'התנגדויות' },
  { id: 'law-books', src: 'law-books.jpg', stock: true, alt: 'פטיש שופטים לצד ספר חוק על שולחן במשרד עורכי דין', category: 'התנגדויות' },
  { id: 'house-keys', src: 'house-keys.jpg', stock: true, alt: 'מפתחות פליז עתיקים פזורים על משטח כהה', category: 'דירות ונכסים' },
];


// ------------------------------------------------------------------ helpers

function inkProfiles(data, width, height, channels) {
  const cols = new Float64Array(width);
  const rows = new Float64Array(height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;
      if (data[i] < WHITE || data[i + 1] < WHITE || data[i + 2] < WHITE) { cols[x] += 1; rows[y] += 1; }
    }
  }
  for (let x = 0; x < width; x++) cols[x] /= height;
  for (let y = 0; y < height; y++) rows[y] /= width;
  return { cols, rows };
}

/** Segments a profile into runs of content, splitting on low-ink gutters. */
function segments(profile, threshold, minGutter) {
  const runs = [];
  let start = -1;
  for (let i = 0; i <= profile.length; i++) {
    const ink = i < profile.length && profile[i] >= threshold;
    if (ink && start < 0) start = i;
    if (!ink && start >= 0) {
      let j = i;
      while (j < profile.length && profile[j] < threshold) j++;
      if (j - i >= minGutter || j >= profile.length) { runs.push([start, i - 1]); start = -1; }
    }
  }
  if (start >= 0) runs.push([start, profile.length - 1]);
  return runs;
}

async function contentBox(file, panelIndex) {
  const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
  const { cols, rows } = inkProfiles(data, info.width, info.height, info.channels);
  const colRuns = segments(cols, 0.08, Math.max(4, Math.round(info.width * 0.008)));
  const rowRuns = segments(rows, 0.08, Math.max(4, Math.round(info.height * 0.008)));

  const pick = (runs, fallbackEnd) => {
    if (!runs.length) return [0, fallbackEnd - 1];
    return runs.reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a));
  };

  const col = panelIndex === undefined
    ? pick(colRuns, info.width)
    : (colRuns[panelIndex] ?? pick(colRuns, info.width));
  const row = pick(rowRuns, info.height);

  // Shave the baked-in rounded-corner antialiasing. The remaining corner arc is
  // covered by the border-radius the cards apply in CSS.
  const inset = 6;
  return {
    left: Math.min(col[0] + inset, info.width - 8),
    top: Math.min(row[0] + inset, info.height - 8),
    width: Math.max(8, col[1] - col[0] + 1 - inset * 2),
    height: Math.max(8, row[1] - row[0] + 1 - inset * 2),
  };
}

// --------------------------------------------------------------------- run

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const report = [];
for (const entry of [...STOCK_MANIFEST, ...MANIFEST]) {
  if (entry.reject) {
    report.push({ ...entry, status: 'rejected' });
    continue;
  }
  const file = path.join(entry.stock ? STOCK : SRC, entry.src);
  const meta0 = await sharp(file).metadata();
  const box = entry.stock
    ? { left: 0, top: 0, width: meta0.width, height: meta0.height }
    : (entry.box ?? (await contentBox(file, entry.panel)));
  const base = sharp(file).extract(box);
  const meta = await base.clone().metadata();

  const derivatives = [];
  for (const w of WIDTHS) {
    if (w > box.width * 1.35) continue; // never upscale beyond a soft limit
    const resized = () => sharp(file).extract(box).resize({ width: w, withoutEnlargement: false });
    await resized().avif({ quality: 55 }).toFile(path.join(OUT, `${entry.id}-${w}.avif`));
    await resized().webp({ quality: 72 }).toFile(path.join(OUT, `${entry.id}-${w}.webp`));
    await resized().jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(OUT, `${entry.id}-${w}.jpg`));
    derivatives.push(w);
  }
  if (!derivatives.length) {
    const w = box.width;
    await sharp(file).extract(box).avif({ quality: 55 }).toFile(path.join(OUT, `${entry.id}-${w}.avif`));
    await sharp(file).extract(box).webp({ quality: 72 }).toFile(path.join(OUT, `${entry.id}-${w}.webp`));
    await sharp(file).extract(box).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(OUT, `${entry.id}-${w}.jpg`));
    derivatives.push(w);
  }

  report.push({
    ...entry, status: 'ok', box,
    intrinsic: { width: box.width, height: box.height },
    aspect: +(box.width / box.height).toFixed(4),
    widths: derivatives,
    source: `${meta.width}x${meta.height}`,
  });
  console.log(`${entry.id.padEnd(26)} ${box.width}x${box.height}  widths: ${derivatives.join(', ')}`);
}

fs.writeFileSync(
  path.join(ROOT, 'content', 'images.json'),
  JSON.stringify(
    report.filter((r) => r.status === 'ok').map(({ id, alt, category, intrinsic, aspect, widths }) => ({
      id, alt, category, width: intrinsic.width, height: intrinsic.height, aspect, widths,
    })),
    null, 2,
  ) + '\n',
  'utf8',
);
fs.writeFileSync(path.join(ROOT, 'content', 'images-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

const rejected = report.filter((r) => r.status === 'rejected');
console.log(`\n${report.length - rejected.length} images built, ${rejected.length} rejected.`);
for (const r of rejected) console.log(`  rejected: ${r.id} — ${r.reject}`);
