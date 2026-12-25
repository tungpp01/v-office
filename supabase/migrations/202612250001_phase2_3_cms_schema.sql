-- V-Office Phase 2 & Phase 3: WordPress-style CMS, Media Library, 301 Redirects, Multi-email Notifications
-- Strict RLS enabled on every table.

-- 1. Article Categories
create table if not exists public.article_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  slug text not null unique check (char_length(slug) between 2 and 80),
  description text not null default '' check (char_length(description) <= 300),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_article_categories_updated_at
before update on public.article_categories
for each row execute function public.set_updated_at();

alter table public.article_categories enable row level security;
drop policy if exists "public_read_article_categories" on public.article_categories;
create policy "public_read_article_categories"
  on public.article_categories for select to anon, authenticated using (true);

-- 2. Media Assets (Image Library)
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique check (char_length(storage_path) <= 300),
  public_url text not null check (char_length(public_url) <= 500),
  file_name text not null check (char_length(file_name) <= 180),
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp', 'image/avif')),
  size_bytes integer not null check (size_bytes > 0 and size_bytes <= 5242880),
  width integer,
  height integer,
  alt_text text not null default '' check (char_length(alt_text) <= 200),
  uploaded_by uuid,
  created_at timestamptz not null default now()
);

create index if not exists idx_media_assets_created_at on public.media_assets (created_at desc);

alter table public.media_assets enable row level security;
drop policy if exists "public_read_media_assets" on public.media_assets;
create policy "public_read_media_assets"
  on public.media_assets for select to anon, authenticated using (true);

-- 3. URL Redirects (301 on slug change)
create table if not exists public.url_redirects (
  id uuid primary key default gen_random_uuid(),
  from_path text not null unique check (char_length(from_path) between 2 and 240),
  to_path text not null check (char_length(to_path) between 1 and 240 and to_path <> from_path),
  status_code integer not null default 301 check (status_code = 301),
  entity_type text not null default 'article' check (entity_type in ('article', 'office', 'custom')),
  created_at timestamptz not null default now()
);

create index if not exists idx_url_redirects_from_path on public.url_redirects (from_path);

alter table public.url_redirects enable row level security;
drop policy if exists "public_read_url_redirects" on public.url_redirects;
create policy "public_read_url_redirects"
  on public.url_redirects for select to anon, authenticated using (true);

-- 4. Upgrade public.articles for full CMS (draft/published/hidden/scheduled/trashed, rich HTML, SEO, categories)
alter table public.articles
  add column if not exists id uuid default gen_random_uuid(),
  add column if not exists category_id uuid references public.article_categories(id) on delete set null,
  add column if not exists content_html text not null default '',
  add column if not exists status text not null default 'published',
  add column if not exists scheduled_at timestamptz,
  add column if not exists deleted_at timestamptz,
  add column if not exists seo_title text not null default '',
  add column if not exists seo_description text not null default '',
  add column if not exists og_image text not null default '',
  add column if not exists cover_alt text not null default '',
  add column if not exists updated_by uuid;

update public.articles set id = gen_random_uuid() where id is null;
alter table public.articles alter column id set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'articles_id_unique'
  ) then
    alter table public.articles add constraint articles_id_unique unique (id);
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'articles_status_check'
  ) then
    alter table public.articles add constraint articles_status_check
      check (status in ('draft', 'published', 'hidden', 'scheduled', 'trashed'));
  end if;
end $$;

create index if not exists idx_articles_status_published on public.articles (status, published_at desc);

-- Tighten public read policy on articles to only published or due scheduled posts
drop policy if exists "public_read_visible_articles" on public.articles;
create policy "public_read_visible_articles"
  on public.articles for select to anon, authenticated
  using (
    is_visible = true
    and deleted_at is null
    and (
      status = 'published'
      or (status = 'scheduled' and scheduled_at is not null and scheduled_at <= now())
    )
  );

-- 5. Seed initial categories and backfill 3 existing articles keeping exact URLs
insert into public.article_categories (name, slug, description, sort_order)
values
  ('Bảng giá thị trường', 'bang-gia-thi-truong', 'Cập nhật giá thuê văn phòng theo quận và hạng tòa nhà tại Hà Nội.', 1),
  ('Kinh nghiệm thuê', 'kinh-nghiem-thue', 'So sánh mô hình, quy trình đàm phán và lưu ý hợp đồng thuê văn phòng.', 2),
  ('Khu vực nổi bật', 'khu-vuc-noi-bat', 'Đánh giá chi tiết các tuyến phố và quận tập trung nhiều tòa nhà văn phòng.', 3)
on conflict (slug) do nothing;

update public.articles a
set
  category_id = coalesce(
    a.category_id,
    (select c.id from public.article_categories c where c.name = a.category limit 1),
    (select c.id from public.article_categories c order by c.sort_order asc limit 1)
  ),
  seo_title = case when a.seo_title = '' then a.title else a.seo_title end,
  seo_description = case when a.seo_description = '' then a.description else a.seo_description end,
  og_image = case when a.og_image = '' then a.image_url else a.og_image end,
  cover_alt = case when a.cover_alt = '' then a.title else a.cover_alt end,
  content_html = case
    when a.content_html = '' and jsonb_typeof(a.sections) = 'array' then (
      select coalesce(
        string_agg(
          '<h2>' || coalesce(sec->>'heading', '') || '</h2><p>' || coalesce(sec->>'body', '') || '</p>',
          ''
        ),
        ''
      )
      from jsonb_array_elements(a.sections) as sec
    )
    else a.content_html
  end
where true;

-- 6. Seed default notification recipient for Phase 2
insert into public.notification_recipients (email, label, is_enabled)
values ('officevietnamv@gmail.com', 'Email chính V-Office', true)
on conflict (email) do nothing;

-- 7. Create public Storage bucket for Media Library (max 5MB, images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'voffice-media',
  'voffice-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public_read_voffice_media" on storage.objects;
create policy "public_read_voffice_media"
  on storage.objects for select to public
  using (bucket_id = 'voffice-media');
