create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- The first signed-in account to open the editor becomes the owner; later callers get false.
create or replace function public.claim_site_owner()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := auth.uid();
begin
  if _uid is null then
    return false;
  end if;
  perform pg_advisory_xact_lock(748201);
  if exists (select 1 from public.user_roles where user_id = _uid and role = 'admin') then
    return true;
  end if;
  if exists (select 1 from public.user_roles where role = 'admin') then
    return false;
  end if;
  insert into public.user_roles (user_id, role) values (_uid, 'admin');
  return true;
end;
$$;
revoke execute on function public.claim_site_owner() from public, anon;
grant execute on function public.claim_site_owner() to authenticated;

create table public.site_content (
  id text primary key check (id in ('draft', 'published')),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.site_content to anon;
grant select, insert, update on public.site_content to authenticated;
grant all on public.site_content to service_role;
alter table public.site_content enable row level security;

create policy "Visitors read the published site" on public.site_content
  for select to anon using (id = 'published');
create policy "Signed-in read published, owner reads draft" on public.site_content
  for select to authenticated
  using (id = 'published' or (select public.has_role((select auth.uid()), 'admin')));
create policy "Owner adds content" on public.site_content
  for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Owner updates content" on public.site_content
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Owner uploads portfolio files" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Owner replaces portfolio files" on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio' and (select public.has_role((select auth.uid()), 'admin')))
  with check (bucket_id = 'portfolio' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Owner deletes portfolio files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Owner lists portfolio files" on storage.objects
  for select to authenticated
  using (bucket_id = 'portfolio' and (select public.has_role((select auth.uid()), 'admin')));