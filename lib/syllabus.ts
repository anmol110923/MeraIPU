/** A run of syllabus topics, optionally under a short heading like "Friction". */
export interface TopicGroup {
  heading?: string;
  topics: string[];
}

const LIST_MARKER = /^\s*(?:[-•*]|\(?\d{1,2}[.)]|\(?[a-z][.)])\s+/i;
// A line ending in one of these words was wrapped mid-topic, so it joins the next.
const TRAILING_CONNECTOR =
  /\b(?:of|and|or|the|to|in|for|with|on|by|a|an|from|its|their|as|at|into)$/i;
const ABBREVIATIONS = new Set(["e.g", "i.e", "etc", "vs", "viz", "dr", "mr", "no", "fig", "approx"]);

function joinWrappedLines(content: string): string[] {
  const lines: string[] = [];
  for (const raw of content.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const prev = lines[lines.length - 1];
    if (prev && TRAILING_CONNECTOR.test(prev) && !LIST_MARKER.test(line)) {
      lines[lines.length - 1] = `${prev} ${line}`;
    } else {
      lines.push(line);
    }
  }
  return lines;
}

/** Splits on commas, semicolons and sentence ends that sit outside brackets. */
function splitTopics(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "(" || ch === "[") depth++;
    if ((ch === ")" || ch === "]") && depth > 0) depth--;

    let isBreak = false;
    if (depth === 0 && (ch === "," || ch === ";")) isBreak = true;
    if (depth === 0 && ch === ".") {
      const next = text.slice(i + 1).match(/^\s*(\S)/)?.[1];
      const lastWord = current.trim().split(/\s+/).pop()?.toLowerCase() ?? "";
      const isDecimal = /\d$/.test(current) && /^\d/.test(text[i + 1] ?? "");
      const isAbbreviation = ABBREVIATIONS.has(lastWord) || /^[a-z]$/i.test(lastWord);
      if (!isDecimal && !isAbbreviation && (next === undefined || /[A-Z0-9(]/.test(next))) {
        isBreak = true;
      }
    }

    if (isBreak) {
      parts.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  parts.push(current);

  return parts
    .map((part) => part.trim().replace(/^(?:and|&)\s+/i, "").trim())
    .filter((part) => part.length > 0);
}

/** Leading "Heading: rest" where the heading is short and plain. */
function splitHeading(line: string): { heading?: string; rest: string } {
  const colon = line.indexOf(":");
  if (colon <= 0) return { rest: line };
  const heading = line.slice(0, colon).trim();
  if (heading.length > 60 || /[,.;()]/.test(heading)) return { rest: line };
  return { heading, rest: line.slice(colon + 1).trim() };
}

/** Turns a unit's free-text syllabus into tickable topics. */
export function parseUnitTopics(content: string | undefined): TopicGroup[] {
  if (!content) return [];
  const groups: (TopicGroup & { fromList?: boolean })[] = [];

  for (const line of joinWrappedLines(content)) {
    if (LIST_MARKER.test(line)) {
      // Numbered or bulleted lines (like lab experiments) are one topic each.
      const topic = line.replace(LIST_MARKER, "").trim();
      const last = groups[groups.length - 1];
      if (last && !last.heading && last.topics.length > 0 && last.fromList) {
        last.topics.push(topic);
      } else {
        groups.push({ topics: [topic], fromList: true });
      }
      continue;
    }

    const { heading, rest } = splitHeading(line);
    const topics = splitTopics(rest);
    if (topics.length === 0 && heading) {
      groups.push({ heading, topics: [] });
    } else if (topics.length > 0) {
      groups.push({ heading, topics });
    }
  }

  return groups.map(({ heading, topics }) => (heading ? { heading, topics } : { topics }));
}
