export interface SearchEntry {
  title: string;
  code: string;
  slug: string;
  year: number;
  semesters: number[];
  branch: string;
  branchName: string;
  /** Unit titles that name a topic; plain "Unit I" headings are left out. */
  topics: string[];
}

export interface IndexedEntry extends SearchEntry {
  href: string;
  titleText: string;
  acronym: string;
  codes: string[];
  details: string;
  detailWords: Set<string>;
  topicTexts: string[];
}

export interface SearchResult {
  entry: IndexedEntry;
  /** Set when the query matched a unit topic rather than the subject itself. */
  matchedTopic?: string;
}

const STOP_WORDS = new Set(["and", "of", "the", "to", "in", "for"]);
const ROMAN: Record<string, string> = { i: "1", ii: "2", iii: "3", iv: "4" };

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Splits a query into words, keeping "2nd year" and "sem 3" as one token. */
function tokenize(query: string): string[] {
  return normalize(query)
    .replace(/\byear (\d)\b/g, "year$1")
    .replace(/\b(\d)(?:st|nd|rd|th) year\b/g, "year$1")
    .replace(/\bsem(?:ester)? (\d)\b/g, "sem$1")
    .replace(/\b(\d)(?:st|nd|rd|th) sem(?:ester)?\b/g, "sem$1")
    .replace(/\bmaths\b/g, "math")
    .split(" ")
    .filter((word) => word && !STOP_WORDS.has(word));
}

/** "Unit 2: Trees" -> "Trees", "Unit II" -> "" */
export function unitTopic(unitTitle: string): string {
  return unitTitle.replace(/^\s*unit\s*[-–]?\s*[\divx]+\b[\s:.–-]*/i, "").trim();
}

/** "Introduction to Database Management Systems" -> "dbms" */
function acronymOf(titleWords: string): string {
  return titleWords
    .replace(/^introduction to /, "")
    .replace(/\bdatabase/g, "data base")
    .split(" ")
    .filter((word) => !STOP_WORDS.has(word))
    .map((word) => word[0])
    .join("");
}

/** Precomputes the searchable text so each keystroke stays cheap. */
export function indexEntry(entry: SearchEntry): IndexedEntry {
  const words = normalize(entry.title).split(" ");
  const details = [
    normalize(`${entry.slug} ${entry.branch} ${entry.branchName}`),
    ...words.filter((word) => ROMAN[word]).map((word) => ROMAN[word]),
    `year${entry.year}`,
    ...entry.semesters.map((semester) => `sem${semester}`),
  ].join(" ");

  return {
    ...entry,
    href: `/year/${entry.year}/${entry.branch}/${entry.slug}`,
    titleText: ` ${words.join(" ")}`,
    acronym: acronymOf(words.join(" ")),
    codes: entry.code
      .split("/")
      .map((code) => normalize(code).replace(/ /g, ""))
      .filter(Boolean),
    details: ` ${details}`,
    detailWords: new Set(details.split(" ")),
    topicTexts: entry.topics.map((topic) => ` ${normalize(topic)}`),
  };
}

function scoreToken(entry: IndexedEntry, token: string): number {
  if (entry.acronym === token || entry.codes.includes(token)) return 7;
  if (entry.titleText.startsWith(` ${token}`)) return 6;
  if (entry.titleText.includes(` ${token}`)) return 5;
  if (entry.branch === token) return 5;
  // "cic" or "209" match CIC-209, but "cse" must not match OCSE-411. A lone
  // digit means a part number ("maths 1"), not part of a code.
  if (
    token.length > 1 &&
    entry.codes.some(
      (code) =>
        code.startsWith(token) || (/\d/.test(token) && code.includes(token))
    )
  ) {
    return 5;
  }
  if (entry.detailWords.has(token)) return 4;
  if (entry.details.includes(` ${token}`)) return 3;
  if (token.length > 2 && entry.titleText.includes(token)) return 2;
  if (entry.topicTexts.some((topic) => topic.includes(` ${token}`))) return 1;
  return 0;
}

/**
 * Every word of the query must match; the best matches come first. The same
 * paper is listed under many branches, so ties go to `currentBranch`.
 */
export function searchSubjects(
  entries: IndexedEntry[],
  query: string,
  currentBranch?: string
): SearchResult[] {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  const isCurrent = (entry: IndexedEntry) =>
    Number(entry.branch === currentBranch);

  return entries
    .flatMap((entry) => {
      let score = 0;
      let matchedTopic: string | undefined;
      for (const token of tokens) {
        const tokenScore = scoreToken(entry, token);
        if (tokenScore === 0) return [];
        if (tokenScore === 1) {
          matchedTopic ??=
            entry.topics[
              entry.topicTexts.findIndex((t) => t.includes(` ${token}`))
            ];
        }
        score += tokenScore;
      }
      return [{ entry, matchedTopic, score }];
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        isCurrent(b.entry) - isCurrent(a.entry) ||
        a.entry.title.localeCompare(b.entry.title)
    )
    .map(({ entry, matchedTopic }) => ({ entry, matchedTopic }));
}
