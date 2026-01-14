export type ResumeFields = {
  summary: string | null;
  skills: string[];
  education: string[];
  experience: string[];
  languages: string[];
};

const SECTION_HEADERS = {
  summary: ["summary", "profile", "about"],
  skills: ["skills", "technical skills", "core skills"],
  education: ["education", "academic"],
  experience: ["experience", "work experience", "employment"],
  languages: ["languages", "language"],
};

const allHeaders = Object.values(SECTION_HEADERS).flat();

const normalizeLine = (line: string) => line.trim().replace(/:+$/, "").toLowerCase();

const isHeaderLine = (line: string) => {
  const normalized = normalizeLine(line);
  return allHeaders.some((header) => normalized === header || normalized.startsWith(`${header} `));
};

const extractSectionLines = (lines: string[], headers: string[]) => {
  const startIndex = lines.findIndex((line) => {
    const normalized = normalizeLine(line);
    return headers.some((header) => normalized === header || normalized.startsWith(`${header} `));
  });

  if (startIndex === -1) {
    return [];
  }

  const collected: string[] = [];
  for (let i = startIndex + 1; i < lines.length; i += 1) {
    if (isHeaderLine(lines[i])) {
      break;
    }
    collected.push(lines[i]);
  }

  return collected.filter((line) => line.length > 0);
};

const splitItems = (value: string) =>
  value
    .split(/[,•\u2022]|\s{2,}/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

export const extractResumeFields = (text: string): ResumeFields => {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const summaryLines = extractSectionLines(lines, SECTION_HEADERS.summary);
  const summary = summaryLines.length > 0 ? summaryLines.join(" ") : lines.slice(0, 3).join(" ") || null;

  const skillsLines = extractSectionLines(lines, SECTION_HEADERS.skills);
  const skills = skillsLines.flatMap(splitItems);

  const education = extractSectionLines(lines, SECTION_HEADERS.education);
  const experience = extractSectionLines(lines, SECTION_HEADERS.experience);

  const languageLines = extractSectionLines(lines, SECTION_HEADERS.languages);
  const languages = languageLines.flatMap(splitItems);

  return {
    summary,
    skills,
    education,
    experience,
    languages,
  };
};
