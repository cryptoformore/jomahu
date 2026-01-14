import { describe, expect, it, vi } from "vitest";

const mockAdzuna = vi.fn();
const mockFindwork = vi.fn();

vi.mock("@/lib/jobs/adzuna", () => ({
  fetchAdzunaJobs: mockAdzuna,
}));

vi.mock("@/lib/jobs/findwork", () => ({
  fetchFindworkJobs: mockFindwork,
}));

// Mock environment variables
vi.stubEnv("ADZUNA_ENABLED", "1");
vi.stubEnv("FINDWORK_ENABLED", "0"); // Disabled for debugging Adzuna

const { POST } = await import("./route");

describe("POST /api/jobs/search", () => {
  it("returns 400 when query is missing", async () => {
    const request = {
      json: async () => ({}),
    } as Request;

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it("returns combined jobs and match scores", async () => {
    mockAdzuna.mockResolvedValueOnce({
      jobs: [
        {
          id: "1",
          source: "adzuna",
          title: "React Developer",
          company: "Alpha",
          location: "Tokyo",
          description: "React and TypeScript",
          url: null,
          postedAt: null,
        },
      ],
      error: null,
    });

    // Findwork disabled, so not called
    const request = {
      json: async () => ({
        query: "developer",
        resume: {
          summary: "",
          skills: ["React", "TypeScript"],
          education: [],
          experience: [],
          languages: [],
        },
      }),
    } as Request;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.jobs).toHaveLength(1); // Only Adzuna jobs
    expect(body.jobs[0].id).toBe("1");
    expect(body.jobs[0].matchScore).toBe(100);
    expect(body.sources.findwork).toBe("disabled");
  });
});
