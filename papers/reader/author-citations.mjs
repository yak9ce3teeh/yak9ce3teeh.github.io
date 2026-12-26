// Keep offsets in the original PDF text. Only normalize the lookup keys.
const name = String.raw`\p{Lu}[\p{Ll}\p{M}’'-][\p{L}\p{M}’'-]*`;
const surname = String.raw`(?:(?:[Vv]an|[Vv]on|[Dd]e)(?:\s+der)?\s+)?${name}`;
const year = String.raw`(?:19|20)\d{2}[a-z]?`;
const others = String.raw`(?:\s+et\s+al\.?|(?:,\s+${surname},?)?\s+(?:and|&)\s+${surname})`;
// PDF extraction may join a superscript footnote number to the first surname.
const boundary = String.raw`(?:(?<![\p{L}\p{N}'’-])|(?<=^\d{1,2}))`;
const mention = new RegExp(
  String.raw`${boundary}(${surname})(${others})?(?:\s*\((${year})\)|(?:,\s*|\s+)(${year})(?![\p{L}\p{N}]|\.\d))`, 'gu'
);
const nonAuthor = /^(?:In|Since|By|From|For|As|The|Year|Table|Figure|January|February|March|April|May|June|July|August|September|October|November|December)$/;

function key(author, date) {
  const normalized = author.normalize('NFKC').replaceAll('’', "'").replace(/\s+/g, ' ').toLowerCase();
  return `author:${normalized}:${date}`;
}

export function authorMentions(text) {
  const results = [];
  for (const match of text.matchAll(mention)) {
    const [span, author, coauthors, nested, plain] = match;
    const start = match.index;
    // A single surname and a bare year need evidence of a citation group.
    if (!coauthors && nonAuthor.test(author)) continue;
    if (!coauthors && !nested && !/[([;,]\s*$/.test(text.slice(0, start))) continue;
    results.push({start, end: start + span.length, key: key(author, nested || plain)});
  }
  return results;
}

const familyFirst = new RegExp(String.raw`^(${surname})(?=,\s*\p{Lu}\.|\s+et\s+al\.?[\s,]|\s+\(${year}\)|\.\s+${year}\.)`, 'u');
const givenFirst = new RegExp(String.raw`^(?:${name}|\p{Lu}\.)\s+(?:(?:\p{Lu}\.?|${name})\s+)?(${surname})(?=[,.]|\s+(?:and|&)\s)`, 'u');
const entryYear = new RegExp(String.raw`(?:^|[\s(])(${year})(?=\)|\.(?!\d)|,|$)`);

function firstAuthor(line) {
  return (familyFirst.exec(line) || givenFirst.exec(line))?.[1];
}

export function authorTargets(lines) {
  const targets = [];
  const rows = lines.map(line => line.trim());
  for (let index = 0; index < rows.length; index++) {
    const author = firstAuthor(rows[index]);
    if (!author || nonAuthor.test(author)) continue;
    // A wrapped list can put the last coauthor at the start of a new line.
    // Never consume another entry just to obtain a missing year.
    for (let i = index; i < Math.min(rows.length, index + 10); i++) {
      if (i > index && firstAuthor(rows[i]) && !/(?:[,;&-]|\band)$/.test(rows[i - 1])) break;
      const date = entryYear.exec(rows[i])?.[1];
      if (!date) continue;
      targets.push({index, key: key(author, date)});
      index = i;
      break;
    }
  }
  return targets;
}
