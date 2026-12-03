/** Lexical tokens and code signals shared by the memory, Q&A and entity rankers. Pure. */

/** Lower-cased ASCII words longer than one character; `_` stays inside a word. */
export function asciiWords(s: string): string[] {
  return s.toLowerCase().split(/[^a-z0-9_]+/).filter((t) => t.length > 1);
}

/** Every pair of adjacent Han characters. A lone Han character makes no pair. */
export function hanPairs(s: string): string[] {
  const pairs: string[] = [];
  for (const run of s.match(/\p{Script=Han}+/gu) ?? []) {
    const chars = Array.from(run);
    for (let i = 0; i + 1 < chars.length; i++) pairs.push(chars[i] + chars[i + 1]);
  }
  return pairs;
}

/** ASCII words (length > 1) plus every pair of adjacent Han characters.
 *  Chinese has no spaces, so the ASCII split alone dropped every Chinese word
 *  and a pure-Chinese query scored keyword 0 against everything. Bigrams make
 *  "导入去重" match "导入…去重" without a dictionary. ASCII tokens are unchanged,
 *  so English and identifier queries rank exactly as before. */
export function tokenize(s: string): string[] {
  return [...asciiWords(s), ...hanPairs(s)];
}

/** Extra score per code signal of the query that a matching entry contains. */
export const CODE_SIGNAL_BONUS = 3;

/** Common Node/POSIX error codes. A closed list, because an open `E[A-Z]+`
 *  pattern would also take EDGE, EMPTY or ERROR. */
const ERRNO = /^E(?:ACCES|ADDRINUSE|AGAIN|BADF|BUSY|CONNREFUSED|CONNRESET|EXIST|INVAL|ISDIR|MFILE|NOENT|NOMEM|NOSPC|NOTDIR|NOTEMPTY|NOTFOUND|PERM|PIPE|ROFS|TIMEDOUT)$/i;

/** camelCase/PascalCase, snake_case/SCREAMING_SNAKE, a *Error or *Exception
 *  name, an error code, a path, or a file name with an extension. */
function isCodeWord(w: string): boolean {
  return /[a-z0-9][A-Z]/.test(w) || /[A-Za-z0-9]_[A-Za-z0-9]/.test(w)
    || /^[A-Za-z]\w*(?:Error|Exception)$/.test(w) || ERRNO.test(w)
    || /\w\/\w/.test(w) || /^[\w-]{2,}(?:\.[\w-]+)*\.[A-Za-z]\w*$/.test(w);
}

/** Drops leading and trailing `.`, `/` and `~`, so `./src/a.ts`,
 *  `~/.memarium/x` and a sentence-final `score.ts.` keep only their path. */
const trimPath = (s: string) => s.replace(/^[./~]+|[./~]+$/g, "");

/** The query's code signals, lower-cased and de-duplicated: every `backtick`
 *  quotation and every word that reads as code. Plain English and Chinese
 *  yield none. */
export function codeSignals(query: string): string[] {
  const quoted = Array.from(query.matchAll(/`([^`\n]+)`/g), (m) => trimPath(m[1]!.trim()));
  const words = (query.match(/[\w./~-]+/g) ?? []).map(trimPath).filter(isCodeWord);
  const all = [...quoted, ...words].map((s) => s.toLowerCase());
  return [...new Set(all)].filter((s) => s.length >= 3 && !/\p{Script=Han}/u.test(s));
}

/** Counts how many of the query's code signals a text contains as a whole
 *  word or path, ignoring case: `access_count` is not found in
 *  `access_counter`, nor `config.json` in `config.json.example`. */
export function codeSignalMatcher(query: string): (text: string) => number {
  const patterns = codeSignals(query).map((s) =>
    new RegExp(`(?<![a-z0-9_])${s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9_]|\\.[a-z0-9_])`));
  return (text) => {
    const hay = text.toLowerCase();
    return patterns.filter((re) => re.test(hay)).length;
  };
}
