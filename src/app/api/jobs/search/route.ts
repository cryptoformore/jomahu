import { fetchAdzunaJobs } from "@/lib/jobs/adzuna";
import { fetchFindworkJobs } from "@/lib/jobs/findwork";
import { matchJobs } from "@/lib/jobs/match";
import type { JobSearchRequest } from "@/lib/jobs/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json()) as JobSearchRequest;

  if (!body?.query) {
    return Response.json({ error: "Missing search query." }, { status: 400 });
  }

  const adzunaEnabled = process.env.ADZUNA_ENABLED === "1";
  const findworkEnabled = process.env.FINDWORK_ENABLED === "1";

  const promises = [];

  if (adzunaEnabled) {
    promises.push(fetchAdzunaJobs({
      query: body.query,
      location: body.location,
      country: body.country,
    }));
  } else {
    promises.push(Promise.resolve({ jobs: [], error: "disabled" }));
  }

  if (findworkEnabled) {
    promises.push(fetchFindworkJobs({
      query: body.query,
      location: body.location,
    }));
  } else {
    promises.push(Promise.resolve({ jobs: [], error: "disabled" }));
  }

  const [adzuna, findwork] = await Promise.all(promises);

  const combined = [...adzuna.jobs, ...findwork.jobs];
  const jobs = matchJobs(combined, body.resume ?? null);

  return Response.json({
    jobs,
    sources: {
      adzuna: adzuna.error,
      findwork: findwork.error,
    },
  });
}
