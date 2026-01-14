"use client";

import { useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import type { Session } from "next-auth";

type ParseResult = {
  summary: string | null;
  skills: string[];
  education: string[];
  experience: string[];
  languages: string[];
};

type JobResult = {
  id: string;
  source: "adzuna" | "findwork";
  title: string;
  company: string;
  location: string | null;
  description: string | null;
  url: string | null;
  postedAt: string | null;
  matchScore?: number;
  matchedSkills?: string[];
};

type JobSearchResponse = {
  jobs: JobResult[];
  sources: {
    adzuna: string | null;
    findwork: string | null;
  };
};

// Loading 状态组件
function LoadingView() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-10 text-slate-900">
      <div className="text-center">
        <div className="mb-4 inline-block animate-pulse rounded-full bg-slate-200 px-4 py-1.5 text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
          加载中...
        </div>
        <h1 className="text-3xl font-semibold text-slate-900">Jomahu</h1>
      </div>
    </main>
  );
}

// 未登录状态 - 只显示登录提示
function UnauthenticatedView() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-10 text-slate-900">
      <div className="mx-auto w-full max-w-md space-y-8">
        <header className="text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
            Job Match Hub
          </p>
          <h1 className="mb-4 text-3xl font-semibold text-slate-900">Jomahu</h1>
          <p className="text-sm text-slate-600">
            登录以使用全部功能：上传简历、搜索职位、查看匹配结果
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">请登录</h2>
              <p className="text-sm text-slate-500">使用 Google 账号登录以继续</p>
            </div>

            <button
              type="button"
              onClick={() => signIn("google")}
              className="flex w-full items-center justify-center gap-3 rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Sign in with Google
            </button>

            <div className="space-y-3 rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-700 uppercase tracking-wide">功能列表</p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-xs">📄</span>
                  上传并解析简历
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-xs">🔍</span>
                  搜索匹配职位
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-xs">📊</span>
                  查看匹配度评分
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-xs">🎯</span>
                  智能职位推荐
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

