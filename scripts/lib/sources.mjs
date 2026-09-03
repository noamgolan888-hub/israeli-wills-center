// The merged Word file was assembled from four separate documents, so its
// relationship ids collide: past paragraph ~600 the same rId is reused under a
// different label (e.g. "מגן יורשים" resolves to the notaries database).
// Links are therefore resolved by matching the visible label, never by rId.
// Anything without a verified target is rendered as plain text and reported.

export const OFFICIAL_SOURCES = [
  { id: 'will-deposit',      label: 'הפקדת צוואה – משרד המשפטים',            url: 'https://www.gov.il/he/service/will_deposit' },
  { id: 'probate-order',     label: 'צו קיום צוואה – משרד המשפטים',           url: 'https://www.gov.il/he/service/probate_order' },
  { id: 'probate-objection', label: 'התנגדות לצו קיום צוואה',                 url: 'https://www.gov.il/he/service/probate_objection' },
  { id: 'probate-cancel',    label: 'ביטול צו קיום צוואה',                    url: 'https://www.gov.il/he/service/probate_order_cancelation' },
  { id: 'will-before-registrar', label: 'עריכת צוואה בפני הרשם',              url: 'https://www.gov.il/he/service/last_will_edit' },
  { id: 'notaries-registry', label: 'מאגר נוטריונים',                          url: 'https://www.gov.il/he/Departments/DynamicCollectors/search-notaries?skip=0' },
  { id: 'notarial-will-procedure', label: 'נוהל צוואה נוטריונית',             url: 'https://www.gov.il/BlobFolder/policy/procedue_will_1/he/procedure_notorial_will.pdf' },
  { id: 'geriatrics-index',  label: 'אינדקס מומחים בגריאטריה – הר״י',         url: 'https://www.ima.org.il/doctorsindex/results.aspx?page=1&spid=42' },
];

// Alternate wordings used elsewhere in the document for the same destination.
const ALIASES = new Map([
  ['התנגדות למתן צו קיום צוואה – משרד המשפטים', 'probate-objection'],
  ['בקשה לביטול צו קיום צוואה – משרד המשפטים', 'probate-cancel'],
  ['בקשה לצו קיום צוואה – משרד המשפטים', 'probate-order'],
]);

const byLabel = new Map(OFFICIAL_SOURCES.map((s) => [s.label, s.id]));
const byId = new Map(OFFICIAL_SOURCES.map((s) => [s.id, s]));

/** @returns {{id,label,url}|null} the verified source for a label, or null. */
export function resolveSource(rawLabel) {
  const label = rawLabel.replace(/\s+/g, ' ').trim();
  const id = byLabel.get(label) ?? ALIASES.get(label);
  return id ? byId.get(id) : null;
}

/** Which official sources belong on an article, by cluster and keyword hits. */
export function sourcesForArticle({ cluster, title, keywords }) {
  const hay = `${title} ${keywords.join(' ')}`;
  const picked = new Set();
  const add = (id) => picked.add(id);

  if (cluster === 'objections') { add('probate-objection'); add('probate-order'); add('probate-cancel'); }
  if (cluster === 'blended') { add('probate-order'); }

  if (/הפקד|רשם הירושה|שמירת המקור/.test(hay)) add('will-deposit');
  if (/צו קיום|ירושה|לאחר פטירה|עיזבון/.test(hay)) add('probate-order');
  if (/התנגד|פסיל|זיוף|השפעה בלתי הוגנת/.test(hay)) add('probate-objection');
  if (/ביטול צו/.test(hay)) add('probate-cancel');
  if (/בפני הרשם|עריכת צוואה/.test(hay)) add('will-before-registrar');
  if (/נוטריון/.test(hay)) { add('notaries-registry'); add('notarial-will-procedure'); }
  if (/כשירות|דמנציה|רופא|רפואי|בית חולים|בית אבות|צלילות/.test(hay)) add('geriatrics-index');

  // Every will-related page legitimately relates to depositing a will and to
  // the probate order, so fall back to those rather than shipping no sources.
  if (picked.size === 0) { add('will-deposit'); add('probate-order'); }

  return [...picked].map((id) => byId.get(id)).filter(Boolean);
}
