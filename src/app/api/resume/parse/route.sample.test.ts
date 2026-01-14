import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const { POST } = await import("./route");

const samplePath = path.join(process.cwd(), "test_data", "sample_resume.pdf");

const createFileFromBuffer = (buffer: Buffer) =>
  ({
    name: "sample_resume.pdf",
    type: "application/pdf",
    size: buffer.length,
    arrayBuffer: async () => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
  }) as unknown as File;

const createFormData = (file: File) =>
  ({
    get: (key: string) => (key === "file" ? file : null),
  }) as FormData;

describe("POST /api/resume/parse with sample PDF", () => {
  it("extracts fields from sample resume", async () => {
    const buffer = fs.readFileSync(samplePath);
    const file = createFileFromBuffer(buffer);
    const formData = createFormData(file);
    const request = { formData: async () => formData } as Request;

    const response = await POST(request);

    if (response.status === 422 && !process.env.OCR_API_KEY) {
      return;
    }

    expect(response.status).toBe(200);
    const body = await response.json();

    expect(body.fields.summary).toBeTruthy();
    expect(
      body.fields.skills.length +
        body.fields.education.length +
        body.fields.experience.length +
        body.fields.languages.length
    ).toBeGreaterThan(0);
  });
});
