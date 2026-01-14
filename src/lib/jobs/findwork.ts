import type { JobResult } from "@/lib/jobs/types";

type FindworkEnv = {
  FINDWORK_API_KEY?: string;
  FINDWORK_AUTH_SCHEME?: string;
};

type FindworkResult = {
  id?: string | number;
  role?: string;
  company_name?: string;
  location?: string | null;
  text?: string | null;
  description?: string | null;
  url?: string | null;
  date_posted?: string | null;
};

type FindworkResponse = {
  results?: FindworkResult[];
};

const BASE_URL = "https://findwork.dev/api/jobs";

const getEnv = (env: NodeJS.ProcessEnv): FindworkEnv => ({
  FINDWORK_API_KEY: env.FINDWORK_API_KEY,
  FINDWORK_AUTH_SCHEME: env.FINDWORK_AUTH_SCHEME,
});

const normalizeJob = (job: FindworkResult): JobResult => ({
  id: job.id ? job.id.toString() : "",
  source: "findwork",
  title: job.role ?? "",
  company: job.company_name ?? "",
  location: job.location ?? null,
  description: job.text ?? job.description ?? null,
  url: job.url ?? null,
  postedAt: job.date_posted ?? null,
});

export const fetchFindworkJobs = async ({
  query,
  location,
  env,
}: {
  query: string;
  location?: string | null;
  env?: FindworkEnv;
}) => {
  const resolvedEnv = env ?? getEnv(process.env);
  if (!resolvedEnv.FINDWORK_API_KEY) {
    return { jobs: [], error: "missing_findwork_api_key" };
  }

  const params = new URLSearchParams({
    search: query,
    sort_by: "relevance",
  });

  if (location) {
    params.set("location", location);
  }

  const scheme = resolvedEnv.FINDWORK_AUTH_SCHEME ?? "Bearer";
  const response = await fetch(`${BASE_URL}?${params.toString()}`, {
    method: "GET",
    headers: {
      Authorization: `${scheme} ${resolvedEnv.FINDWORK_API_KEY}`,
    },
  });

  if (!response.ok) {
    return { jobs: [], error: `findwork_${response.status}` };
  }

  const data = (await response.json()) as FindworkResponse;
  console.log("Findwork API Response:", data); // Debug: Log raw response
  const results = data.results ?? [];

  return { jobs: results.map(normalizeJob), error: null };
};
