-- =============================================================================
-- Initial schema: catalogue (categories, outfits, photos, pieces, packs),
-- orders, shop settings, photo storage, and row-level security.
--
-- Access model
--   anon / visitors : read the published catalogue and settings,
--                     submit a booking via public.submit_booking(),
--                     check sizes via public.outfit_availability().
--   admin           : full access. An admin is a signed-in user whose
--                     app_metadata.role = 'admin' (app_metadata is not
--                     user-editable, unlike user_metadata).
-- Money is stored in whole dirhams (integer). Dates use the shop's
-- timezone, Africa/Casablanca.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create type public.order_status as enum ('new', 'confirmed', 'out', 'returned', 'cancelled');

create function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Settings (single row)
-- ---------------------------------------------------------------------------

create table public.settings (
  id              smallint primary key default 1 check (id = 1),
  shop_name       text not null default 'Dar Soltan',
  phone_primary   text,
  phone_secondary text,
  whatsapp        text,            -- international format, digits only, e.g. 212716628126
  address         text,
  maps_url        text,
  instagram       text,
  hours_fr        text,
  hours_ar        text,
  days_before     smallint not null default 1 check (days_before between 0 and 14),
  days_after      smallint not null default 2 check (days_after between 0 and 14),
  updated_at      timestamptz not null default now()
);

create trigger settings_updated_at before update on public.settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------------

create table public.categories (
  id      smallint generated always as identity primary key,
  slug    text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name_fr text not null,
  name_ar text not null,
  sort    smallint not null default 0
);

create table public.outfits (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9-]+$'),
  category_id    smallint not null references public.categories (id),
  name_fr        text not null,
  name_ar        text not null,
  description_fr text,
  description_ar text,
  price_from     integer check (price_from >= 0),
  deposit        integer check (deposit >= 0),
  includes_fr    text[] not null default '{}',
  includes_ar    text[] not null default '{}',
  show_price     boolean not null default true,
  published      boolean not null default false,
  sort           integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index outfits_category_id_idx on public.outfits (category_id);
create index outfits_published_idx on public.outfits (published, sort);

create trigger outfits_updated_at before update on public.outfits
  for each row execute function public.set_updated_at();

create table public.outfit_photos (
  id        uuid primary key default gen_random_uuid(),
  outfit_id uuid not null references public.outfits (id) on delete cascade,
  path      text not null,          -- object path inside the "outfits" storage bucket
  alt_fr    text,
  alt_ar    text,
  sort      smallint not null default 0
);

create index outfit_photos_outfit_id_idx on public.outfit_photos (outfit_id, sort);

-- One physical item in the shop, e.g. the size-48 copy of a tuxedo.
create table public.pieces (
  id        uuid primary key default gen_random_uuid(),
  outfit_id uuid not null references public.outfits (id) on delete cascade,
  size      text not null,
  label     text,                   -- shop's own reference, e.g. "SMK-B-48-2"
  active    boolean not null default true,
  created_at timestamptz not null default now()
);

create index pieces_outfit_id_idx on public.pieces (outfit_id, size);

