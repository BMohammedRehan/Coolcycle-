create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 80),
  role text not null default 'user' check (role in ('user', 'admin')),
  notification_preferences jsonb not null default
    '{"product_updates": true, "service_updates": true, "promotions": false}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_notification_preferences_shape check (
    jsonb_typeof(notification_preferences) = 'object'
    and jsonb_object_length(notification_preferences) = 3
    and jsonb_typeof(notification_preferences -> 'product_updates') = 'boolean'
    and jsonb_typeof(notification_preferences -> 'service_updates') = 'boolean'
    and jsonb_typeof(notification_preferences -> 'promotions') = 'boolean'
  )
);

alter table public.profiles enable row level security;

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, notification_preferences) on public.profiles to authenticated;

create or replace function public.is_email_verified()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog
as $$
  select exists (
    select 1
    from auth.users
    where id = (select auth.uid())
      and email_confirmed_at is not null
  );
$$;

revoke all on function public.is_email_verified() from public;
grant execute on function public.is_email_verified() to authenticated;

drop policy if exists "Verified users can read their profile" on public.profiles;
create policy "Verified users can read their profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) and (select public.is_email_verified()));

drop policy if exists "Verified users can update editable profile fields" on public.profiles;
create policy "Verified users can update editable profile fields"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) and (select public.is_email_verified()))
  with check (id = (select auth.uid()) and (select public.is_email_verified()));

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'display_name'), 80), ''), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists create_profile_after_signup on auth.users;
create trigger create_profile_after_signup
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

create or replace function public.update_profile_timestamp()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profile_updated_at on public.profiles;
create trigger set_profile_updated_at
  before update on public.profiles
  for each row execute procedure public.update_profile_timestamp();
