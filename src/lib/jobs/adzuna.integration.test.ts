import { describe, expect, it, vi } from "vitest";
import { buildAdzunaUrl } from "./adzuna";

describe("buildAdzunaUrl - integration test cases", () => {
  it("builds valid URL for supported countries", () => {
    const url = buildAdzunaUrl({
      query: "software engineer",
      country: "gb",
      env: {
        ADZUNA_APP_ID: "test_id",
        ADZUNA_APP_KEY: "test_key",
      },
    });

    expect(url).toContain("https://api.adzuna.com/v1/api/jobs/gb/search/1");
    expect(url).toContain("app_id=test_id");
    expect(url).toContain("app_key=test_key");
    expect(url).toContain("what=software+engineer");
  });

  it("includes location parameter", () => {
    const url = buildAdzunaUrl({
      query: "developer",
      location: "London",
      env: {
        ADZUNA_APP_ID: "test_id",
        ADZUNA_APP_KEY: "test_key",
      },
    });

    expect(url).toContain("where=London");
  });

  it("uses default country when not specified", () => {
    const url = buildAdzunaUrl({
      query: "developer",
      env: {
        ADZUNA_APP_ID: "test_id",
        ADZUNA_APP_KEY: "test_key",
        ADZUNA_COUNTRY: "gb",
      },
    });

    expect(url).toContain("/gb/search/1");
  });

  it("returns null when credentials missing", () => {
    const url = buildAdzunaUrl({
      query: "developer",
      env: {},
    });

    expect(url).toBeNull();
  });
});