create table public.packs (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name_fr        text not null,
  name_ar        text not null,
  description_fr text,
  description_ar text,
  price          integer check (price >= 0),
  deposit        integer check (deposit >= 0),
  featured       boolean not null default false,
  published      boolean not null default false,
  sort           integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create trigger packs_updated_at before update on public.packs
  for each row execute function public.set_updated_at();

create table public.pack_outfits (
  pack_id   uuid not null references public.packs (id) on delete cascade,
  outfit_id uuid not null references public.outfits (id) on delete cascade,
  primary key (pack_id, outfit_id)
);

create index pack_outfits_outfit_id_idx on public.pack_outfits (outfit_id);

-- ---------------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------------

create table public.orders (
  id            uuid primary key default gen_random_uuid(),
  number        integer generated always as identity (start with 1001) unique,
  customer_name text not null check (char_length(customer_name) between 2 and 80),
  phone         text not null check (phone ~ '^\+?[0-9 ]{9,16}$'),
  wedding_date  date not null,
  note          text check (char_length(note) <= 500),
  status        public.order_status not null default 'new',
  pickup_date   date not null,
  return_date   date not null,
  price         integer check (price >= 0),
  deposit       integer check (deposit >= 0),
  admin_note    text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (pickup_date <= wedding_date and wedding_date <= return_date)
);

create index orders_status_idx on public.orders (status, created_at desc);
create index orders_dates_idx on public.orders (pickup_date, return_date);

create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

-- One line of an order: an outfit or a pack, in a requested size.
-- piece_id is set by the shop when it confirms the order.
create table public.order_items (
  id             uuid primary key default gen_random_uuid(),
  order_id       uuid not null references public.orders (id) on delete cascade,
  outfit_id      uuid references public.outfits (id) on delete set null,
  pack_id        uuid references public.packs (id) on delete set null,
  requested_size text check (char_length(requested_size) <= 20),  -- null = "will measure in shop"
  piece_id       uuid references public.pieces (id) on delete set null
);

create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_piece_id_idx on public.order_items (piece_id);
create index order_items_outfit_id_idx on public.order_items (outfit_id);
create index order_items_pack_id_idx on public.order_items (pack_id);

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------

alter table public.settings      enable row level security;
alter table public.categories    enable row level security;
alter table public.outfits       enable row level security;
alter table public.outfit_photos enable row level security;
alter table public.pieces        enable row level security;
alter table public.packs         enable row level security;
alter table public.pack_outfits  enable row level security;
alter table public.orders        enable row level security;
alter table public.order_items   enable row level security;

-- Public reads ---------------------------------------------------------------

create policy "settings are public" on public.settings
  for select to anon, authenticated using (true);

create policy "categories are public" on public.categories
  for select to anon, authenticated using (true);

create policy "published outfits are public" on public.outfits
  for select to anon, authenticated using (published);

create policy "photos of published outfits are public" on public.outfit_photos
  for select to anon, authenticated
  using (exists (select 1 from public.outfits o where o.id = outfit_id and o.published));

create policy "pieces of published outfits are public" on public.pieces
  for select to anon, authenticated
  using (active and exists (select 1 from public.outfits o where o.id = outfit_id and o.published));

create policy "published packs are public" on public.packs
  for select to anon, authenticated using (published);

create policy "contents of published packs are public" on public.pack_outfits
  for select to anon, authenticated
  using (exists (select 1 from public.packs p where p.id = pack_id and p.published));

-- Admin: full access on every table ------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array[
    'settings', 'categories', 'outfits', 'outfit_photos', 'pieces',
    'packs', 'pack_outfits', 'orders', 'order_items'
  ] loop
    execute format(
      'create policy "admin full access" on public.%I for all to authenticated
         using ((select auth.jwt() -> ''app_metadata'' ->> ''role'') = ''admin'')
         with check ((select auth.jwt() -> ''app_metadata'' ->> ''role'') = ''admin'')',
      t
    );
  end loop;
end;
$$;

-- Data API grants (RLS above decides which rows) -------------------------------

grant usage on schema public to anon, authenticated;
grant select on
  public.settings, public.categories, public.outfits, public.outfit_photos,
  public.pieces, public.packs, public.pack_outfits
  to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
-- orders and order_items: no anon grants. Visitors book through submit_booking().

-- ---------------------------------------------------------------------------
-- Public functions
-- ---------------------------------------------------------------------------

-- Which sizes of an outfit are free for a wedding date.
-- A piece is busy if it is assigned to a confirmed or out order whose rental
-- window overlaps the requested window. An "out" order counts as busy until
-- it is returned, even past its return date.
-- SECURITY DEFINER because visitors cannot read orders; it returns only
-- size and a yes/no, never customer data.
create function public.outfit_availability(p_outfit_id uuid, p_wedding_date date)
returns table (size text, available boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with s as (
    select days_before, days_after from public.settings where id = 1
  ),
  win as (
    select daterange(
      p_wedding_date - coalesce((select days_before from s), 1),
      p_wedding_date + coalesce((select days_after from s), 2),
      '[]'
    ) as r
  ),
  busy as (
    select oi.piece_id
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where oi.piece_id is not null
      and o.status in ('confirmed', 'out')
      and daterange(
            o.pickup_date,
            case when o.status = 'out'
                 then greatest(o.return_date, (now() at time zone 'Africa/Casablanca')::date)
                 else o.return_date end,
            '[]'
          ) && (select r from win)
  )
  select p.size, bool_or(p.id not in (select piece_id from busy)) as available
  from public.pieces p
  join public.outfits f on f.id = p.outfit_id
  where p.outfit_id = p_outfit_id
    and p.active
    and f.published
  group by p.size
  order by p.size;
$$;

-- Create a booking request from the public site. Validates everything and
-- returns the order number shown to the customer and put in the WhatsApp text.
-- SECURITY DEFINER because visitors have no direct insert rights on orders.
create function public.submit_booking(
  p_customer_name  text,
  p_phone          text,
  p_wedding_date   date,
  p_outfit_id      uuid default null,
  p_pack_id        uuid default null,
  p_requested_size text default null,
  p_note           text default null
)
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_today       date := (now() at time zone 'Africa/Casablanca')::date;
  v_days_before smallint;
  v_days_after  smallint;
  v_order_id    uuid;
  v_number      integer;
begin
  if (p_outfit_id is null) = (p_pack_id is null) then
    raise exception 'exactly one of outfit or pack is required' using errcode = '22023';
  end if;

  if p_wedding_date < v_today or p_wedding_date > v_today + 365 then
    raise exception 'wedding date out of range' using errcode = '22023';
  end if;

  if p_outfit_id is not null
     and not exists (select 1 from public.outfits where id = p_outfit_id and published) then
    raise exception 'outfit not found' using errcode = '22023';
  end if;

  if p_pack_id is not null
     and not exists (select 1 from public.packs where id = p_pack_id and published) then
    raise exception 'pack not found' using errcode = '22023';
  end if;

  select days_before, days_after into v_days_before, v_days_after
  from public.settings where id = 1;

  insert into public.orders (customer_name, phone, wedding_date, note, pickup_date, return_date)
  values (
    btrim(p_customer_name),
    btrim(p_phone),
    p_wedding_date,
    nullif(btrim(p_note), ''),
    p_wedding_date - coalesce(v_days_before, 1),
    p_wedding_date + coalesce(v_days_after, 2)
  )
  returning id, number into v_order_id, v_number;

  insert into public.order_items (order_id, outfit_id, pack_id, requested_size)
  values (v_order_id, p_outfit_id, p_pack_id, nullif(btrim(p_requested_size), ''));

  return v_number;
end;
$$;

-- Functions are executable by PUBLIC by default; make the grants explicit.
revoke execute on function public.outfit_availability(uuid, date) from public;
revoke execute on function public.submit_booking(text, text, date, uuid, uuid, text, text) from public;
revoke execute on function public.set_updated_at() from public;
grant execute on function public.outfit_availability(uuid, date) to anon, authenticated;
grant execute on function public.submit_booking(text, text, date, uuid, uuid, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage: outfit photos (public read, admin write)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('outfits', 'outfits', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "admin can upload outfit photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'outfits' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "admin can read outfit photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'outfits' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "admin can update outfit photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'outfits' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check (bucket_id = 'outfits' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "admin can delete outfit photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'outfits' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- ---------------------------------------------------------------------------
-- Starting data
-- ---------------------------------------------------------------------------

-- Shop contact details are filled in from the admin Settings page.
insert into public.settings (id) values (1);

insert into public.categories (slug, name_fr, name_ar, sort) values
  ('maries',       'Mariés',                 'العرسان',          1),
  ('smokings',     'Smokings',               'تكسيدو',           2),
  ('costumes',     'Costumes',               'بدلات',            3),
  ('traditionnel', 'Selham & traditionnel',  'سلهام وتقليدي',    4),
  ('chaussures',   'Chaussures',             'أحذية',            5);
