alter table public.profiles add column if not exists mfa_required boolean not null default false;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
      and (
        (
          not mfa_required
          and not exists (
            select 1
            from auth.mfa_factors factors
            where factors.user_id = (select auth.uid())
              and factors.status = 'verified'
          )
        )
        or (select auth.jwt() ->> 'aal') = 'aal2'
      )
  ) and (select public.is_email_verified());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create table if not exists public.admin_login_events (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  logged_in_at timestamptz not null default now()
);

alter table public.admin_login_events enable row level security;
revoke all on public.admin_login_events from anon, authenticated;
grant select on public.admin_login_events to authenticated;

drop policy if exists "Admins can read admin login events" on public.admin_login_events;
create policy "Admins can read admin login events"
  on public.admin_login_events for select to authenticated
  using ((select public.is_admin()));

create or replace function public.record_admin_login()
returns void
language plpgsql
security definer
set search_path = pg_catalog
as $$
begin
  if not public.is_admin() then
    raise exception 'Access denied';
  end if;

  insert into public.admin_login_events (user_id)
  values ((select auth.uid()));
end;
$$;

revoke all on function public.record_admin_login() from public;
grant execute on function public.record_admin_login() to authenticated;

create or replace function public.set_admin_mfa_required(p_required boolean)
returns void
language plpgsql
security definer
set search_path = pg_catalog
as $$
begin
  if
    not public.is_admin()
    or coalesce((select auth.jwt() ->> 'aal'), '') <> 'aal2'
  then
    raise exception 'Access denied';
  end if;

  if p_required and not exists (
    select 1
    from auth.mfa_factors factors
    where factors.user_id = (select auth.uid())
      and factors.factor_type = 'totp'
      and factors.status = 'verified'
  ) then
    raise exception 'Verified TOTP is required';
  end if;

  update public.profiles
  set mfa_required = p_required
  where id = (select auth.uid())
    and role = 'admin';
end;
$$;

revoke all on function public.set_admin_mfa_required(boolean) from public;
grant execute on function public.set_admin_mfa_required(boolean) to authenticated;

create or replace function public.admin_list_confirmed_users()
returns table (id uuid, email text, display_name text)
language sql
stable
security definer
set search_path = pg_catalog
as $$
  select u.id, u.email, coalesce(p.display_name, '')
  from auth.users u
  left join public.profiles p on p.id = u.id
  where (select public.is_admin())
    and u.email is not null
    and u.email_confirmed_at is not null
  order by lower(u.email)
  limit 1001;
$$;

revoke all on function public.admin_list_confirmed_users() from public;
grant execute on function public.admin_list_confirmed_users() to authenticated;

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  message text not null check (char_length(message) between 1 and 5000),
  type text not null check (type in ('info', 'offer', 'alert')),
  link text check (
    link is null
    or link ~* '^https://[^[:space:]]+$'
    or (link ~ '^/' and link !~ '^//' and link !~ E'\\\\')
  ),
  target_audience text not null check (target_audience in ('all', 'selected')),
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published')),
  scheduled_for timestamptz,
  expires_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  constraint notifications_expiry_after_schedule check (
    expires_at is null or scheduled_for is null or expires_at > scheduled_for
  )
);

create table if not exists public.notification_recipients (
  notification_id uuid not null references public.notifications (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (notification_id, user_id)
);

create table if not exists public.notification_reads (
  notification_id uuid not null references public.notifications (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (notification_id, user_id)
);

alter table public.notifications enable row level security;
alter table public.notification_recipients enable row level security;
alter table public.notification_reads enable row level security;

revoke all on public.notifications, public.notification_recipients, public.notification_reads from anon, authenticated;
grant select, insert, update, delete on public.notifications to authenticated;
grant select, insert, delete on public.notification_recipients to authenticated;
grant select, insert, delete on public.notification_reads to authenticated;
grant update (read_at) on public.notification_reads to authenticated;

drop policy if exists "Admins and intended verified recipients can read notifications" on public.notifications;
create policy "Admins and intended verified recipients can read notifications"
  on public.notifications for select to authenticated
  using (
    (select public.is_admin())
    or (
      (select public.is_email_verified())
      and status in ('scheduled', 'published')
      and (scheduled_for is null or scheduled_for <= now())
      and (expires_at is null or expires_at > now())
      and (
        target_audience = 'all'
        or exists (
          select 1
          from public.notification_recipients recipients
          where recipients.notification_id = id
            and recipients.user_id = (select auth.uid())
        )
      )
    )
  );

drop policy if exists "Admins can create notifications" on public.notifications;
create policy "Admins can create notifications"
  on public.notifications for insert to authenticated
  with check ((select public.is_admin()) and created_by = (select auth.uid()));

drop policy if exists "Admins can edit notifications" on public.notifications;
create policy "Admins can edit notifications"
  on public.notifications for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete notifications" on public.notifications;
create policy "Admins can delete notifications"
  on public.notifications for delete to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins and intended users can read notification recipients" on public.notification_recipients;
create policy "Admins and intended users can read notification recipients"
  on public.notification_recipients for select to authenticated
  using (
    (select public.is_admin())
    or (user_id = (select auth.uid()) and (select public.is_email_verified()))
  );

drop policy if exists "Admins can add notification recipients" on public.notification_recipients;
create policy "Admins can add notification recipients"
  on public.notification_recipients for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can remove notification recipients" on public.notification_recipients;
create policy "Admins can remove notification recipients"
  on public.notification_recipients for delete to authenticated
  using ((select public.is_admin()));

drop policy if exists "Verified users can read their notification state" on public.notification_reads;
create policy "Verified users can read their notification state"
  on public.notification_reads for select to authenticated
  using (
    user_id = (select auth.uid())
    and (select public.is_email_verified())
    and exists (
      select 1
      from public.notifications n
      where n.id = notification_id
    )
  );

drop policy if exists "Verified users can create their notification state" on public.notification_reads;
create policy "Verified users can create their notification state"
  on public.notification_reads for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (select public.is_email_verified())
    and exists (
      select 1
      from public.notifications n
      where n.id = notification_id
    )
  );

drop policy if exists "Verified users can update their notification state" on public.notification_reads;
create policy "Verified users can update their notification state"
  on public.notification_reads for update to authenticated
  using (
    user_id = (select auth.uid())
    and (select public.is_email_verified())
    and exists (
      select 1
      from public.notifications n
      where n.id = notification_id
    )
  )
  with check (
    user_id = (select auth.uid())
    and (select public.is_email_verified())
    and exists (
      select 1
      from public.notifications n
      where n.id = notification_id
    )
  );

drop policy if exists "Verified users can delete their notification state" on public.notification_reads;
create policy "Verified users can delete their notification state"
  on public.notification_reads for delete to authenticated
  using (
    user_id = (select auth.uid())
    and (select public.is_email_verified())
    and exists (
      select 1
      from public.notifications n
      where n.id = notification_id
    )
  );

create or replace function public.update_notification_timestamp()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_notification_updated_at on public.notifications;
create trigger set_notification_updated_at
  before update on public.notifications
  for each row execute procedure public.update_notification_timestamp();

create index if not exists notifications_public_window_idx
  on public.notifications (status, scheduled_for, expires_at);
create index if not exists notification_recipients_user_idx
  on public.notification_recipients (user_id, notification_id);
create index if not exists notification_reads_user_idx
  on public.notification_reads (user_id, notification_id);
