# Crystal People (Lite)

Monthly performance check-ins for a small team. Managers score people 1-5 on Output Quality, Attendance and Teamwork; employees see their history as a timeline. Two AI features make it smarter:

- **Review Coach** (manager): turns rough notes into specific feedback, flags vague or harsh wording, and checks the comment against the scores.
- **Growth Insights** (employee): trend, strongest area, focus area and a measurable goal, grounded in their real review history.

**Stack:** React (Vite) - Tailwind - Framer Motion - Recharts - Supabase - Groq (free) - Vercel

## Demo accounts

All passwords: `crystal123`

| Role | Email |
|---|---|
| Manager | `priya@crystal.demo` |
| Employee | `aarav@crystal.demo` (also `rohan@`, `ananya@`, `meera@`, ... any first name in the roster) |

Good employees to open: **Rohan** (declining), **Aarav** (improving), **Meera** (attendance issue), **Neha** (teamwork issue).

## Setup (about 10 minutes)

### 1. Supabase
1. Create a free project at https://supabase.com.
2. Open **SQL Editor**, run `supabase/schema.sql`, then run `supabase/seed.sql`.
3. Open **Project Settings -> API** and copy the **Project URL** and the **anon public** key.

### 2. Groq (free AI)
Create a key at https://console.groq.com/keys (no credit card needed).

### 3. Run locally
```bash
npm install
cp .env.example .env      # then fill in the three values
npm run dev
```
Open http://localhost:5173. The dev server also runs the `/api` functions, so the AI works locally with no extra tooling.

### 4. Deploy to Vercel (free Hobby plan)
1. Push this folder to a GitHub repo.
2. In Vercel: **Add New -> Project**, import the repo (Vite is detected automatically).
3. Add environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `GROQ_API_KEY`.
4. Deploy. Your hosted link is ready.

### 5. Keep the free Supabase project awake (recommended)
Free Supabase projects pause after a week of inactivity. Evaluators may open your link later, so:
1. GitHub repo -> **Settings -> Secrets and variables -> Actions -> Variables** -> add `APP_URL` = your Vercel URL (no trailing slash).
2. The included workflow `.github/workflows/keep-alive.yml` then pings `/api/health` daily, which queries the database.
3. Also open your Supabase dashboard occasionally while the assignment is being reviewed. If the project ever pauses, click **Resume project** in the dashboard.

## Project structure

```
api/ai.js            serverless AI endpoint (Groq key stays server-side)
api/_fallback.js     rule-based versions of both AI features (used if the LLM is unavailable)
api/health.js        DB ping for the keep-alive job
shared/analytics.js  trend/strength maths shared by the UI and the AI function
src/pages/           Login, ManagerDashboard, EmployeeDashboard
src/components/      ReviewDrawer, CoachPanel, InsightsCard, Timeline, TrendChart, ...
src/lib/             supabase client, review queries, AI client, hardcoded users
supabase/            schema.sql, seed.sql
docs/                TECHNICAL.md (one-pager), NOTE.md (why AI, what next)
```

## Notes
- Authentication is hardcoded on purpose (per the brief). RLS policies are open for the prototype; see `docs/TECHNICAL.md` for the production plan.
- If Groq is rate-limited or the key is missing, the AI features fall back to built-in rule-based analysis, and the UI says so.
