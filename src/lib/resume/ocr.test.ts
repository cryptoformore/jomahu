import { afterEach, describe, expect, it, vi } from "vitest";
import { runOcr } from "./ocr";

const createFile = () => new File(["data"], "resume.pdf", { type: "application/pdf" });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("runOcr", () => {
  it("returns error when API key is missing", async () => {
    const result = await runOcr({ file: createFile(), env: {} });

    expect(result.text).toBeNull();
    expect(result.error).toBe("missing_ocr_api_key");
  });

  it("returns parsed text when API succeeds", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          ParsedResults: [{ ParsedText: "OCR text" }],
          IsErroredOnProcessing: false,
        }),
        { status: 200 }
      )
    );

    vi.stubGlobal("fetch", fetchMock);

    const result = await runOcr({
      file: createFile(),
      env: {
        OCR_API_KEY: "key",
        OCR_API_URL: "https://example.com",
        OCR_LANGUAGE: "eng",
      },
    });

    expect(result.text).toBe("OCR text");
    expect(result.error).toBeNull();
  });
});
