# Short note: why I used AI this way, and what I'd improve

**Why this AI, and not a chatbot.** Performance reviews fail in two places: managers write vague comments ("good work, late on few tasks"), and employees get a list of numbers with no idea what to do next. I put AI exactly at those two points instead of adding a generic assistant.

For managers, the **Review Coach** rewrites rough notes into specific feedback, flags vague or harsh wording, and checks that the comment agrees with the scores (for example, Teamwork 2/5 with only praise). It never decides anything: the manager reviews the rewrite, and it cannot invent facts. It is told never to invent facts or insert placeholders: if the notes lack an example, the feedback stays general and the gap is flagged as vague. The suggestion lands in the comment box, where the manager can edit it, keep it, or restore their original notes.

For employees, **Growth Insights** turns months of scores and comments into a trend, a strongest area, one focus area and a measurable goal. The statistics are computed in code and only the explanation is written by the model, so the numbers can't be hallucinated.

I also made both features degrade gracefully. If the free-tier API is rate-limited, a rule-based version takes over and the UI says so. For a free API, I think reliability matters more than cleverness.

**With more time I would:**
1. Replace hardcoded users with Supabase Auth and proper row-level security (employees see only their own reviews).
2. Add a team-level view for managers: "who needs attention and why", plus detecting rating drift between managers.
3. Measure the coach: how often managers accept the rewrite, how much longer their comments get, and whether employees find the feedback more actionable.
4. Stream AI responses and add per-user rate limiting.
5. Add self-assessments and goal tracking, so Growth Insights can check whether last month's goal was met.
6. Write automated tests for the analytics code and the AI response validators.
