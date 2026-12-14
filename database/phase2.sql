-- Influencer Agency OS Phase 2
-- Additive migration: leaves the original tables untouched.
create table if not exists public.agency_prospects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  brand_name text not null,
  website text,
  contact_name text,
  contact_email text,
  niche text,
  source text default 'Manual',
  source_url text,
  estimated_fit integer default 50 check (estimated_fit between 0 and 100),
  status text not null default 'New' check (status in ('New','Researching','Qualified','Contacted','Replied','Meeting','Won','Lost')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.agency_campaign_creator_links (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  creator_id uuid not null references public.creators(id) on delete cascade,
  agreed_rate numeric(12,2) default 0,
  status text not null default 'Invited' check (status in ('Shortlisted','Invited','Accepted','Declined','In Progress','Completed')),
  notes text,
  created_at timestamptz not null default now(),
  unique(campaign_id, creator_id)
);
create table if not exists public.agency_deliverables (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  creator_id uuid not null references public.creators(id) on delete cascade,
  title text not null,
  platform text,
  due_date date,
  status text not null default 'Not Started' check (status in ('Not Started','In Progress','Submitted','Approved','Revision Needed')),
  content_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists agency_prospects_owner_status_idx on public.agency_prospects(owner_id,status);
create index if not exists agency_links_owner_campaign_idx on public.agency_campaign_creator_links(owner_id,campaign_id);
create index if not exists agency_deliverables_owner_due_idx on public.agency_deliverables(owner_id,due_date);
alter table public.agency_prospects enable row level security;
alter table public.agency_campaign_creator_links enable row level security;
alter table public.agency_deliverables enable row level security;
drop policy if exists "agency_prospects_owner_all" on public.agency_prospects;
create policy "agency_prospects_owner_all" on public.agency_prospects for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "agency_links_owner_all" on public.agency_campaign_creator_links;
create policy "agency_links_owner_all" on public.agency_campaign_creator_links for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "agency_deliverables_owner_all" on public.agency_deliverables;
create policy "agency_deliverables_owner_all" on public.agency_deliverables for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
