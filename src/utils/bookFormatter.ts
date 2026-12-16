export interface FormattedBookChapter {
  title: string;
  paragraphs: string[];
}

const CYRILLIC_DIGRAPH_MAP: Record<string, string> = {
  А: 'A',
  а: 'a',
  Б: 'B',
  б: 'b',
  В: 'V',
  в: 'v',
  Г: 'G',
  г: 'g',
  Д: 'D',
  д: 'd',
  Ж: 'J',
  ж: 'j',
  З: 'Z',
  з: 'z',
  И: 'I',
  и: 'i',
  Й: 'Y',
  й: 'y',
  К: 'K',
  к: 'k',
  Л: 'L',
  л: 'l',
  М: 'M',
  м: 'm',
  Н: 'N',
  н: 'n',
  О: 'O',
  о: 'o',
  П: 'P',
  п: 'p',
  Р: 'R',
  р: 'r',
  С: 'S',
  с: 's',
  Т: 'T',
  т: 't',
  У: 'U',
  у: 'u',
  Ф: 'F',
  ф: 'f',
  Х: 'X',
  х: 'x',
  Э: 'E',
  э: 'e',
  Ў: "O'",
  ў: "o'",
  Қ: 'Q',
  қ: 'q',
  Ғ: "G'",
  ғ: "g'",
  Ҳ: 'H',
  ҳ: 'h',
  Ъ: "'",
  ъ: "'",
  Ь: '',
  ь: '',
};

const VOWEL_CYRILLIC = new Set('АЕЁИОУЫЭЮЯЎаеёиоуыэюяўЪъЬь');
const CONSONANT_CYRILLIC = new Set('БВГДЖЗЙКЛМНПРСТФХЦЧШҚҒҲбвгджзйклмнпрстфхцчшқғҳ');

