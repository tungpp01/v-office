-- V-Office Phase 1: Full Database Schema + Strict RLS + Stateful Rate Limiting
-- Every table has Row Level Security enabled. Private tables grant ZERO access to anon/authenticated.

create extension if not exists pgcrypto;

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. admin_users (server-side admin allowlist for Phase 2+)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique check (char_length(email) <= 160),
  role text not null default 'admin' check (role in ('admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. offices (10+ Hanoi office locations)
create table if not exists public.offices (
  id text primary key check (char_length(id) between 2 and 100),
  name text not null check (char_length(name) <= 160),
  building text not null check (char_length(building) <= 120),
  district text not null check (char_length(district) <= 60),
  address text not null check (char_length(address) <= 280),
  type text not null check (char_length(type) <= 60),
  grade text not null check (grade in ('A', 'B', 'C')),
  price_per_sqm_usd numeric(10, 2) not null check (price_per_sqm_usd >= 0),
  service_fee_per_sqm_usd numeric(10, 2) not null default 0 check (service_fee_per_sqm_usd >= 0),
  min_area_sqm integer not null check (min_area_sqm > 0),
  max_area_sqm integer not null check (max_area_sqm >= min_area_sqm),
  available_units integer not null default 1 check (available_units >= 0),
  image_url text not null check (char_length(image_url) <= 500),
  highlights jsonb not null default '[]'::jsonb,
  amenities jsonb not null default '[]'::jsonb,
  description text not null check (char_length(description) <= 2000),
  featured boolean not null default false,
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_offices_district_visible on public.offices (district, is_visible, sort_order);

create trigger trg_offices_updated_at
before update on public.offices
for each row execute function public.set_updated_at();

-- 3. district_contents (SEO & editorial copy for 7 Hanoi districts)
create table if not exists public.district_contents (
  slug text primary key check (char_length(slug) <= 60),
  district text not null unique check (char_length(district) <= 60),
  seo_title text not null check (char_length(seo_title) <= 160),
  seo_description text not null check (char_length(seo_description) <= 320),
  intro_copy text not null check (char_length(intro_copy) <= 1500),
  highlights jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create trigger trg_district_contents_updated_at
before update on public.district_contents
for each row execute function public.set_updated_at();

-- 4. articles (SEO guide / blog posts)
create table if not exists public.articles (
  slug text primary key check (char_length(slug) <= 120),
  title text not null check (char_length(title) <= 180),
  description text not null check (char_length(description) <= 360),
  category text not null check (char_length(category) <= 60),
  published_at date not null default current_date,
  read_minutes integer not null default 4 check (read_minutes > 0),
  image_url text not null check (char_length(image_url) <= 500),
  sections jsonb not null default '[]'::jsonb,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_articles_updated_at
before update on public.articles
for each row execute function public.set_updated_at();

-- 5. faqs (FAQ items matching FAQPage JSON-LD)
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null check (char_length(question) <= 240),
  answer text not null check (char_length(answer) <= 1500),
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  updated_at timestamptz not null default now()
);

create trigger trg_faqs_updated_at
before update on public.faqs
for each row execute function public.set_updated_at();

-- 6. testimonials (customer reviews)
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null check (char_length(quote) <= 1000),
  author text not null check (char_length(author) <= 120),
  role text not null check (char_length(role) <= 160),
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  updated_at timestamptz not null default now()
);

create trigger trg_testimonials_updated_at
before update on public.testimonials
for each row execute function public.set_updated_at();

-- 7. site_settings (singleton: hero, bento, process, contact, SEO defaults)
create table if not exists public.site_settings (
  id text primary key check (id = 'default'),
  hero_eyebrow text not null check (char_length(hero_eyebrow) <= 120),
  hero_title text not null check (char_length(hero_title) <= 160),
  hero_subtitle text not null check (char_length(hero_subtitle) <= 400),
  hero_scenes jsonb not null default '[]'::jsonb,
  bento_items jsonb not null default '[]'::jsonb,
  process_steps jsonb not null default '[]'::jsonb,
  hotline text not null check (char_length(hotline) <= 30),
  email text not null check (char_length(email) <= 160),
  headquarters_address text not null check (char_length(headquarters_address) <= 280),
  seo_title text not null check (char_length(seo_title) <= 160),
  seo_description text not null check (char_length(seo_description) <= 320),
  seo_og_image text not null check (char_length(seo_og_image) <= 500),
  updated_at timestamptz not null default now()
);

create trigger trg_site_settings_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

-- 8. leads (customer tour & quote requests)
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique check (char_length(reference_code) <= 32),
  idempotency_key text unique check (idempotency_key is null or char_length(idempotency_key) <= 80),
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text not null check (char_length(phone) between 9 and 24),
  email text not null check (char_length(email) <= 160),
  office_id text not null references public.offices(id) on update cascade,
  office_name text not null check (char_length(office_name) <= 160),
  preferred_date date not null,
  note text not null default '' check (char_length(note) <= 1000),
  consent_accepted boolean not null default true check (consent_accepted = true),
  consent_accepted_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'contacted', 'scheduled', 'closed', 'spam')),
  source_referrer text not null default 'direct' check (char_length(source_referrer) <= 200),
  email_status text not null default 'pending' check (email_status in ('pending', 'sent', 'failed', 'skipped')),
  email_error text check (email_error is null or char_length(email_error) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_leads_created_at on public.leads (created_at desc);
create index if not exists idx_leads_status on public.leads (status);
create index if not exists idx_leads_office_id on public.leads (office_id);

create trigger trg_leads_updated_at
before update on public.leads
for each row execute function public.set_updated_at();

-- 9. notification_recipients (Phase 2 multi-email settings)
create table if not exists public.notification_recipients (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 160),
  label text not null default '' check (char_length(label) <= 100),
  is_enabled boolean not null default true,
  last_test_sent_at timestamptz,
  created_at timestamptz not null default now()
);

-- 10. analytics_events (Phase 4 privacy-safe analytics, zero PII)
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('page_view', 'office_view', 'lead_submit')),
  path text not null check (char_length(path) <= 200),
  office_id text references public.offices(id) on delete set null,
  referrer_domain text not null default 'direct' check (char_length(referrer_domain) <= 120),
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_created_at on public.analytics_events (created_at desc);
create index if not exists idx_analytics_event_type on public.analytics_events (event_type, created_at desc);

