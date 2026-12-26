import {authorMentions, authorTargets} from './author-citations.mjs';

// Preserve the original PDF.js item offsets. A number, its brackets and
// the surrounding sentence frequently live in different text spans.
export function textLines(items) {
  const lines = [];
  let line, right;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item.str) {
      if (item.hasEOL) line = null;
      continue;
    }
    const [a, b, , , x, y] = item.transform;
    const h = item.height || Math.hypot(a, b) || 10;
    if (!line || Math.abs(y - line.y) > h * .45 || x - right > h * 3 || x < right - h) {
      line = {text:'', parts:[], x, y, h};
      lines.push(line);
    } else if (x - right > h * .16 && !/\s$/.test(line.text) && !/^\s/.test(item.str)) {
      line.text += ' ';
    }
    const start = line.text.length;
    line.text += item.str;
    line.parts.push({i, start, end:line.text.length});
    right = x + item.width;
    line.width = right - line.x;
    if (item.hasEOL) line = null;
  }
  return lines;
}

const heading = /^\s*(?:\d+\.?\s+)?(?:references|bibliography|works cited|参考文献)\s*[:：]?\s*$/i;
const entry = /^\s*(?:\[\s*(\d{1,4})\s*\]|(\d{1,4})[.)](?=\s|$))/;
const caption = /^\s*(fig(?:ure)?\.?|table|图|表)\s*([a-z]?\d+(?:\.\d+)*|[ivxlcdm]+)(?=\s*[:.：—–]|\s*$)/i;
function kind(prefix) {
  if (/^(?:tab|表)/i.test(prefix)) return 'table';
  if (/^(?:eq|公式)/i.test(prefix)) return 'equation';
  if (/^(?:sec|§)/i.test(prefix)) return 'section';
  return 'figure';
}
const keyFor = (prefix, number) => kind(prefix) + ':' + number.toLowerCase();

export function pageTargets(lines) {
  const targets = [];
  const first = lines.findIndex(line => heading.test(line.text));
  const refs = lines.map(line => entry.exec(line.text));
  // Continuation pages can start halfway through a two-column bibliography.
  const labels = refs.filter(Boolean).map(m => Number(m[1] || m[2]));
  const continued = labels.some((n,i) => n > 0 && labels[i+1] === n+1);
  const add = (key,i,caption = false, isolated = false) => {
    const {x, y, h, width} = lines[i];
    targets.push({key, x, y:y+h, width, height:h, caption, isolated});
  };
  lines.forEach(({text}, i) => {
    const label = refs[i];
    if (label && (first < 0 || i > first)) {
      add('ref:' + (label[1] || label[2]), i, false, first < 0 && !continued);
    }
    const match = caption.exec(text);
    if (match) add(keyFor(match[1],match[2]), i, true);
    if(first >= 0 && i >= first) return;
    const section = /^\s*(\d{1,2}(?:\.\d+)*|[IVXLCDM]{1,5})\.?\s+\p{Lu}[^.!?]{1,72}\s*$/u.exec(text);
    if (section) add('section:'+section[1].toLowerCase(),i);
    const equation = /(?:^\s*|[=∑∫∝≈].*?)\(\s*(\d+(?:\.\d+)?)\s*\)\s*$/.exec(text);
    if (equation) add('equation:'+equation[1],i);
  });
  const start = first+1;
  for (const {index,key} of authorTargets(lines.slice(start).map(line => line.text))) {
    add(key, start+index);
  }
  return {targets, first};
}

