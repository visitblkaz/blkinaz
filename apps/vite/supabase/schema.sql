-- BLK in AZ — OPTIONAL Supabase schema for the public form inbox.
-- Site content (events, listings, categories, cities, copy) does NOT live here: it lives in the
-- GitHub repository as apps/vite/data/*.json. Supabase only collects what visitors send in from the
-- public forms, because those can't write to GitHub without putting a secret on the website.
-- Run once in the Supabase SQL Editor. Row level security stays ON for every table.

create table if not exists public.admins (
  user_id uuid primary key references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.submissions (
  id bigint generated always as identity primary key,
  kind text not null check (char_length(kind) <= 120),
  payload jsonb not null check (pg_column_size(payload) < 20000),
  status text not null default 'new' check (status in ('new','done')),
  created_at timestamptz not null default now()
);

-- Backup copy of weekly email signups (Brevo is the main list).
create table if not exists public.subscribers (
  email text primary key check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now()
);

-- Optional "Save my passport" (Passport page only). Visitors sign in with an emailed link, no password.
-- One row per person per month: stamp dates and bingo marks only. Photos are never sent here.
create table if not exists public.passports (
  user_id uuid not null references auth.users on delete cascade,
  month text not null check (month ~ '^\d{4}-\d{2}$'),
  name text not null default '' check (char_length(name) <= 40),
  stamps jsonb not null default '{}'::jsonb check (pg_column_size(stamps) < 20000),
  bingo jsonb check (pg_column_size(bingo) < 20000),
  stamped int not null default 0 check (stamped between 0 and 500),
  total int not null default 0 check (total between 0 and 500),
  updated_at timestamptz not null default now(),
  primary key (user_id, month)
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.admins enable row level security;
alter table public.submissions enable row level security;
alter table public.subscribers enable row level security;
alter table public.passports enable row level security;

create policy "Admins can see themselves" on public.admins for select to authenticated using (user_id = auth.uid());

create policy "Anyone can submit" on public.submissions for insert to anon, authenticated with check (status = 'new');
create policy "Admins can read submissions" on public.submissions for select to authenticated using (public.is_admin());
create policy "Admins can update submissions" on public.submissions for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete submissions" on public.submissions for delete to authenticated using (public.is_admin());

create policy "Anyone can subscribe" on public.subscribers for insert to anon, authenticated with check (true);
create policy "Admins can read subscribers" on public.subscribers for select to authenticated using (public.is_admin());
create policy "Admins can remove subscribers" on public.subscribers for delete to authenticated using (public.is_admin());

create policy "People read their own passport" on public.passports for select to authenticated using (user_id = auth.uid());
create policy "People save their own passport" on public.passports for insert to authenticated with check (user_id = auth.uid());
create policy "People update their own passport" on public.passports for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Admins can count passports" on public.passports for select to authenticated using (public.is_admin());

-- Save my passport: in Authentication → Sign In / Providers keep Email on and "Allow new users to sign up"
-- on (the emailed link creates the visitor's sign-in). Add your site address under Authentication →
-- URL Configuration → Redirect URLs, e.g. https://blkinaz.com/month-ahead/passport. Visitors who sign in
-- this way can only ever see their own passport row; the inbox stays limited to the admins table.
-- If you don't want passport saving, turn sign-ups off instead.
--
-- Create the webmaster in
-- Authentication → Users → Add user, then run with their email:
-- insert into public.admins (user_id) select id from auth.users where email = 'webmaster@visitblackarizona.com';
