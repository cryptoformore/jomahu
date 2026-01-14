import { describe, expect, it } from "vitest";
import { buildAuthOptions } from "./auth";

describe("buildAuthOptions", () => {
  it("throws when Google env vars are missing", () => {
    expect(() => buildAuthOptions({})).toThrow("Missing Google OAuth environment variables.");
  });

  it("creates a Google provider when env vars are present", () => {
    const options = buildAuthOptions({
      GOOGLE_CLIENT_ID: "test-client-id",
      GOOGLE_CLIENT_SECRET: "test-client-secret",
      NEXTAUTH_SECRET: "test-secret",
    });

    expect(options.providers?.[0]?.id).toBe("google");
    expect(options.session?.strategy).toBe("jwt");
  });
});
