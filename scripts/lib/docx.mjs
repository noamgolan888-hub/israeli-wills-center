// Minimal reader for the Word document.xml that ships in content/source/.
// The file is machine-generated and uses a stable subset of WordprocessingML,
// so a targeted scan is enough and keeps the build dependency-free.

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

function unescapeXml(s) {
  return s.replace(/&(?:(#x?[0-9a-fA-F]+)|(\w+));/g, (m, num, name) => {
    if (num) {
      const code = num[0] === '#' && (num[1] === 'x' || num[1] === 'X')
        ? parseInt(num.slice(2), 16)
        : parseInt(num.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return ENTITIES[name] ?? m;
  });
}

/** @returns {{style:string, text:string}[]} one entry per <w:p>, in document order. */
export function readParagraphs(xml) {
  const paragraphs = [];
  for (const match of xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>|<w:p\/>/g)) {
    const block = match[0];
    const style = /<w:pStyle w:val="([^"]+)"/.exec(block)?.[1] ?? '';
    let text = '';
    for (const run of block.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)) text += run[1];
    paragraphs.push({ style, text: unescapeXml(text).replace(/\s+/g, ' ').trim() });
  }
  return paragraphs;
}

/** @returns {Map<string,string>} relationship id -> external URL. */
export function readHyperlinks(relsXml) {
  const map = new Map();
  for (const m of relsXml.matchAll(/Id="([^"]+)"[^>]*?Target="(https?:[^"]+)"/g)) {
    map.set(m[1], unescapeXml(m[2]));
  }
  return map;
}

/** Normalises the curly quotes / non-breaking hyphens the document uses. */
export function tidy(s) {
  return s
    .replace(/‑/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .trim();
}
