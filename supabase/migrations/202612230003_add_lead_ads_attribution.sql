-- Add Google Ads & UTM attribution fields to public.leads
alter table public.leads
  add column if not exists utm_source text not null default '' check (char_length(utm_source) <= 100),
  add column if not exists utm_medium text not null default '' check (char_length(utm_medium) <= 100),
  add column if not exists utm_campaign text not null default '' check (char_length(utm_campaign) <= 150),
  add column if not exists utm_term text not null default '' check (char_length(utm_term) <= 150),
  add column if not exists utm_content text not null default '' check (char_length(utm_content) <= 150),
  add column if not exists gclid text not null default '' check (char_length(gclid) <= 150),
  add column if not exists landing_page text not null default '/' check (char_length(landing_page) <= 200);

create index if not exists idx_leads_utm_source on public.leads (utm_source) where utm_source <> '';
create index if not exists idx_leads_gclid on public.leads (gclid) where gclid <> '';
