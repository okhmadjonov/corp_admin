/**
 * O'zbek lotin -> kirill. Interfeys matnlari va soxta ma'lumotlar uchun uz-Cyrl shu yerdan olinadi.
 * {n} kabi o'rinbosarlar va katta harfli qisqartmalar (PDF, D&S) o'zgarmaydi.
 */
const PAIRS: [string, string][] = [
  ["o'", "ў"], ["g'", "ғ"], ["sh", "ш"], ["ch", "ч"],
  ["yo", "ё"], ["yu", "ю"], ["ya", "я"], ["ye", "е"],
];

const SINGLE: Record<string, string> = {
  a: "а", b: "б", d: "д", e: "е", f: "ф", g: "г", h: "ҳ", i: "и", j: "ж", k: "к",
  l: "л", m: "м", n: "н", o: "о", p: "п", q: "қ", r: "р", s: "с", t: "т", u: "у",
  v: "в", x: "х", y: "й", z: "з", c: "с", w: "в", "'": "ъ",
};

const APOSTROPHES = /[ʻʼ‘’`]/g;

/** O'girilmaydigan qismlar: {n}, brend nomlari */
const KEEP = /(\{[^}]+\}|D&S|Payme|Click|Telegram|Instagram)/;

function isUpper(ch: string) {
  return ch !== ch.toLowerCase();
}

function convertWord(word: string): string {
  if (word.length > 1 && word === word.toUpperCase() && /[A-Z]/.test(word)) return word; // PDF, D&S
  let out = "";
  let i = 0;
  while (i < word.length) {
    const rest = word.slice(i).toLowerCase();
    const pair = PAIRS.find(([lat]) => rest.startsWith(lat));
    if (pair) {
      out += isUpper(word[i]) ? pair[1].toUpperCase() : pair[1];
      i += pair[0].length;
      continue;
    }
    const ch = word[i];
    const lower = ch.toLowerCase();
    // so'z boshidagi "e" -> "э"
    const mapped = lower === "e" && (i === 0 || !/[a-z']/i.test(word[i - 1])) ? "э" : SINGLE[lower];
    out += mapped ? (isUpper(ch) ? mapped.toUpperCase() : mapped) : ch;
    i += 1;
  }
  return out;
}

export function toCyrillic(text: string): string {
  return text
    .replace(APOSTROPHES, "'")
    .split(KEEP)
    .map((part) => (KEEP.test(part) ? part : part.replace(/[A-Za-z']+/g, convertWord)))
    .join("");
}