-- 11. rate_limits (stateful serverless rate limiting for /api/leads and /api/analytics/event)
create table if not exists public.rate_limits (
  key_hash text primary key check (char_length(key_hash) <= 128),
  hit_count integer not null default 1 check (hit_count >= 1),
  window_expires_at timestamptz not null
);

create index if not exists idx_rate_limits_expires on public.rate_limits (window_expires_at);

-- Atomic rate limit check function (service_role only)
create or replace function public.check_rate_limit(
  p_key_hash text,
  p_max_hits integer,
  p_window_seconds integer
)
returns table(allowed boolean, current_hits integer, retry_after_seconds integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := now();
  v_expires timestamptz := v_now + make_interval(secs => p_window_seconds);
  v_hits integer;
  v_window_end timestamptz;
begin
  -- Opportunistic cleanup of expired entries
  delete from public.rate_limits where window_expires_at < v_now;

  insert into public.rate_limits (key_hash, hit_count, window_expires_at)
  values (p_key_hash, 1, v_expires)
  on conflict (key_hash) do update
    set hit_count = case
          when public.rate_limits.window_expires_at < v_now then 1
          else public.rate_limits.hit_count + 1
        end,
        window_expires_at = case
          when public.rate_limits.window_expires_at < v_now then v_expires
          else public.rate_limits.window_expires_at
        end
  returning public.rate_limits.hit_count, public.rate_limits.window_expires_at
  into v_hits, v_window_end;

  return query
  select
    (v_hits <= p_max_hits) as allowed,
    v_hits as current_hits,
    greatest(1, ceil(extract(epoch from (v_window_end - v_now)))::integer) as retry_after_seconds;
end;
$$;

revoke all on function public.check_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;

-- ============================================================
-- ROW LEVEL SECURITY (RLS) ON EVERY TABLE
-- ============================================================
alter table public.admin_users enable row level security;
alter table public.offices enable row level security;
alter table public.district_contents enable row level security;
alter table public.articles enable row level security;
alter table public.faqs enable row level security;
alter table public.testimonials enable row level security;
alter table public.site_settings enable row level security;
alter table public.leads enable row level security;
alter table public.notification_recipients enable row level security;
alter table public.analytics_events enable row level security;
alter table public.rate_limits enable row level security;

-- Public read-only policies ONLY for visible public content tables
create policy "Public can read visible offices"
  on public.offices for select to anon, authenticated
  using (is_visible = true);

create policy "Public can read district contents"
  on public.district_contents for select to anon, authenticated
  using (true);

create policy "Public can read visible articles"
  on public.articles for select to anon, authenticated
  using (is_visible = true);

create policy "Public can read visible faqs"
  on public.faqs for select to anon, authenticated
  using (is_visible = true);

create policy "Public can read visible testimonials"
  on public.testimonials for select to anon, authenticated
  using (is_visible = true);

create policy "Public can read site settings"
  on public.site_settings for select to anon, authenticated
  using (true);

-- Note: leads, admin_users, notification_recipients, analytics_events, rate_limits
-- intentionally have NO policies for anon or authenticated.
-- Only server-side APIs using SUPABASE_SERVICE_ROLE_KEY can read/write them.
