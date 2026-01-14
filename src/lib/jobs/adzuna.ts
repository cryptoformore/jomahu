import type { JobResult } from "@/lib/jobs/types";

type AdzunaEnv = {
  ADZUNA_APP_ID?: string;
  ADZUNA_APP_KEY?: string;
  ADZUNA_COUNTRY?: string;
};

type AdzunaCompany = {
  display_name?: string;
};

type AdzunaLocation = {
  display_name?: string;
};

type AdzunaResult = {
  id?: string | number;
  title?: string;
  description?: string;
  redirect_url?: string;
  created?: string;
  company?: AdzunaCompany;
  location?: AdzunaLocation;
};

type AdzunaResponse = {
  results?: AdzunaResult[];
  exception?: string;
};

const DEFAULT_COUNTRY = "jp";
const BASE_URL = "https://api.adzuna.com/v1/api/jobs";

const getEnv = (env: NodeJS.ProcessEnv): AdzunaEnv => ({
  ADZUNA_APP_ID: env.ADZUNA_APP_ID,
  ADZUNA_APP_KEY: env.ADZUNA_APP_KEY,
  ADZUNA_COUNTRY: env.ADZUNA_COUNTRY,
});

export const buildAdzunaUrl = ({
  query,
  location,
  country,
  page = 1,
  resultsPerPage = 20,
  env,
}: {
  query: string;
  location?: string | null;
  country?: string | null;
  page?: number;
  resultsPerPage?: number;
  env: AdzunaEnv;
}) => {
  if (!env.ADZUNA_APP_ID || !env.ADZUNA_APP_KEY) {
    return null;
  }

  const resolvedCountry = (country || env.ADZUNA_COUNTRY || DEFAULT_COUNTRY).toLowerCase();
  const params = new URLSearchParams({
    app_id: env.ADZUNA_APP_ID,
    app_key: env.ADZUNA_APP_KEY,
    what: query,
    "content-type": "application/json",
    results_per_page: resultsPerPage.toString(),
  });

  if (location) {
    params.set("where", location);
  }

  return `${BASE_URL}/${resolvedCountry}/search/${page}?${params.toString()}`;
};

const normalizeJob = (job: AdzunaResult): JobResult => ({
  id: job.id ? job.id.toString() : "",
  source: "adzuna",
  title: job.title ?? "",
  company: job.company?.display_name ?? "",
  location: job.location?.display_name ?? null,
  description: job.description ?? null,
  url: job.redirect_url ?? null,
  postedAt: job.created ?? null,
});

export const fetchAdzunaJobs = async ({
  query,
  location,
  country,
  env,
}: {
  query: string;
  location?: string | null;
  country?: string | null;
  env?: AdzunaEnv;
}) => {
  const resolvedEnv = env ?? getEnv(process.env);
  const url = buildAdzunaUrl({ query, location, country, env: resolvedEnv });

  if (!url) {
    return { jobs: [], error: "missing_adzuna_credentials" };
  }

  console.log("Adzuna API URL:", url); // Debug: Log the full URL

  const response = await fetch(url, { method: "GET" });
  if (!response.ok) {
    return { jobs: [], error: `adzuna_${response.status}` };
  }

  const data = (await response.json()) as AdzunaResponse;
  console.log("Adzuna API Response:", data); // Debug: Log raw response

  // Handle unsupported country error
  if (data.exception === "UNSUPPORTED_COUNTRY") {
    return { jobs: [], error: "unsupported_country" };
  }

  const results = data.results ?? [];

  return { jobs: results.map(normalizeJob), error: null };
};
