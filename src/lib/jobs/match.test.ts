import { describe, expect, it } from "vitest";
import { matchJobs, scoreJob } from "./match";
import type { JobResult } from "./types";
import type { ResumeFields } from "@/lib/resume/extract";

describe("scoreJob", () => {
  it("scores based on matched skills", () => {
    const job: JobResult = {
      id: "1",
      source: "adzuna",
      title: "Junior React Developer",
      company: "Example",
      location: "Tokyo",
      description: "Looking for React and TypeScript experience.",
      url: null,
      postedAt: null,
    };

    const resume: ResumeFields = {
      summary: "",
      skills: ["React", "TypeScript", "Node"],
      education: [],
      experience: [],
      languages: [],
    };

    const scored = scoreJob(job, resume);
    expect(scored.matchedSkills).toEqual(["react", "typescript"]);
    expect(scored.matchScore).toBe(67);
  });
});

describe("matchJobs", () => {
  it("sorts jobs by match score", () => {
    const resume: ResumeFields = {
      summary: "",
      skills: ["React", "TypeScript"],
      education: [],
      experience: [],
      languages: [],
    };

    const jobs: JobResult[] = [
      {
        id: "1",
        source: "adzuna",
        title: "Python Developer",
        company: "Alpha",
        location: null,
        description: "Python and Django",
        url: null,
        postedAt: null,
      },
      {
        id: "2",
        source: "findwork",
        title: "React Developer",
        company: "Beta",
        location: null,
        description: "React and TypeScript",
        url: null,
        postedAt: null,
      },
    ];

    const results = matchJobs(jobs, resume);
    expect(results[0].id).toBe("2");
    expect(results[0].matchScore).toBe(100);
  });
});