export function cyrillicToUzbekLatin(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    const prev = i > 0 ? input[i - 1] : '';
    const next = i + 1 < input.length ? input[i + 1] : '';
    const isNextUpper = next >= 'А' && next <= 'Я';

    if (ch === 'Е' || ch === 'е') {
      const startsWordOrAfterVowel = !prev || /\s|[("'«—-]/.test(prev) || VOWEL_CYRILLIC.has(prev);
      if (ch === 'Е') {
        out += startsWordOrAfterVowel ? (isNextUpper ? 'YE' : 'Ye') : 'E';
      } else {
        out += startsWordOrAfterVowel ? 'ye' : 'e';
      }
      continue;
    }

    if (ch === 'Ё') {
      out += isNextUpper ? 'YO' : 'Yo';
      continue;
    }
    if (ch === 'ё') {
      out += 'yo';
      continue;
    }
    if (ch === 'Ю') {
      out += isNextUpper ? 'YU' : 'Yu';
      continue;
    }
    if (ch === 'ю') {
      out += 'yu';
      continue;
    }
    if (ch === 'Я') {
      out += isNextUpper ? 'YA' : 'Ya';
      continue;
    }
    if (ch === 'я') {
      out += 'ya';
      continue;
    }
    if (ch === 'Ш') {
      out += isNextUpper ? 'SH' : 'Sh';
      continue;
    }
    if (ch === 'ш') {
      out += 'sh';
      continue;
    }
    if (ch === 'Ч') {
      out += isNextUpper ? 'CH' : 'Ch';
      continue;
    }
    if (ch === 'ч') {
      out += 'ch';
      continue;
    }
    if (ch === 'Ц' || ch === 'ц') {
      const afterCons = prev && CONSONANT_CYRILLIC.has(prev);
      if (ch === 'Ц') {
        out += afterCons ? 'S' : isNextUpper ? 'TS' : 'Ts';
      } else {
        out += afterCons ? 's' : 'ts';
      }
      continue;
    }
    if (ch === 'Ы') {
      out += 'I';
      continue;
    }
    if (ch === 'ы') {
      out += 'i';
      continue;
    }
    if (ch === 'Щ') {
      out += isNextUpper ? 'SHCH' : 'Shch';
      continue;
    }
    if (ch === 'щ') {
      out += 'shch';
      continue;
    }

    out += CYRILLIC_DIGRAPH_MAP[ch] ?? ch;
  }
  return out;
}

export function isTextReadable(text: string): boolean {
  const sample = text.trim();
  if (sample.length < 1500) return false;

  const words = sample.slice(0, 12000).split(/\s+/).filter(Boolean);
  if (words.length < 120) return false;

  // Check replacement characters / strange control symbols ratio
  let weird = 0;
  let letters = 0;
  const slice = sample.slice(0, 12000);
  for (let i = 0; i < slice.length; i += 1) {
    const code = slice.charCodeAt(i);
    if (code === 65533) weird += 1;
    if (
      (code >= 65 && code <= 90) ||
      (code >= 97 && code <= 122) ||
      (code >= 1040 && code <= 1103) ||
      code === 1025 ||
      code === 1105 ||
      code === 1118 ||
      code === 1038 ||
      code === 1170 ||
      code === 1171 ||
      code === 1178 ||
      code === 1179 ||
      code === 1202 ||
      code === 1203
    ) {
      letters += 1;
    }
  }

  if (weird > 15 || letters / slice.length < 0.55) {
    return false;
  }

  // Reject spam/watermark-only uploads (like repetitive single phrase)
  const uniqueWords = new Set(words.slice(0, 400).map((w) => w.toLowerCase()));
  if (uniqueWords.size < 45) return false;

  return true;
}

export function cleanBookRawText(
  rawText: string,
  options?: { transliterateIfCyrillic?: boolean; extraHeaderPatterns?: RegExp[] },
): string {
  let text = rawText.replace(/\r\n/g, '\n').replace(/\u00a0/g, ' ');

  // Strip common digital library footers/watermarks line-by-line
  const rawLines = text.split('\n');
  const filteredLines: string[] = [];

  for (const line of rawLines) {
    const trimmed = line.trim();
    if (!trimmed) {
      filteredLines.push('');
      continue;
    }
    if (/www\.ziyouz\.com/i.test(trimmed)) continue;
    if (/ziyouz\.com\s+kutubxonasi/i.test(trimmed)) continue;
    if (/^\d{1,4}$/.test(trimmed)) continue;
    if (/^-\s*\d{1,4}\s*-$/.test(trimmed)) continue;
    if (/^к\s+к\s+к$/i.test(trimmed)) {
      filteredLines.push('* * *');
      continue;
    }
    if (options?.extraHeaderPatterns?.some((re) => re.test(trimmed))) {
      continue;
    }
    filteredLines.push(trimmed);
  }

  text = filteredLines.join('\n');

  // Detect Cyrillic ratio
  const sample = text.slice(0, 8000);
  const cyrMatches = sample.match(/[\u0400-\u04FF]/g)?.length ?? 0;
  const shouldTransliterate =
    options?.transliterateIfCyrillic !== false && cyrMatches / Math.max(1, sample.length) > 0.2;

  if (shouldTransliterate) {
    text = cyrillicToUzbekLatin(text);
  }

  // Clean common OCR glitches in Uzbek Latin
  text = text
    .replace(/([OoGg])“/g, "$1'")
    .replace(/([OoGg])ʻ/g, "$1'")
    .replace(/([OoGg])\s+'/g, "$1'")
    .replace(/\b0\s*[‘ʻ’']\s*([a-z])/g, "o'$1")
    .replace(/\b0\s*[‘ʻ’']\s*([A-Z])/g, "O'$1")
    .replace(/\/<([^>\n]{2,60})>/g, '«$1»')
    .replace(/<([^>\n]{2,60})>/g, '«$1»')
    .replace(/-\s*\n\s*([a-zA-Z'‘’ʻ`-])/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n');

  return text.trim();
}

const CHAPTER_HEADING_RE =
  /^(?:(?:BIRINCHI|IKKINCHI|UCHINCHI|TO'RTINCHI|BESHINCHI|OLTINCHI|YETTINCHI|SAKKIZINCHI)\s+(?:BOB|BO'LIM|QISM|FASL)\b|\d{1,2}\s*[-.]?\s*(?:BOB|BO'LIM|QISM|FASL)\b|(?:BOB|BO'LIM|FASL|QISM|HIKOYAT)\b\s*[-.:]?\s*\d{0,3})/i;

export function splitFullBookIntoChapters(
  cleanText: string,
  bookTitle: string,
  targetParagraphsPerPart = 45,
): FormattedBookChapter[] {
  const lines = cleanText.split('\n');
  const paragraphs: string[] = [];
  let buffer = '';

  const flushBuffer = () => {
    const trimmed = buffer.trim();
    if (trimmed) {
      paragraphs.push(trimmed);
    }
    buffer = '';
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushBuffer();
      continue;
    }
    const startsDialogue = /^[—–-]\s+/.test(line);
    const isHeading = CHAPTER_HEADING_RE.test(line) && line.length < 90;

    if (isHeading || line === '* * *') {
      flushBuffer();
      paragraphs.push(line);
      continue;
    }

    if (startsDialogue) {
      flushBuffer();
      buffer = line;
      continue;
    }

    if (!buffer) {
      buffer = line;
    } else if (/[.!?»"…]$/.test(buffer) && buffer.length > 260) {
      flushBuffer();
      buffer = line;
    } else {
      buffer = `${buffer} ${line}`;
    }
  }
  flushBuffer();

  if (paragraphs.length === 0) {
    return [{ title: bookTitle, paragraphs: [cleanText.slice(0, 4000)] }];
  }

  const chapters: FormattedBookChapter[] = [];
  let currentTitle = `1-qism · ${bookTitle}`;
  let currentParas: string[] = [];

  const pushChapter = () => {
    if (currentParas.length > 0) {
      chapters.push({
        title: currentTitle,
        paragraphs: currentParas,
      });
      currentParas = [];
    }
  };

  for (const para of paragraphs) {
    const looksLikeHeading = CHAPTER_HEADING_RE.test(para) && para.length < 90;
    if (looksLikeHeading && currentParas.length >= 6) {
      pushChapter();
      currentTitle = para;
      continue;
    }

    currentParas.push(para);
    const wordCount = currentParas.reduce((acc, p) => acc + p.split(/\s+/).length, 0);
    if (currentParas.length >= targetParagraphsPerPart || wordCount >= 1800) {
      pushChapter();
      currentTitle = `${chapters.length + 1}-qism`;
    }
  }
  pushChapter();

  // Merge tiny trailing chapter into previous one
  if (chapters.length > 1 && chapters[chapters.length - 1].paragraphs.length <= 2) {
    const last = chapters.pop()!;
    chapters[chapters.length - 1].paragraphs.push(...last.paragraphs);
  }

  return chapters;
}
