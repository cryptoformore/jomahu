import type { JobResult } from "@/lib/jobs/types";
import type { ResumeFields } from "@/lib/resume/extract";

const normalizeToken = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9+.#]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const extractJobText = (job: JobResult) =>
  [job.title, job.company, job.location ?? "", job.description ?? ""].join(" ");

const unique = (values: string[]) => Array.from(new Set(values));

export const scoreJob = (job: JobResult, resume: ResumeFields) => {
  const jobTokens = new Set(normalizeToken(extractJobText(job)));
  const skillTokens = unique(resume.skills.flatMap(normalizeToken));

  if (skillTokens.length === 0) {
    return { matchScore: 0, matchedSkills: [] };
  }

  const matchedSkills = skillTokens.filter((skill) => jobTokens.has(skill));
  const matchScore = Math.round((matchedSkills.length / skillTokens.length) * 100);

  return { matchScore, matchedSkills };
};

export const matchJobs = (jobs: JobResult[], resume?: ResumeFields | null) => {
  if (!resume) {
    return jobs;
  }

  const scored = jobs.map((job) => ({
    ...job,
    ...scoreJob(job, resume),
  }));

  return scored.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
};
