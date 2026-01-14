type OcrEnv = {
  OCR_API_KEY?: string;
  OCR_API_URL?: string;
  OCR_LANGUAGE?: string;
};

type OcrParsedResult = {
  ParsedText?: string;
};

type OcrResponse = {
  ParsedResults?: OcrParsedResult[];
  IsErroredOnProcessing?: boolean;
  ErrorMessage?: string[];
};

const DEFAULT_OCR_URL = "https://api.ocr.space/parse/image";
const DEFAULT_LANGUAGE = "eng";

const getEnv = (env: NodeJS.ProcessEnv): OcrEnv => ({
  OCR_API_KEY: env.OCR_API_KEY,
  OCR_API_URL: env.OCR_API_URL,
  OCR_LANGUAGE: env.OCR_LANGUAGE,
});

const buildPayload = (file: File, language: string) => {
  const payload = new FormData();
  payload.append("language", language);
  payload.append("isOverlayRequired", "false");
  payload.append("file", file, file.name || "resume.pdf");
  return payload;
};

export const runOcr = async ({ file, env }: { file: File; env?: OcrEnv }) => {
  const resolvedEnv = env ?? getEnv(process.env);
  const apiKey = resolvedEnv.OCR_API_KEY;

  if (!apiKey) {
    return { text: null, error: "missing_ocr_api_key" };
  }

  const apiUrl = resolvedEnv.OCR_API_URL ?? DEFAULT_OCR_URL;
  const language = resolvedEnv.OCR_LANGUAGE ?? DEFAULT_LANGUAGE;

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      apikey: apiKey,
    },
    body: buildPayload(file, language),
  });

  if (!response.ok) {
    return { text: null, error: `ocr_${response.status}` };
  }

  const data = (await response.json()) as OcrResponse;

  if (data.IsErroredOnProcessing) {
    return { text: null, error: data.ErrorMessage?.[0] ?? "ocr_failed" };
  }

  const text = data.ParsedResults?.map((result) => result.ParsedText ?? "").join("\n").trim() ?? "";

  return { text: text.length > 0 ? text : null, error: null };
};
