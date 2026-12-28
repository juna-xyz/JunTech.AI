/** Text with its disguises removed, and the position of every character in the original. */
export interface NormalizedText {
  raw: string;
  normalized: string;
  charStart: number[];
  charEnd: number[];
}

export interface TextRange {
  start: number;
  end: number;
  text: string;
}

/** Characters that take no space on screen: zero-width marks, direction overrides, and tag characters. */
const INVISIBLE = /[\p{Cf}\u034f]/u;
const INVISIBLE_ALL = new RegExp(INVISIBLE.source, 'gu');
/** "bca[.]id" and "bca(.)id" are how a link is written so that it cannot be clicked. */
const DEFANGED_DOT = /[[(]\.[\])]/g;

const LOOKALIKES: Record<string, string> = Object.fromEntries(
  [
    ['АВЕКМНОРСТУХІЈЅ', 'ABEKMHOPCTYXIJS'],
    ['авекмнорстухіјѕ', 'abekmhopctyxijs'],
    ['ΑΒΕΖΗΙΚΜΝΟΡΤΥΧ', 'ABEZHIKMNOPTYX'],
    ['ανορτυχι', 'avoptuxi'],
  ].flatMap(([from, to]) => Array.from(from, (letter, index) => [letter, to[index]]))
);
const PUNCTUATION: Record<string, string> = { '\u2018': "'", '\u2019': "'", '\u201c': '"', '\u201d': '"', '\u3002': '.' };

/** Undoes the tricks inside one link, but keeps look-alike letters because they are evidence of a fake name. */
export function cleanLink(rawLink: string): string {
  return rawLink.replace(INVISIBLE_ALL, '').replace(DEFANGED_DOT, '.');
}

/** WhatsApp uses *, _, and ~ around words for bold, italic, and strikethrough. */
function isFormattingMark(text: string, index: number): boolean {
  return /[*_~]/.test(text[index]) && !(/[\p{L}\p{N}]/u.test(text[index - 1] ?? '') && /[\p{L}\p{N}]/u.test(text[index + 1] ?? ''));
}

export function normalizeText(raw: string): NormalizedText {
  const chars: string[] = [];
  const charStart: number[] = [];
  const charEnd: number[] = [];

  for (let index = 0; index < raw.length; ) {
    const start = index;
    const letter = String.fromCodePoint(raw.codePointAt(index) as number);
    index += letter.length;

    if (INVISIBLE.test(letter)) {
      // The hidden character belongs to the word before it, so the highlight covers both.
      if (charEnd.length > 0) charEnd[charEnd.length - 1] = index;
      continue;
    }
    if (isFormattingMark(raw, start)) continue;

    let mapped = LOOKALIKES[letter] ?? PUNCTUATION[letter] ?? letter.normalize('NFKC');
    if (/^[[(]\.[\])]/.test(raw.slice(start, start + 3))) {
      mapped = '.';
      index = start + 3;
    } else if (/\s/.test(mapped)) {
      mapped = ' ';
      if (chars[chars.length - 1] === ' ') {
        charEnd[charEnd.length - 1] = index;
        continue;
      }
    }

    // One character can become several, such as a ligature or a circled number. Index by UTF-16 unit, as RegExp does.
    for (let unit = 0; unit < mapped.length; unit += 1) {
      chars.push(mapped[unit]);
      charStart.push(start);
      charEnd.push(index);
    }
  }
  return { raw, normalized: chars.join(''), charStart, charEnd };
}

/** Finds every match in the cleaned text and returns where it is in the original text. */
export function findRanges(text: NormalizedText, regex: RegExp): TextRange[] {
  const global = new RegExp(regex.source, regex.flags.includes('g') ? regex.flags : `${regex.flags}g`);
  return Array.from(text.normalized.matchAll(global)).flatMap((match) => {
    const value = match[0].trim();
    if (!value) return [];
    const from = (match.index ?? 0) + match[0].indexOf(value);
    const start = text.charStart[from];
    const end = text.charEnd[from + value.length - 1];
    return [{ start, end, text: text.raw.slice(start, end) }];
  });
}
