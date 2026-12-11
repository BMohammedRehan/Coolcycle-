create table if not exists public.coolbrain_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists coolbrain_conversations_user_updated_idx
  on public.coolbrain_conversations (user_id, updated_at desc);

create table if not exists public.coolbrain_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.coolbrain_conversations (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) between 1 and 16000),
  attachment_type text check (attachment_type in ('image', 'audio')),
  created_at timestamptz not null default now()
);

create index if not exists coolbrain_messages_conversation_created_idx
  on public.coolbrain_messages (conversation_id, created_at);

alter table public.coolbrain_conversations enable row level security;
alter table public.coolbrain_messages enable row level security;

revoke all on public.coolbrain_conversations, public.coolbrain_messages
  from anon, authenticated;
grant select, insert, delete on public.coolbrain_conversations to authenticated;
grant select, insert on public.coolbrain_messages to authenticated;

drop policy if exists "Verified users can read their CoolBrain conversations"
  on public.coolbrain_conversations;
create policy "Verified users can read their CoolBrain conversations"
  on public.coolbrain_conversations for select to authenticated
  using (
    user_id = (select auth.uid())
    and (select public.is_email_verified())
  );

drop policy if exists "Verified users can create their CoolBrain conversations"
  on public.coolbrain_conversations;
create policy "Verified users can create their CoolBrain conversations"
  on public.coolbrain_conversations for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (select public.is_email_verified())
  );

drop policy if exists "Verified users can delete their CoolBrain conversations"
  on public.coolbrain_conversations;
create policy "Verified users can delete their CoolBrain conversations"
  on public.coolbrain_conversations for delete to authenticated
  using (
    user_id = (select auth.uid())
    and (select public.is_email_verified())
  );

drop policy if exists "Owners can read their CoolBrain messages"
  on public.coolbrain_messages;
create policy "Owners can read their CoolBrain messages"
  on public.coolbrain_messages for select to authenticated
  using (
    exists (
      select 1
      from public.coolbrain_conversations conversation
      where conversation.id = conversation_id
        and conversation.user_id = (select auth.uid())
        and (select public.is_email_verified())
    )
  );

drop policy if exists "Owners can add user messages to their CoolBrain conversations"
  on public.coolbrain_messages;
create policy "Owners can add user messages to their CoolBrain conversations"
  on public.coolbrain_messages for insert to authenticated
  with check (
    role = 'user'
    and exists (
      select 1
      from public.coolbrain_conversations conversation
      where conversation.id = conversation_id
        and conversation.user_id = (select auth.uid())
        and (select public.is_email_verified())
    )
  );

create table if not exists public.coolbrain_rate_limits (
  key_hash text primary key check (key_hash ~ '^[a-f0-9]{64}$'),
  minute_window timestamptz not null,
  minute_count integer not null check (minute_count > 0),
  day_window date not null,
  day_count integer not null check (day_count > 0),
  last_seen_at timestamptz not null default now()
);

alter table public.coolbrain_rate_limits enable row level security;
revoke all on public.coolbrain_rate_limits from anon, authenticated;
grant all on public.coolbrain_rate_limits to service_role;

create or replace function public.consume_coolbrain_rate_limit(
  p_key_hash text,
  p_max_per_minute integer,
  p_max_per_day integer
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  current_minute timestamptz := date_trunc('minute', now());
  current_day date := (now() at time zone 'utc')::date;
  allowed boolean;
begin
  if p_key_hash !~ '^[a-f0-9]{64}$'
    or p_max_per_minute < 1
    or p_max_per_day < 1 then
    raise exception 'Invalid CoolBrain rate limit request';
  end if;

  insert into public.coolbrain_rate_limits (
    key_hash, minute_window, minute_count, day_window, day_count, last_seen_at
  )
  values (p_key_hash, current_minute, 1, current_day, 1, now())
  on conflict (key_hash) do update
  set
    minute_count = case
      when public.coolbrain_rate_limits.minute_window < current_minute then 1
      else public.coolbrain_rate_limits.minute_count + 1
    end,
    minute_window = current_minute,
    day_count = case
      when public.coolbrain_rate_limits.day_window < current_day then 1
      else public.coolbrain_rate_limits.day_count + 1
    end,
    day_window = current_day,
    last_seen_at = now()
  returning
    minute_count <= p_max_per_minute and day_count <= p_max_per_day
  into allowed;

  if random() < 0.01 then
    delete from public.coolbrain_rate_limits
    where last_seen_at < now() - interval '30 days';
  end if;

  return allowed;
end;
$$;

revoke all on function public.consume_coolbrain_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_coolbrain_rate_limit(text, integer, integer)
  to service_role;

create or replace function public.append_coolbrain_assistant_message(
  p_conversation_id uuid,
  p_user_id uuid,
  p_content text
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  inserted_id uuid;
begin
  if char_length(p_content) < 1 or char_length(p_content) > 16000 then
    raise exception 'Invalid CoolBrain response length';
  end if;

  if not exists (
    select 1
    from public.coolbrain_conversations
    where id = p_conversation_id and user_id = p_user_id
  ) then
    raise exception 'CoolBrain conversation not found';
  end if;

  insert into public.coolbrain_messages (conversation_id, role, content)
  values (p_conversation_id, 'assistant', p_content)
  returning id into inserted_id;

  update public.coolbrain_conversations
  set updated_at = now()
  where id = p_conversation_id and user_id = p_user_id;

  return inserted_id;
end;
$$;

revoke all on function public.append_coolbrain_assistant_message(uuid, uuid, text)
  from public, anon, authenticated;
grant execute on function public.append_coolbrain_assistant_message(uuid, uuid, text)
  to service_role;

create or replace function public.update_coolbrain_conversation_timestamp()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_coolbrain_conversation_updated_at
  on public.coolbrain_conversations;
create trigger set_coolbrain_conversation_updated_at
  before update on public.coolbrain_conversations
  for each row execute procedure public.update_coolbrain_conversation_timestamp();
