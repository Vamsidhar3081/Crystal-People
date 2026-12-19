# Crystal People (Lite)

Monthly performance check-ins for a small team. Managers score people 1-5 on Output Quality, Attendance and Teamwork and write a comment; employees see their score history and manager feedback as a timeline. Two AI features make the tool smarter.

**Live demo:** https://YOUR-APP.vercel.app
**Source:** https://github.com/Vamsidhar3081/Crystal-People

**Stack:** React (Vite) - Tailwind CSS - Framer Motion - Recharts - Supabase (Postgres) - Groq (GPT-OSS 120B, free tier) - Vercel

## Demo accounts

Password for every account: `crystal123`

| Role | Email |
|---|---|
| Manager | `priya@crystal.demo` |
| Employee | `siddharth@crystal.demo` |

Any employee in the roster works with their first name, for example `aarav@`, `rohan@`, `ananya@`, `meera@`, `neha@` (all `@crystal.demo`). Useful ones to open:

- **Rohan**: scores declining over time
- **Aarav**: scores improving
- **Meera**: attendance is her weak area
- **Neha**: teamwork is her weak area

## What it does

**Manager**
- Team dashboard with reviews done, pending, team average and people who need attention.
- Review any employee for any of the last six months: score 1-5 on three areas, write a comment, submit. Submitting the same month again updates the review.
- Team trend chart, search, and filters for pending or reviewed.

**Employee**
- Latest overall score, per-area scores with change since last month, and a trend chart.
- Feedback timeline with the manager's comment for every month.
- AI Growth Insights (below).

## How AI is used

**Review Coach (manager side).** In the review form, the manager writes rough notes and clicks *Improve with AI*. The AI rewrites them into specific, constructive feedback, flags vague or harsh wording, and checks that