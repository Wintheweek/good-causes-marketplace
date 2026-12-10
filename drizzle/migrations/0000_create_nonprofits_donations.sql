create table public.nonprofits (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  tagline text not null default '',
  description text not null default '',
  category text not null default 'Community',
  location text not null default '',
  website text,
  image_url text,
  goal_cents integer not null default 1000000,
  raised_cents integer not null default 0,
  donor_count integer not null default 0,
  created_at timestamptz not null default now()
);
create index nonprofits_owner_idx on public.nonprofits(owner_id);
create index nonprofits_created_idx on public.nonprofits(created_at desc);
alter table public.nonprofits enable row level security;
create policy "Public read nonprofits" on public.nonprofits for select to anon, authenticated using (true);
create policy "Owner inserts nonprofit" on public.nonprofits for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "Owner updates nonprofit" on public.nonprofits for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "Owner deletes nonprofit" on public.nonprofits for delete to authenticated using (owner_id = (select auth.uid()));

-- raised totals only change through donations
create or replace function public.protect_nonprofit_totals() returns trigger language plpgsql set search_path = public as $$
begin
  if current_user in ('anon','authenticated') then
    if tg_op = 'INSERT' then new.raised_cents := 0; new.donor_count := 0;
    else new.raised_cents := old.raised_cents; new.donor_count := old.donor_count; end if;
  end if;
  return new;
end $$;
create trigger nonprofits_protect_totals before insert or update on public.nonprofits for each row execute function public.protect_nonprofit_totals();

create table public.donations (
  id uuid primary key default gen_random_uuid(),
  nonprofit_id uuid not null references public.nonprofits(id) on delete cascade,
  amount_cents integer not null,
  donor_name text not null default 'Anonymous',
  message text,
  stripe_session_id text not null unique,
  environment text not null default 'sandbox',
  created_at timestamptz not null default now()
);
create index donations_nonprofit_idx on public.donations(nonprofit_id, created_at desc);
alter table public.donations enable row level security;
create policy "Public read donations" on public.donations for select to anon, authenticated using (true);

create or replace function public.apply_donation() returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.nonprofits set raised_cents = raised_cents + new.amount_cents, donor_count = donor_count + 1 where id = new.nonprofit_id;
  return new;
end $$;
revoke execute on function public.apply_donation() from public, anon, authenticated;
create trigger donations_apply after insert on public.donations for each row execute function public.apply_donation();