// Shared page inventory for the audit scripts. Mirrors lib/routes.ts, which the
// site itself uses, but reads the generated JSON so it can run outside Next.

import fs from 'node:fs';
import path from 'node:path';

const STATIC_PATHS = [
  '/מרכז-הידע/',
  '/חיפוש/',
  '/צור-קשר/',
  '/אודות/',
  '/מפת-אתר/',
  '/מדיניות-פרטיות/',
  '/תנאי-שימוש/',
  '/הצהרה-משפטית/',
  '/נגישות/',
];

export function readArticles(root) {
  const dir = path.join(root, 'content', 'articles');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    .sort((a, b) => a.order - b.order);
}

export function getAllPathsSync(root) {
  const articles = readArticles(root);
  const categories = JSON.parse(fs.readFileSync(path.join(root, 'content', 'categories.json'), 'utf8'));
  const { hubs } = JSON.parse(fs.readFileSync(path.join(root, 'content', 'hubs.json'), 'utf8'));

  const articlePaths = new Set(articles.map((a) => a.path));
  const hubPaths = hubs.map((h) => `/${h.slug}/`).filter((p) => !articlePaths.has(p));

  return [
    '/',
    ...hubPaths,
    ...STATIC_PATHS,
    ...categories.filter((c) => c.ownPage).map((c) => c.path),
    ...articles.map((a) => a.path),
  ];
}
