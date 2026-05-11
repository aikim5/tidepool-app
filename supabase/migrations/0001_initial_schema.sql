-- ============================================================
-- TidePool — Initial Schema
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor)
-- ============================================================

-- ── Enums ────────────────────────────────────────────────────

create type difficulty as enum ('easy', 'moderate', 'challenging');
create type tide_zone as enum ('high', 'mid', 'low');
create type wave_exposure as enum ('calm', 'moderate', 'exposed');
create type region as enum ('california', 'pacific-northwest', 'new-england');

-- ── Helper: auto-update updated_at ───────────────────────────

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- ── spots ─────────────────────────────────────────────────────

create table spots (
  id                           uuid primary key default gen_random_uuid(),
  slug                         text not null unique,
  name                         text not null,
  region                       region not null,
  lat                          float8 not null,
  lng                          float8 not null,
  difficulty                   difficulty not null,
  wave_exposure                wave_exposure not null,
  noaa_station_id              text not null,
  noaa_station_distance_miles  float4 not null,
  access_notes                 text not null default '',
  parking                      text not null default '',
  trail_length_miles           float4,
  entry_fee                    text,
  mpa                          boolean not null default false,
  mpa_url                      text,
  mpa_rules                    text,
  safety_notes                 text not null default '',
  best_season                  text not null default '',
  hero_image_url               text,
  created_at                   timestamptz not null default now(),
  updated_at                   timestamptz not null default now()
);

create index spots_region_idx on spots (region);
create index spots_lat_lng_idx on spots (lat, lng);

create trigger spots_updated_at
  before update on spots
  for each row execute function set_updated_at();

-- ── species ───────────────────────────────────────────────────

create table species (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique,
  common_name    text not null,
  scientific_name text not null,
  description    text not null default '',
  photo_url      text not null default '',
  zone           tide_zone not null,
  regions        region[] not null default '{}',
  habitat        text not null default '',
  inat_taxon_id  int4,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index species_zone_idx on species (zone);
create index species_inat_taxon_idx on species (inat_taxon_id);

create trigger species_updated_at
  before update on species
  for each row execute function set_updated_at();

-- ── spot_species (many-to-many) ───────────────────────────────

create table spot_species (
  spot_id    uuid not null references spots (id) on delete cascade,
  species_id uuid not null references species (id) on delete cascade,
  primary key (spot_id, species_id)
);

create index spot_species_species_idx on spot_species (species_id);

-- ── profiles (extends auth.users) ────────────────────────────

create table profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on profiles
  for each row execute function set_updated_at();

-- Auto-create a profile row when a new user signs up
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ── saved_spots ───────────────────────────────────────────────

create table saved_spots (
  id                      uuid primary key default gen_random_uuid(),
  user_id                 uuid not null references auth.users (id) on delete cascade,
  spot_id                 uuid not null references spots (id) on delete cascade,
  notify_negative_tides   boolean not null default false,
  notification_lead_days  smallint not null default 1 check (notification_lead_days in (1, 3)),
  created_at              timestamptz not null default now(),
  unique (user_id, spot_id)
);

create index saved_spots_user_idx on saved_spots (user_id);
create index saved_spots_notify_idx on saved_spots (notify_negative_tides) where notify_negative_tides = true;

-- ── sightings ─────────────────────────────────────────────────

create table sightings (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  spot_id        uuid not null references spots (id),
  species_id     uuid not null references species (id),
  visited_at     timestamptz not null,
  photo_url      text,
  notes          text,
  ai_identified  boolean not null default false,
  ai_confidence  float4 check (ai_confidence >= 0 and ai_confidence <= 1),
  created_at     timestamptz not null default now()
);

create index sightings_user_idx on sightings (user_id);
create index sightings_spot_idx on sightings (spot_id);
create index sightings_visited_at_idx on sightings (user_id, visited_at desc);

-- ── Row Level Security ────────────────────────────────────────

-- spots: public read, no public write
alter table spots enable row level security;
create policy "spots_public_read" on spots for select using (true);

-- species: public read, no public write
alter table species enable row level security;
create policy "species_public_read" on species for select using (true);

-- spot_species: public read
alter table spot_species enable row level security;
create policy "spot_species_public_read" on spot_species for select using (true);

-- profiles: users can read and update only their own row
alter table profiles enable row level security;
create policy "profiles_own_read"   on profiles for select using (auth.uid() = id);
create policy "profiles_own_update" on profiles for update using (auth.uid() = id);

-- saved_spots: users can only access their own rows
alter table saved_spots enable row level security;
create policy "saved_spots_own_read"   on saved_spots for select using (auth.uid() = user_id);
create policy "saved_spots_own_insert" on saved_spots for insert with check (auth.uid() = user_id);
create policy "saved_spots_own_update" on saved_spots for update using (auth.uid() = user_id);
create policy "saved_spots_own_delete" on saved_spots for delete using (auth.uid() = user_id);

-- sightings: users can only access their own rows
alter table sightings enable row level security;
create policy "sightings_own_read"   on sightings for select using (auth.uid() = user_id);
create policy "sightings_own_insert" on sightings for insert with check (auth.uid() = user_id);
create policy "sightings_own_update" on sightings for update using (auth.uid() = user_id);
create policy "sightings_own_delete" on sightings for delete using (auth.uid() = user_id);
