/**
 * Fuzzy text matching between a cited excerpt and PDF.js text-layer items.
 *
 * Ethiopian legal PDFs (especially Federal Supreme Court Cassation volumes)
 * frequently use legacy Power Ge'ez / Visual Geez font encodings whose
 * ToUnicode CMaps shift 6th-order Amharic vowels (e.g. ል→ሌ, ድ→ዴ, ዝ→ዜ, ፍ→ፌ,
 * ዳ→ዲ, ደ→ዯ, ሐ→ሏ). Collapsing Ethiopic Fidel characters to their consonant
 * family + homophone base makes legacy PDF text layers match clean Unicode
 * Amharic excerpts accurately.
 */

const STRIP_RE = /[\s\p{P}\p{S}\u1360-\u137F]/gu; // whitespace, punctuation, symbols, Ethiopic punctuation/numerals

// Map Ethiopic consonant-family base (cp & ~7) to canonical homophone base.
const HOMOPHONE_BASE: Record<number, number> = {
  0x1210: 0x1200, // ሐ -> ሀ
  0x1280: 0x1200, // ኀ -> ሀ
  0x12b8: 0x1200, // ኸ -> ሀ
  0x1220: 0x1230, // ሠ -> ሰ
  0x12d0: 0x12a0, // ዐ -> አ
  0x1340: 0x1338, // ፀ -> ጸ
};

// Specific legacy Power Ge'ez CMap glitches that cross an 8-codepoint boundary.
const LEGACY_CHAR_MAP: Record<number, number> = {
  0x12ef: 0x12f0, // ዯ -> ደ (ታዯሰ -> ታደሰ)
  0x120f: 0x1200, // ሏ -> ሀ (መንበረፀሏይ -> መንበረፀሐይ, ሏጎስ -> ሐጎስ, መሏመዴ -> መሐመድ)
  0x1347: 0x1348, // ፇ -> ፈ (ታፇሰ -> ታፈሰ)
};

function normalizeChar(ch: string): string {
  const cleaned = ch.replace(STRIP_RE, "");
  if (!cleaned) return "";
  let out = "";
  for (const c of cleaned) {
    const cp = c.codePointAt(0)!;
    if (cp in LEGACY_CHAR_MAP) {
      out += String.fromCodePoint(LEGACY_CHAR_MAP[cp]);
    } else if (cp >= 0x1200 && cp <= 0x135a) {
      const base = cp & ~7;
      out += String.fromCodePoint(HOMOPHONE_BASE[base] ?? base);
    } else {
      out += c.toLowerCase();
    }
  }
  return out;
}

export function normalizeForMatch(text: string): string {
  const nfc = text.normalize("NFC");
  let out = "";
  for (const ch of nfc) {
    out += normalizeChar(ch);
  }
  return out;
}

/** Build candidate probes from excerpts: split on ellipses, newlines, and Amharic/English sentences. */
export function buildProbes(excerpts: Array<string | null | undefined>): string[] {
  const probes: string[] = [];
  for (const raw of excerpts) {
    if (!raw) continue;
    // Split on ellipses, newlines, and Ethiopic/Latin sentence breaks
    const segments = raw.split(/\.\.\.|…|\n+|።|(?<=\.)\s+/);
    for (const seg of segments) {
      const norm = normalizeForMatch(seg);
      if (norm.length >= 14) {
        probes.push(norm.slice(0, 220));
        // Also add a mid-segment probe in case the beginning has markdown/article prefix differences
        if (norm.length >= 60) {
          probes.push(norm.slice(18, 120));
        }
      }
    }
    // Also add the whole excerpt normalized (for multi-sentence continuous matches)
    const whole = normalizeForMatch(raw);
    if (whole.length >= 14) {
      probes.push(whole.slice(0, 240));
    }
  }
  return Array.from(new Set(probes));
}

export type ItemRange = { start: number; end: number }; // char offsets inside the item's original str

/**
 * Given the page's text items, return a map itemIndex -> highlighted ranges
 * (in original, un-normalized character offsets).
 */
export function findHighlightRanges(
  items: string[],
  probes: string[]
): Map<number, ItemRange[]> {
  const result = new Map<number, ItemRange[]>();
  if (probes.length === 0 || items.length === 0) return result;

  // Concatenated normalized page text + back-mapping to (item, originalCharIdx).
  let pageNorm = "";
  const backItem: number[] = [];
  const backChar: number[] = [];
  items.forEach((str, itemIdx) => {
    const nfc = str.normalize("NFC");
    for (let i = 0; i < nfc.length; i++) {
      const n = normalizeChar(nfc[i]);
      for (let k = 0; k < n.length; k++) {
        pageNorm += n[k];
        backItem.push(itemIdx);
        backChar.push(i);
      }
    }
  });

  if (pageNorm.length < 14) return result;

  for (const probe of probes) {
    // Try full probe, then progressively shorter anchors (handles page breaks / minor OCR glitches).
    const lengths = Array.from(
      new Set([probe.length, 140, 80, 45, 24].filter((l) => l <= probe.length && l >= 14))
    );
    for (const len of lengths) {
      const anchor = probe.slice(0, len);
      const at = pageNorm.indexOf(anchor);
      if (at === -1) continue;

      // Extend the match forward as long as characters continue matching (up to probe.length)
      let matchLen = anchor.length;
      while (
        matchLen < probe.length &&
        at + matchLen < pageNorm.length &&
        pageNorm[at + matchLen] === probe[matchLen]
      ) {
        matchLen++;
      }

      const end = at + matchLen;
      for (let p = at; p < end; p++) {
        const item = backItem[p];
        const ch = backChar[p];
        const ranges = result.get(item) ?? [];
        const last = ranges[ranges.length - 1];
        if (last && ch <= last.end + 1) last.end = Math.max(last.end, ch);
        else ranges.push({ start: ch, end: ch });
        result.set(item, ranges);
      }
      return result;
    }
  }
  return result;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Render a text item's string with <mark> wrapped around highlighted ranges. */
export function renderItemWithMarks(str: string, ranges: ItemRange[] | undefined): string {
  if (!ranges || ranges.length === 0) return escapeHtml(str);
  const nfc = str.normalize("NFC");
  let out = "";
  let cursor = 0;
  for (const r of ranges) {
    out += escapeHtml(nfc.slice(cursor, r.start));
    out += `<mark class="eli-hl">${escapeHtml(nfc.slice(r.start, r.end + 1))}</mark>`;
    cursor = r.end + 1;
  }
  out += escapeHtml(nfc.slice(cursor));
  return out;
}