export function mentions(text) {
  const hits = [];
  const add = (start,end,key) => hits.push({start,end,key});
  // Grouped citations get separate hit areas, one per printed number.
  for (const m of text.matchAll(/\[\s*\d{1,4}(?:\s*[,;–—−-]\s*\d{1,4})*\s*\]/g)) {
    const nums = [...m[0].matchAll(/\d+/g)];
    for (const n of nums) {
      if (!+n[0]) continue;
      const at = m.index+n.index;
      if (nums.length === 1) add(m.index,m.index+m[0].length,'ref:'+n[0]);
      else add(at,at+n[0].length,'ref:'+n[0]);
    }
  }
  for (const m of text.matchAll(/(?:\b(fig(?:ure)?s?\.?|tables?|eq(?:uation)?s?\.?|sec(?:tion)?s?\.?)|(公式|[§图表]))\s*(?:\(\s*)?([a-z]?\d+(?:\.\d+)*|[ivxlcdm]+)(?:\s*\([a-z]\)|[a-z])?(?!\w)/gi)) {
    const prefix = m[1] || m[2];
    const key = keyFor(prefix,m[3]);
    let end = m.index+m[0].length;
    if (m[0].includes('(') && !m[0].endsWith(')') && text[end]===')') end++;
    add(m.index,end,key);
    const more = /\s*(?:,\s*(?:and\s+)?|and\s+|[–—-]\s*)([a-z]?\d+(?:\.\d+)*|[ivxlcdm]+)(?!\w)/iy;
    for (;;) {
      more.lastIndex = end;
      const next = more.exec(text);
      if (!next) break;
      end = more.lastIndex;
      add(end-next[1].length,end,keyFor(prefix,next[1]));
    }
  }
  return hits.concat(authorMentions(text));
}

export async function resolveDestination(pdf, dest) {
  const array = typeof dest === 'string' ? await pdf.getDestination(dest) : dest;
  if (!Array.isArray(array) || array.length < 2) return null;
  const [ref, mode, a, b, c, d] = array;
  const index = Number.isInteger(ref) ? ref :
    Number.isInteger(ref?.num) ? await pdf.getPageIndex(ref) : -1;
  if (!Number.isInteger(index) || index < 0 || index >= pdf.numPages) return null;
  const target = {page:index+1};
  switch (mode?.name) {
    case 'XYZ': target.x=a; target.y=b; break;
    case 'FitH': case 'FitBH': target.y=a; break;
    case 'FitV': case 'FitBV': target.x=a; break;
    case 'FitR': target.x=a; target.y=d; target.width=c-a; target.height=d-b; break;
    case 'Fit': case 'FitB': break;
    default: return null;
  }
  return target;
}

// Index text only when looking up a link that lacks a usable PDF destination.
// Keep small target records, not the text or raster data for every page.
export function referenceIndex(pdf) {
  const pages = new Map();
  const pending = new Map();
  function remember(number, lines) {
    if (!pages.has(number)) pages.set(number, pageTargets(lines));
    return pages.get(number);
  }
  async function inspect(number) {
    if (pages.has(number)) return;
    if (!pending.has(number)) pending.set(number, (async()=>{
      const page = await pdf.getPage(number);
      const content = await page.getTextContent();
      remember(number, textLines(content.items.filter(item => item.str !== undefined)));
    })().catch(()=>{}).finally(()=>pending.delete(number)));
    return pending.get(number);
  }
  async function find(key, current) {
    const author = key.startsWith('author:');
    const matches = [];
    let inReferences = false;
    const numbered = key.startsWith('ref:');
    for (let i=1; i<=pdf.numPages; i++) {
      if (!current()) return null;
      const page = numbered ? pdf.numPages+1-i : i;
      await inspect(page);
      const data = pages.get(page);
      if (!data) continue;
      if (data.first >= 0) inReferences = true;
      for (const target of data.targets) {
        if (target.key !== key || (author && !inReferences)) continue;
        if (target.isolated) {
          // A final reference may be alone on the last bibliography page.
          if (page===1 || !numbered) continue;
          await inspect(page-1);
          const previous='ref:'+(Number(key.slice(4))-1);
          if (!pages.get(page-1)?.targets.some(t=>t.key===previous && !t.isolated)) continue;
        }
        if (!author) return {...target,page};
        matches.push({...target,page});
      }
    }
    return matches.length === 1 ? matches[0] : null;
  }
  return {remember,find};
}
