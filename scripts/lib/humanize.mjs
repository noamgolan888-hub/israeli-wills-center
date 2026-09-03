// Applies the human-editing layer over the parsed Word content.
//
// The Word documents stay the single source of truth for structure, SEO
// fields, links and sources. What they are *not* good at is prose: the same
// four or five paragraphs were pasted into 20-40 sibling articles, so the body
// copy read as generated boilerplate rather than as writing. The overlays in
// content/humanized/ replace that prose per article, one file per slug.
//
// Editing rules for those files (from the client's own editing guide):
//   - no new facts, dates, sums, citations, case law or legal rules;
//   - only the phrasing, order and rhythm change, never the substance;
//   - each article says the same thing about *its own* question, in its own
//     words, so no two pages share a paragraph.
//
// Because the overlay runs before the duplicate-detection pass in
// extract-content.mjs, a rewritten section stops being flagged `shared` on its
// own and the "this guidance also appears elsewhere" panel disappears with it.

import fs from 'node:fs';
import path from 'node:path';

/** Sections whose heading matches this are editorial notes to the site builder
 *  that leaked into the published body ("…so Google understands the hierarchy
 *  between the cluster pages"). They are dropped, never rewritten. */
const EDITORIAL_LEAK = /^(איך העמוד הזה צריך לעבוד באתר|נקודות סמכותיות לשילוב באתר)$/;

export function loadOverlays(dir) {
  if (!fs.existsSync(dir)) return new Map();
  const map = new Map();
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.json')) continue;
    // A file holds either one overlay or an array of them; the overlays are
    // grouped by cluster so a batch of sibling pages can be edited together.
    const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    for (const entry of Array.isArray(data) ? data : [data]) {
      if (!entry.slug) throw new Error(`humanized/${file} has an entry with no "slug"`);
      if (map.has(entry.slug)) throw new Error(`two overlays for slug "${entry.slug}"`);
      map.set(entry.slug, entry);
    }
  }
  return map;
}

/**
 * @param {object[]} articles parsed articles, mutated in place
 * @param {Map<string, object>} overlays keyed by slug
 * @returns {{applied: number, missing: string[], unused: string[]}}
 */
export function applyHumanEdits(articles, overlays) {
  const slugs = new Set(articles.map((a) => a.slug));
  const missing = [];
  let applied = 0;

  for (const article of articles) {
    // The editorial leak is removed whether or not an overlay exists, so a
    // half-finished pass never leaves builder notes on a live page.
    article.sections = article.sections.filter((s) => !EDITORIAL_LEAK.test(s.heading));

    const overlay = overlays.get(article.slug);
    if (!overlay) {
      missing.push(article.slug);
      continue;
    }
    if (overlay.answer) article.answer = overlay.answer;
    if (overlay.sections) article.sections = overlay.sections.map((s) => ({ ...s }));
    if (overlay.faq) article.faq = overlay.faq;
    if (overlay.cta) article.cta = overlay.cta;
    article.humanEdited = true;
    applied += 1;
  }

  const unused = [...overlays.keys()].filter((s) => !slugs.has(s));
  return { applied, missing, unused };
}
