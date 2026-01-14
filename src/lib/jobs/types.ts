import type { ResumeFields } from "@/lib/resume/extract";

export type JobSource = "adzuna" | "findwork";

export type JobResult = {
  id: string;
  source: JobSource;
  title: string;
  company: string;
  location: string | null;
  description: string | null;
  url: string | null;
  postedAt: string | null;
  matchScore?: number;
  matchedSkills?: string[];
};

export type JobSearchRequest = {
  query: string;
  location?: string | null;
  country?: string | null;
  resume?: ResumeFields | null;
};
