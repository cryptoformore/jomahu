import { describe, expect, it } from "vitest";
import { buildAdzunaUrl } from "./adzuna";

describe("buildAdzunaUrl", () => {
  it("returns null when credentials missing", () => {
    const url = buildAdzunaUrl({
      query: "software developer",
      env: {},
    });

    expect(url).toBeNull();
  });

  it("builds url with query and location", () => {
    const url = buildAdzunaUrl({
      query: "software developer",
      location: "Tokyo",
      country: "jp",
      env: {
        ADZUNA_APP_ID: "app",
        ADZUNA_APP_KEY: "key",
      },
    });

    expect(url).toContain("/jp/search/1");
    expect(url).toContain("what=software+developer");
    expect(url).toContain("where=Tokyo");
  });
});