// 已登录状态 - 显示完整功能
function AuthenticatedView({ session }: { session: Session }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [result, setResult] = useState<ParseResult | null>(null);
  const [jobs, setJobs] = useState<JobResult[]>([]);
  const [query, setQuery] = useState("junior software developer");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("jp");
  const [sourceErrors, setSourceErrors] = useState<JobSearchResponse["sources"] | null>(null);
  const [viewMode, setViewMode] = useState<"card" | "list">("card");

  const getScoreColor = (score: number | undefined) => {
    if (score === undefined) return "hsl(0, 0%, 50%)"; // Gray for N/A
    const hue = (score / 100) * 120; // 0 = red, 120 = green
    return `hsl(${hue}, 70%, 50%)`;
  };

  const getScoreText = (score: number | undefined) => {
    return score !== undefined ? `${score}%` : "N/A";
  };

  const generateQueryFromResume = (resume: ParseResult): string => {
    const primarySkills = resume.skills.slice(0, 3).map(skill =>
      skill.replace(/[^a-zA-Z\s]/g, "").trim()
    ).filter(Boolean);

    const level = resume.experience.some(exp => exp.toLowerCase().includes("senior")) ? "senior" : "junior";
    const role = "software engineer";

    return `${level} ${role} ${primarySkills.join(" ")}`.trim();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setResult(null);

    const form = event.currentTarget;
    const fileInput = form.elements.namedItem("resume") as HTMLInputElement | null;

    if (!fileInput?.files?.[0]) {
      setError("Please select a PDF resume.");
      return;
    }

    setIsSubmitting(true);

    try {
      const body = new FormData();
      body.append("file", fileInput.files[0]);

      const response = await fetch("/api/resume/parse", {
        method: "POST",
        body,
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Failed to parse resume.");
      }

      const payload = (await response.json()) as { fields: ParseResult };
      setResult(payload.fields);
      form.reset();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unexpected error.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSearch = async () => {
    setSearchError(null);
    setSourceErrors(null);
    setJobs([]);

    const searchQuery = result ? generateQueryFromResume(result) : query;
    if (!searchQuery.trim()) {
      setSearchError("Enter a search query or upload a resume first.");
      return;
    }

    setIsSearching(true);

    try {
      const response = await fetch("/api/jobs/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: searchQuery,
          location: location || null,
          country: country || null,
          resume: result,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Failed to search jobs.");
      }

      const payload = (await response.json()) as JobSearchResponse;
      setJobs(payload.jobs);
      setSourceErrors(payload.sources);
    } catch (caughtError) {
      setSearchError(caughtError instanceof Error ? caughtError.message : "Unexpected error.");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 text-slate-900">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
        <header className="flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Job Match Hub</p>
          <h1 className="text-3xl font-semibold text-slate-900">Jomahu</h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Upload your resume and pull matched jobs from Adzuna and Findwork.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Google Sign-In</h2>
              <p className="text-sm text-slate-500">Connected</p>
            </div>
            <div className="flex items-center gap-4">
              {session.user?.image && (
                <img
                  src={session.user.image}
                  alt="Profile"
                  className="h-8 w-8 rounded-full"
                />
              )}
              <div>
                <p className="text-sm font-medium text-slate-700">{session.user?.name}</p>
                <p className="text-xs text-slate-500">{session.user?.email}</p>
              </div>
              <button
                type="button"
                onClick={() => signOut()}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-slate-300"
              >
                Sign out
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-lg font-semibold">Upload Resume</h2>
              <p className="text-sm text-slate-500">PDF only, up to 1MB.</p>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                name="resume"
                accept="application/pdf"
                className="w-full max-w-sm text-sm text-slate-600 file:mr-4 file:rounded-md file:border file:border-slate-200 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Parsing..." : "Parse Resume"}
              </button>
            </form>
            {error && <p className="text-sm text-rose-500">{error}</p>}
            {result && (
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                <h3 className="text-sm font-semibold text-slate-700">Resume Summary</h3>
                <div className="mt-2 space-y-3">
                  {result.summary && (
                    <div>
                      <h4 className="text-xs font-medium text-slate-600 uppercase tracking-wide">Summary</h4>
                      <p className="text-sm text-slate-700">{result.summary}</p>
                    </div>
                  )}
                  {result.skills.length > 0 && (
                    <div>
                      <h4 className="text-xs font-medium text-slate-600 uppercase tracking-wide">Skills</h4>
                      <p className="text-sm text-slate-700">{result.skills.slice(0, 5).join(", ")}{result.skills.length > 5 ? "..." : ""}</p>
                    </div>
                  )}
                  {result.experience.length > 0 && (
                    <div>
                      <h4 className="text-xs font-medium text-slate-600 uppercase tracking-wide">Experience</h4>
                      <p className="text-sm text-slate-700">{result.experience.slice(0, 2).join(" | ")}{result.experience.length > 2 ? "..." : ""}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5">
            <div>
              <h2 className="text-lg font-semibold">Search Jobs</h2>
              <p className="text-sm text-slate-500">Use resume data for better matching.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                Query
                <input
                  value={result ? generateQueryFromResume(result) : query}
                  onChange={(event) => setQuery(event.target.value)}
                  disabled={!!result}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 disabled:bg-slate-50 disabled:text-slate-500"
                />
                {result && <span className="text-xs text-slate-500">Auto-generated from resume</span>}
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                Location
                <input
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                Adzuna Country (ISO)
                <input
                  value={country}
                  onChange={(event) => setCountry(event.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSearch}
                disabled={isSearching}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSearching ? "Searching..." : "Find Jobs"}
              </button>
              {searchError && <p className="text-sm text-rose-500">{searchError}</p>}
            </div>
            {sourceErrors && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
                {sourceErrors.adzuna && sourceErrors.adzuna !== "unsupported_country" && <p>Adzuna: {sourceErrors.adzuna}</p>}
                {sourceErrors.findwork && sourceErrors.findwork !== "unsupported_country" && <p>Findwork: {sourceErrors.findwork}</p>}
              </div>
            )}
            {jobs.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-700">Results</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">{jobs.length} roles</span>
                    <div className="flex rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setViewMode("card")}
                        className={`px-3 py-1 text-xs font-medium rounded-l-lg ${
                          viewMode === "card"
                            ? "bg-slate-900 text-white"
                            : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        Cards
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode("list")}
                        className={`px-3 py-1 text-xs font-medium rounded-r-lg ${
                          viewMode === "list"
                            ? "bg-slate-900 text-white"
                            : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        List
                      </button>
                    </div>
                  </div>
                </div>
                {viewMode === "card" ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {jobs.map((job) => (
                      <div
                        key={`${job.source}-${job.id}`}
                        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                      >
                        <div className="flex flex-col gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="text-base font-semibold text-slate-900">
                              {job.title}
                            </strong>
                            <span
                              className="rounded-full px-2 py-0.5 text-xs font-medium text-white"
                              style={{ backgroundColor: getScoreColor(job.matchScore) }}
                            >
                              {getScoreText(job.matchScore)}
                            </span>
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                              {job.source}
                            </span>
                          </div>
                          <div className="text-sm text-slate-600">
                            {job.company}
                            {job.location ? ` · ${job.location}` : ""}
                          </div>
                          {job.description && (
                            <p className="line-clamp-2 text-sm text-slate-600">{job.description}</p>
                          )}
                          <div>
                            {job.url && (
                              <a
                                href={job.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-medium text-slate-900 underline-offset-4 hover:underline"
                              >
                                View job
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {jobs.map((job) => (
                      <div
                        key={`${job.source}-${job.id}`}
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 shadow-sm"
                      >
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <strong className="text-sm font-semibold text-slate-900">
                              {job.title}
                            </strong>
                            <span className="text-xs text-slate-600">at {job.company}</span>
                            {job.location && (
                              <span className="text-xs text-slate-500">· {job.location}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-slate-500">{job.source}</span>
                            {job.url && (
                              <a
                                href={job.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-medium text-slate-900 underline-offset-4 hover:underline"
                              >
                                View job
                              </a>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className="rounded-full px-2 py-0.5 text-xs font-medium text-white"
                            style={{ backgroundColor: getScoreColor(job.matchScore) }}
                          >
                            {getScoreText(job.matchScore)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

// 主组件 - 根据认证状态显示不同视图
export default function ResumePortal() {
  const { data: session, status } = useSession();

  // 加载状态
  if (status === "loading") {
    return <LoadingView />;
  }

  // 未登录状态
  if (status === "unauthenticated") {
    return <UnauthenticatedView />;
  }

  // 已登录状态
  return <AuthenticatedView session={session!} />;
}
