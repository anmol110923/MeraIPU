import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { ExternalLinks, FileLink, Subject, SubjectFrontmatter } from "./types";
import { unitTopic, type SearchEntry } from "./search";
import { BRANCHES, BRANCH_SLUGS } from "@/constants/branches";
import externalLinks from "@/content/external-links.json";

const CONTENT_DIR = path.join(process.cwd(), "content");
const VALID_YEARS = [1, 2, 3, 4];

/**
 * IPU paper codes encode the semester: the first digit is the year and an odd
 * number means an odd semester (CIC-209 -> 3rd, CIC-210 -> 4th).
 */
function getSemesters(data: SubjectFrontmatter, year: number): number[] {
  const fromCode = Array.from(String(data.code ?? "").matchAll(/-(\d)\d(\d)/g))
    .filter((m) => Number(m[1]) === year)
    .map((m) => year * 2 - (Number(m[2]) % 2));
  if (fromCode.length > 0) return Array.from(new Set(fromCode)).sort();
  return data.semester ? [data.semester] : [];
}

/** Drop placeholder entries such as "ADD_FOLDER_LINK_HERE". */
function validLinks(links?: FileLink[] | null): FileLink[] {
  return (links ?? []).filter((link) => /^https?:\/\//.test(link.url ?? ""));
}

function toSubject(raw: string, slug: string, year: number): Subject {
  const data = matter(raw).data as SubjectFrontmatter;
  return {
    ...data,
    slug,
    units: data.units ?? [],
    semesters: getSemesters(data, year),
    notes: validLinks(data.notes),
    practicalFiles: validLinks(data.practicalFiles),
    pyqs: validLinks(data.pyqs),
  };
}

export function getValidYears(): number[] {
  return VALID_YEARS;
}

export function getAllYearParams(): { year: string }[] {
  return VALID_YEARS.map((y) => ({ year: String(y) }));
}

export function getBranches(): string[] {
  return BRANCH_SLUGS;
}

export function getAllBranchParams(year: number): { year: string; branch: string }[] {
  return BRANCH_SLUGS.map((branch) => ({ year: String(year), branch }));
}

export function getSubjectsForBranchYear(year: number, branch: string): Subject[] {
  const dir = path.join(CONTENT_DIR, `year${year}`, branch);
  if (!fs.existsSync(dir)) return [];
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".mdx"));
  return files.map((file) => {
    const raw = fs.readFileSync(path.join(dir, file), "utf-8");
    return toSubject(raw, file.replace(/\.mdx$/, ""), year);
  });
}

export function getSubjectBySlug(
  year: number,
  branch: string,
  slug: string
): Subject | null {
  const filePath = path.join(CONTENT_DIR, `year${year}`, branch, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf-8");
  const links = externalLinks as Record<string, ExternalLinks>;
  return {
    ...toSubject(raw, slug, year),
    externalLinks: links[`year${year}/${branch}/${slug}`],
  };
}

export interface SemesterGroup {
  label: string;
  subjects: Subject[];
}

/** Subjects grouped by semester: compulsory papers first, then electives. */
export function groupBySemester(subjects: Subject[]): SemesterGroup[] {
  const groups = new Map<string, Subject[]>();
  for (const subject of subjects) {
    const key = subject.semesters.join(",");
    groups.set(key, [...(groups.get(key) ?? []), subject]);
  }
  return Array.from(groups.entries())
    .sort(([a], [b]) => a.length - b.length || a.localeCompare(b))
    .map(([key, items]) => ({
      label: key
        ? `Semester ${key.split(",").join(" or ")}`
        : "Other subjects",
      subjects: items.sort(
        (a, b) =>
          (a.group ?? "").localeCompare(b.group ?? "") ||
          a.title.localeCompare(b.title)
      ),
    }));
}

export function getAllSubjectParams(): {
  year: string;
  branch: string;
  subject: string;
}[] {
  const params: { year: string; branch: string; subject: string }[] = [];
  for (const year of VALID_YEARS) {
    for (const branch of BRANCH_SLUGS) {
      const subjects = getSubjectsForBranchYear(year, branch);
      for (const s of subjects) {
        params.push({ year: String(year), branch, subject: s.slug });
      }
    }
  }
  return params;
}

/** Lightweight list of every subject, used by the site-wide search. */
export function getSearchEntries(): SearchEntry[] {
  return VALID_YEARS.flatMap((year) =>
    BRANCH_SLUGS.flatMap((branch) =>
      getSubjectsForBranchYear(year, branch).map((subject) => ({
        title: subject.title,
        code: String(subject.code ?? ""),
        slug: subject.slug,
        year,
        semesters: subject.semesters,
        branch,
        branchName: BRANCHES[branch],
        topics: subject.units
          .map((unit) => unitTopic(String(unit.title ?? "")))
          .filter(Boolean),
      }))
    )
  );
}
