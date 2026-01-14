import { describe, expect, it } from "vitest";
import { extractResumeFields } from "./extract";

describe("extractResumeFields", () => {
  it("extracts sections from resume text", () => {
    const text = [
      "Summary",
      "Junior developer focused on TypeScript.",
      "Skills",
      "JavaScript, TypeScript, React",
      "Education",
      "B.S. Computer Science - Example University",
      "Experience",
      "Software Intern - Example Co",
      "Languages",
      "English, Japanese",
    ].join("\n");

    const result = extractResumeFields(text);

    expect(result.summary).toBe("Junior developer focused on TypeScript.");
    expect(result.skills).toEqual(["JavaScript", "TypeScript", "React"]);
    expect(result.education).toEqual(["B.S. Computer Science - Example University"]);
    expect(result.experience).toEqual(["Software Intern - Example Co"]);
    expect(result.languages).toEqual(["English", "Japanese"]);
  });

  it("falls back to top lines when summary is missing", () => {
    const text = ["Alex Chen", "Entry-level Software Developer", "Tokyo, Japan"].join("\n");

    const result = extractResumeFields(text);

    expect(result.summary).toBe("Alex Chen Entry-level Software Developer Tokyo, Japan");
  });
});
