-- Enable RLS on all tables
alter table campuses enable row level security;
alter table sightings enable row level security;
alter table sighting_images enable row level security;
alter table sighting_reports enable row level security;
alter table subscriptions enable row level security;

-- Helper: check if user has active premium subscription
create or replace function is_premium(uid uuid)
returns boolean as $$
  select exists(
    select 1 from subscriptions
    where user_id = uid
      and status = 'active'
      and current_period_end > now()
  );
$$ language sql security definer stable;

-- Campuses: public read
create policy "campuses_public_read" on campuses
  for select using (true);

-- Sightings: public read (non-deleted), auth insert/update own
create policy "sightings_public_read" on sightings
  for select using (not is_deleted);

create policy "sightings_auth_insert" on sightings
  for insert with check (auth.uid() = user_id);

create policy "sightings_auth_update_own" on sightings
  for update using (auth.uid() = user_id);

-- Sighting images: premium-only read, auth insert own sighting
create policy "images_premium_read" on sighting_images
  for select using (
    is_premium(auth.uid())
  );

create policy "images_auth_insert" on sighting_images
  for insert with check (
    exists(
      select 1 from sightings
      where id = sighting_id and user_id = auth.uid()
    )
  );

-- Reports: auth insert
create policy "reports_auth_insert" on sighting_reports
  for insert with check (auth.uid() = reporter_id);

-- Subscriptions: own read only, no direct writes (webhook uses service role)
create policy "subscriptions_own_read" on subscriptions
  for select using (auth.uid() = user_id);
