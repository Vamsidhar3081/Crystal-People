-- Crystal People (Lite) - database schema
-- Run this first in Supabase: SQL Editor -> New query -> paste -> Run.

create table if not exists public.employees (
  id          text primary key,
  name        text not null,
  email       text not null unique,
  title       text not null,
  department  text not null,
  created_at  timestamptz not null default now()
);

-- One row per employee per month.
create table if not exists public.reviews (
  id              uuid primary key default gen_random_uuid(),
  employee_id     text not null references public.employees(id) on delete cascade,
  manager_id      text not null,
  review_month    date not null check (extract(day from review_month) = 1),
  output_quality  smallint not null check (output_quality between 1 and 5),
  attendance      smallint not null check (attendance between 1 and 5),
  teamwork        smallint not null check (teamwork between 1 and 5),
  overall         numeric(3,2) generated always as
                    (round((output_quality + attendance + teamwork) / 3.0, 2)) stored,
  comment         text not null check (char_length(btrim(comment)) >= 20),
  ai_assisted     boolean not null default false,   -- manager used the AI Review Coach's wording
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint reviews_one_per_employee_per_month unique (employee_id, review_month)
);

create index if not exists reviews_employee_month_idx
  on public.reviews (employee_id, review_month desc);

-- Keep updated_at honest when a manager edits a review.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists reviews_set_updated_at on public.reviews;
create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

-- Row level security.
-- PROTOTYPE POLICIES: the brief allows hardcoded users (no Supabase Auth), so the anon
-- key is allowed to read/write. For production, switch to Supabase Auth and restrict
-- employees to their own rows (see docs/TECHNICAL.md).
alter table public.employees enable row level security;
alter table public.reviews   enable row level security;

drop policy if exists "prototype: read employees" on public.employees;
drop policy if exists "prototype: read reviews"   on public.reviews;
drop policy if exists "prototype: insert reviews" on public.reviews;
drop policy if exists "prototype: update reviews" on public.reviews;

create policy "prototype: read employees" on public.employees for select to anon, authenticated using (true);
create policy "prototype: read reviews"   on public.reviews   for select to anon, authenticated using (true);
create policy "prototype: insert reviews" on public.reviews   for insert to anon, authenticated with check (true);
create policy "prototype: update reviews" on public.reviews   for update to anon, authenticated using (true) with check (true);
