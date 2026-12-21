export interface SyllabusUnit {
  title: string;
  content: string;
}

export interface FileLink {
  title: string;
  url: string;
  type: string;
}

export interface VideoLink {
  title: string;
  url: string;
}

/** This subject's page on other free IPU sites, which we credit and link to. */
export interface ExternalLinks {
  syllabusx?: string;
  dotnotes?: string;
}

export interface SubjectFrontmatter {
  title: string;
  code: string;
  year?: number;
  semester?: number;
  /** Elective slot, e.g. "PCE-1". Empty for compulsory papers. */
  group?: string;
  branch: string;
  branchName: string;
  credits: number;
  units: SyllabusUnit[];
  notes?: FileLink[];
  practicalFiles?: FileLink[];
  pyqs?: FileLink[];
  endSemSaviour?: VideoLink[];
}

export interface Subject extends SubjectFrontmatter {
  slug: string;
  /** Semesters the paper can be taught in; first-year papers may have two. */
  semesters: number[];
  externalLinks?: ExternalLinks;
}