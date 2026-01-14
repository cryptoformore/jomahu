import pdfParse from "pdf-parse";
import { extractResumeFields } from "@/lib/resume/extract";
import { runOcr } from "@/lib/resume/ocr";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 1_000_000;
const MIN_TEXT_LENGTH = 40;

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!file || typeof file === "string") {
    return Response.json({ error: "Missing resume file." }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE) {
    return Response.json({ error: "Resume must be 1MB or smaller." }, { status: 413 });
  }

  const fileName = file.name?.toLowerCase() ?? "";
  if (file.type !== "application/pdf" && !fileName.endsWith(".pdf")) {
    return Response.json({ error: "Only PDF resumes are supported." }, { status: 415 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  let text = "";
  let ocrUsed = false;

  try {
    const parsed = await pdfParse(buffer);
    text = parsed.text?.trim() ?? "";
  } catch {
    text = "";
  }

  if (text.length < MIN_TEXT_LENGTH) {
    const ocr = await runOcr({ file });
    if (!ocr.text) {
      return Response.json({ error: "OCR failed." }, { status: 422 });
    }
    text = ocr.text;
    ocrUsed = true;
  }

  const fields = extractResumeFields(text);

  return Response.json({ fields, ocrUsed });
}
