# Agent Guidelines for Jomahu

## Build & Test Commands

### Essential Commands
```bash
# Development
npm run dev          # Start Next.js dev server

# Build & Lint
npm run build        # Production build
npm run lint         # ESLint check

# Testing
npm run test         # Run all tests (Vitest)
npm run test -- src/lib/jobs/adzuna.test.ts  # Run single test file
npm run test -- -t "builds url"              # Run tests matching pattern
```

## Code Style Guidelines

### Imports
- **ALWAYS use `@/` alias** for src directory imports
- ✅ `import { JobResult } from "@/types/job.types"`
- ❌ `import { JobResult } from "../types/job.types"`

### Naming Conventions
- **Components**: PascalCase (`ResumePortal`, `JobComponents`)
- **Functions/Variables**: camelCase (`fetchJobs`, `jobCount`)
- **Types/Interfaces**: PascalCase (`JobResult`, `SalaryInfo`)
- **Constants**: UPPER_SNAKE_CASE (`DEFAULT_COUNTRY`, `BASE_URL`)
- **Files**: kebab-case (`job.mapper.ts`, `keyword.aggregator.ts`)

### TypeScript
- **Strict mode enabled** - no `any` types allowed
- Use `interface` for object shapes with potential extension
- Use `type` for unions, primitives, mapped types
- Prefer nullish coalescing (`??`) over OR (`||`) for null checks
- Return error objects: `{ jobs: [], error: "error_code" }`

### File Organization
- **All source code MUST be in `src/`**
- Tests co-located: `adzuna.ts` → `adzuna.test.ts` or `adzuna.integration.test.ts`
- Structure by feature:
  ```
  src/
  ├── types/           # Shared type definitions
  ├── lib/             # Core libraries (jobs, resume, auth)
  ├── components/      # React components
  ├── app/             # Next.js App Router (pages, API routes)
  ├── config/          # Configuration files
  └── test/            # Test setup files
  ```

### Error Handling
- Return error objects with string codes, not throw
- Pattern: `{ data: null, error: "specific_error_code" }`
- Log API URLs/responses for debugging (see adzuna.ts)
- Handle missing data gracefully: `job.company?.display_name ?? ""`

### Testing (Vitest)
- Use `describe`, `it`, `expect` from "vitest"
- Mock with `vi.fn()` and `vi.mock()`
- Mock env vars: `vi.stubEnv("ADZUNA_ENABLED", "1")`
- Structure:
  ```typescript
  describe("functionName", () => {
    it("does X", () => {
      expect(result).toBe(expected);
    });
  });
  ```

### Comments & Documentation
- **Chinese comments are standard** in this codebase
- Add inline comments for complex logic
- Document public functions with purpose
- Keep docs in `docs/` directory, co-locate with source

## Linting & Formatting
- ESLint config: `eslint.config.mjs` (extends next/core-web-vitals, next/typescript)
- No Prettier config - follow ESLint rules
- Fix before committing: `npm run lint`

## Before Submitting Work
- [ ] All code in `src/` directory
- [ ] Uses `@/` imports
- [ ] Tests passing: `npm run test`
- [ ] Lint clean: `npm run lint`
- [ ] No type errors
- [ ] Error handling follows pattern
- [ ] Comments in Chinese where appropriate

## Project-Specific Notes
- Next.js 16.1.1 with App Router
- Vitest + jsdom for testing
- Type aliases configured: `@/*` → `./src/*`
- API routes in `src/app/api/`
- Components in `src/components/`
- Libraries in `src/lib/` (jobs, resume, auth)
- Environment variables: ADZUNA_APP_ID, ADZUNA_APP_KEY, FINDWORK_API_KEY

## Quick Reference
```typescript
// Correct import pattern
import { type JobResult } from "@/lib/jobs/types";

// Error handling pattern
if (!url) {
  return { jobs: [], error: "missing_credentials" };
}

// Type-safe null checks
const company = job.company?.display_name ?? "Unknown";

// Test mocking
vi.mock("@/lib/jobs/adzuna", () => ({
  fetchAdzunaJobs: mockFn,
}));
```
