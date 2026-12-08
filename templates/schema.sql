-- A starting database for the outbound engine (Supabase / Postgres).
-- Paste into the Supabase SQL editor and run. Safe to re-run.
--
-- The engine connects with the SERVICE key, which bypasses row level security. Keep that key
-- server-side only: never in a browser, a front-end app or a public repo.

-- ---------------------------------------------------------------------------------------------
-- leads: one row per person per campaign. Matches the lead record in CLAUDE.md section 4.
-- ---------------------------------------------------------------------------------------------
create table if not exists leads (
  id                  bigint generated always as identity primary key,
  campaign            text not null,
  dedupe_hash         text not null,
  source              text,
  status              text not null default 'new',  -- new | enriched | copy_ready | copy_review | pushed
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  -- who
  first_name          text,
  last_name           text,
  full_name           text,
  job_title           text,
  linkedin_url        text,
  country             text,
  company_name        text,
  company_website     text,
  company_size        integer,
  industry            text,

  -- selection
  segment             text,
  tier                text,      -- enterprise | large_mid | mid | smb
  persona             text,
  buying_role         text,      -- decision_maker | champion | influencer | end_user

  -- contact
  email               text,
  email_source        text,
  email_status        text,      -- valid | catch_all | risky
  role_confirmed      boolean,
  role_checked_at     timestamptz,

  -- signals: every one with a date and a source URL
  funding_round       text,
  funding_amount      text,      -- the source's own figure and currency, as written
  funding_date        date,
  funding_url         text,
  hiring_role         text,
  hiring_posted_at    date,
  hiring_url          text,
  news_headline       text,
  news_date           date,
  news_url            text,
  new_in_role_date    date,
  tech_stack          text,

  -- opener, routing, copy
  signal_used         text,
  channel             text,      -- multi | email | linkedin
  copy_variant        text,
  subject_line        text,
  email_copy_1        text,
  email_copy_2        text,
  email_copy_3        text,
  linkedin_copy_1     text,
  linkedin_copy_2     text,
  review_notes        text,

  -- outreach
  pushed_instantly_at timestamptz,
  pushed_heyreach_at  timestamptz,

  unique (campaign, dedupe_hash)
);

create index if not exists leads_campaign_status on leads (campaign, status);
create index if not exists leads_linkedin_url    on leads (linkedin_url);
create index if not exists leads_company_website on leads (company_website);

-- ---------------------------------------------------------------------------------------------
-- company_research: bought once per company, ever. Joined to leads on the website domain.
-- ---------------------------------------------------------------------------------------------
create table if not exists company_research (
  domain          text primary key,
  what_they_do    text,
  named_clients   text[],
  client_sectors  text[],
  positioning     text,
  years_active    text,
  hiring_now      text,
  extra           jsonb,             -- a campaign's extra_fields
  source_urls     text[],
  researched_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------------------------
-- dnc: do not contact, across every campaign. Checked before anything is paid for.
-- ---------------------------------------------------------------------------------------------
create table if not exists dnc (
  id            bigint generated always as identity primary key,
  email         text,
  linkedin_url  text,
  domain        text,              -- a whole company: a customer, a proof logo, an opt-out
  reason        text not null,     -- replied | unsubscribed | bounced | customer | proof | asked
  campaign      text,
  created_at    timestamptz not null default now()
);

create index if not exists dnc_email        on dnc (lower(email));
create index if not exists dnc_linkedin_url on dnc (linkedin_url);
create index if not exists dnc_domain       on dnc (lower(domain));

-- Keep updated_at honest.
create or replace function set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists leads_updated_at on leads;
create trigger leads_updated_at before update on leads
  for each row execute function set_updated_at();

-- Lock the tables to everything except the service key.
alter table leads            enable row level security;
alter table company_research enable row level security;
alter table dnc              enable row level security;
