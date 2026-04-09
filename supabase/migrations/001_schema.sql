-- Campuses
create table campuses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique
);

insert into campuses (name, slug) values ('UC Davis', 'ucdavis');

-- Sightings
create table sightings (
  id uuid primary key default gen_random_uuid(),
  campus_id uuid not null references campuses(id),
  user_id uuid not null,
  title text not null,
  description text,
  lat double precision not null,
  lng double precision not null,
  approx_area text,
  reported_at timestamptz not null default now(),
  is_deleted boolean not null default false
);

create index idx_sightings_campus on sightings(campus_id);
create index idx_sightings_location on sightings(lat, lng);

-- Sighting images
create table sighting_images (
  id uuid primary key default gen_random_uuid(),
  sighting_id uuid not null references sightings(id) on delete cascade,
  storage_path text not null,
  position smallint not null check (position between 0 and 2)
);

-- Reports
create table sighting_reports (
  id uuid primary key default gen_random_uuid(),
  sighting_id uuid not null references sightings(id),
  reporter_id uuid not null,
  reason text not null,
  created_at timestamptz not null default now()
);

-- Subscriptions
create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  stripe_customer_id text not null,
  stripe_subscription_id text not null unique,
  status text not null default 'incomplete',
  current_period_end timestamptz
);

create index idx_subscriptions_user on subscriptions(user_id);
create index idx_subscriptions_stripe on subscriptions(stripe_subscription_id);
