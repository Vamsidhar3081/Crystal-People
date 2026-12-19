# Crystal People (Lite) - Technical Document

**Stack:** React 18 (Vite), Tailwind CSS, Framer Motion, Recharts, Supabase (Postgres), Groq (GPT-OSS 120B), Vercel

## Architecture

```
Browser (React SPA)
 |-- supabase-js ----------> Supabase Postgres (reviews, employees)
 '-- fetch /api/ai --------> Vercel serverless function --> Groq API
```

There is no custom server. Supabase's auto-generated REST API handles all reads and writes. The only server code is `api/ai.js`, which keeps the Groq key out of the browser. `api/health.js` is pinged daily by a GitHub Action so the free Supabase project is not paused for inactivity.

## Data model

`reviews` stores one row per employee per month: `employee_id`, `manager_id`, `review_month`, `output_quality`, `attendance`, `teamwork` (each 1-5, enforced by CHECK), `comment` (min 20 characters), `ai_assisted`, `created_at`, `updated_at`, and a generated `overall` average. `UNIQUE (employee_id, review_month)` guarantees one review per month, and re-submitting updates it (upsert). `employees` mirrors the hardcoded roster for referential integrity.

## Roles and login

Hardcoded users (1 manager, 20 employees) with the session in `sessionStorage`. Routes are guarded by role.

## How the AI works

**Review Coach (manager).** The manager writes rough notes, scores the three areas and clicks *Improve with AI*. The API returns a rewritten comment, flags for vague or harsh wording, and a check of the comment against the scores. The suggestion appears in the comment box and can be edited, kept or undone. A rating mismatch is shown as a non-blocking hint.

**Growth Insights (employee).** The API loads the employee's reviews from Supabase and computes trend, strongest and weakest areas in code. The LLM receives those facts plus the manager comments and writes the explanation, goal and actions. Names, numbers and trend labels always come from our own calculations, so they cannot be hallucinated.

**Guardrails.** The prompts forbid invented facts, placeholders and numeric scores in comments. Output is requested as JSON and every field is validated and length-capped. If Groq is rate-limited, slow, unreachable or returns unusable output, both features fall back to rule-based versions (`api/_fallback.js`) and the UI says so. Logs never contain API keys, comments or request payloads.

## Security (prototype scope)

The Groq key is server-side only. Row-level security is enabled, but policies are open to the anon role because the brief allows hardcoded users, so passwords are visible in the client bundle. **Production path:** Supabase Auth, with RLS so employees read only their own rows and only managers insert or update, plus authenticated, rate-limited AI calls.