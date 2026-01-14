import { beforeEach, describe, expect, it, vi } from "vitest";

const mockPdfParse = vi.fn();
const mockRunOcr = vi.fn();

vi.mock("pdf-parse", () => ({
  default: mockPdfParse,
}));

vi.mock("@/lib/resume/ocr", () => ({
  runOcr: mockRunOcr,
}));

const { POST } = await import("./route");

const createMockFile = ({
  name,
  type,
  size,
}: {
  name: string;
  type: string;
  size: number;
}) =>
  ({
    name,
    type,
    size,
    arrayBuffer: async () => new Uint8Array(size).buffer,
  }) as unknown as File;

const createFormData = (file?: File) =>
  ({
    get: (key: string) => (key === "file" ? file ?? null : null),
  }) as FormData;

beforeEach(() => {
  mockPdfParse.mockReset();
  mockRunOcr.mockReset();
});

describe("POST /api/resume/parse", () => {
  it("returns 400 when file is missing", async () => {
    const formData = createFormData();
    const request = { formData: async () => formData } as Request;

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it("returns 415 when file is not a PDF", async () => {
    const file = createMockFile({ name: "resume.txt", type: "text/plain", size: 5 });
    const formData = createFormData(file);
    const request = { formData: async () => formData } as Request;

    const response = await POST(request);
    expect(response.status).toBe(415);
  });

  it("returns 413 when file is too large", async () => {
    const file = createMockFile({
      name: "resume.pdf",
      type: "application/pdf",
      size: 1_000_001,
    });
    const formData = createFormData(file);
    const request = { formData: async () => formData } as Request;

    const response = await POST(request);
    expect(response.status).toBe(413);
  });

  it("parses resume and returns fields without OCR", async () => {
    mockPdfParse.mockResolvedValueOnce({
      text: [
        "Summary",
        "Resume summary.",
        "Skills",
        "Node.js, TypeScript",
        "Education",
        "Example University",
        "Experience",
        "Junior Developer",
        "Languages",
        "English",
      ].join("\n"),
    });

    const file = createMockFile({ name: "resume.pdf", type: "application/pdf", size: 12 });
    const formData = createFormData(file);
    const request = { formData: async () => formData } as Request;

    const response = await POST(request);

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.fields.skills).toEqual(["Node.js", "TypeScript"]);
    expect(body.ocrUsed).toBe(false);
    expect(mockRunOcr).not.toHaveBeenCalled();
  });

  it("uses OCR when PDF text is empty", async () => {
    mockPdfParse.mockResolvedValueOnce({ text: "" });
    mockRunOcr.mockResolvedValueOnce({
      text: ["Summary", "OCR summary", "Skills", "React"].join("\n"),
      error: null,
    });

    const file = createMockFile({ name: "resume.pdf", type: "application/pdf", size: 12 });
    const formData = createFormData(file);
    const request = { formData: async () => formData } as Request;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.fields.skills).toEqual(["React"]);
    expect(body.ocrUsed).toBe(true);
  });

  it("uses OCR when PDF parsing fails", async () => {
    mockPdfParse.mockRejectedValueOnce(new Error("bad XRef entry"));
    mockRunOcr.mockResolvedValueOnce({
      text: ["Summary", "OCR fallback", "Skills", "Go"].join("\n"),
      error: null,
    });

    const file = createMockFile({ name: "resume.pdf", type: "application/pdf", size: 12 });
    const formData = createFormData(file);
    const request = { formData: async () => formData } as Request;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.fields.skills).toEqual(["Go"]);
    expect(body.ocrUsed).toBe(true);
  });
});
