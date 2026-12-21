export interface BranchGroup {
  title: string;
  branches: Record<string, string>;
}

export const BRANCH_GROUPS: BranchGroup[] = [
  {
    title: "B.Tech — Core branches",
    branches: {
      cse: "Computer Science & Engineering",
      it: "Information Technology",
      cst: "Computer Science & Technology",
      ite: "Information Technology & Engineering",
      cs: "Computer Science",
      csam: "Computer Science & Applied Mathematics",
      ece: "Electronics & Communication",
      ee: "Electrical Engineering",
      eee: "Electrical & Electronics",
      ice: "Instrumentation & Control",
      me: "Mechanical Engineering",
      ce: "Civil Engineering",
    },
  },
  {
    title: "B.Tech — Emerging area branches",
    branches: {
      "cse-ai": "CSE (Artificial Intelligence)",
      "cse-aiml": "CSE (AI & Machine Learning)",
      "cse-ds": "CSE (Data Science)",
      "cse-iot": "CSE (Internet of Things)",
      "cse-icb": "CSE (IoT, Cyber Security & Blockchain)",
      "cse-net": "CSE (Networks)",
      "cse-cs": "CSE (Cyber Security)",
      "ee-vdt": "Electronics (VLSI Design & Technology)",
      "ec-act": "ECE (Advanced Communication Technology)",
      mae: "Mechanical & Automation",
    },
  },
  {
    title: "B.Tech — Electives",
    branches: {
      electives: "Emerging & Open Area Electives",
    },
  },
  {
    title: "Other programmes",
    branches: {
      mba: "MBA",
      bca: "BCA",
      mca: "MCA",
    },
  },
];

export const BRANCHES: Record<string, string> = Object.assign(
  {},
  ...BRANCH_GROUPS.map((group) => group.branches)
);

export const BRANCH_SLUGS = Object.keys(BRANCHES);

/** Emerging/open area electives are only taught in 3rd and 4th year. */
export const ELECTIVES_SLUG = "electives";
export const ELECTIVE_YEARS = [3, 4];

/**
 * Core branches pick EAE/OAE papers from the shared electives list. CSAM has
 * its own OAE list, which is part of its branch content.
 */
export const SHARED_ELECTIVE_BRANCHES = Object.keys(
  BRANCH_GROUPS[0].branches
).filter((slug) => slug !== "csam");
