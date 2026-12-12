-- =============================================================================
-- Follow-up to the initial schema:
--   1. A pack booking creates one order line per outfit in the pack, so the
--      shop can assign one physical piece per outfit when confirming.
--   2. Phone numbers are normalised (spaces, dashes, dots removed) before the
--      check constraint runs, so "+212 6 94 67 26 05" is accepted.
--   3. Orders are published to Realtime so the admin dashboard updates live.
--      RLS still applies: only admins receive order events.
-- =============================================================================

create or replace function public.submit_booking(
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
  v_phone       text := regexp_replace(coalesce(p_phone, ''), '[\s.\-()]', '', 'g');
  v_size        text := nullif(btrim(p_requested_size), '');
  v_days_before smallint;
  v_days_after  smallint;
  v_order_id    uuid;
  v_number      integer;
begin
  if (p_outfit_id is null) = (p_pack_id is null) then
    raise exception 'exactly one of outfit or pack is required' using errcode = '22023';
  end if;

  if p_wedding_date is null or p_wedding_date < v_today or p_wedding_date > v_today + 365 then
    raise exception 'wedding date out of range' using errcode = '22023';
  end if;

  if v_phone !~ '^\+?[0-9]{9,15}$' then
    raise exception 'invalid phone number' using errcode = '22023';
  end if;

  if char_length(btrim(coalesce(p_customer_name, ''))) not between 2 and 80 then
    raise exception 'invalid name' using errcode = '22023';
  end if;

  if p_outfit_id is not null
     and not exists (select 1 from public.outfits where id = p_outfit_id and published) then
    raise exception 'outfit not found' using errcode = '22023';
  end if;

  if p_pack_id is not null and not exists (
    select 1 from public.packs p
    where p.id = p_pack_id and p.published
      and exists (select 1 from public.pack_outfits po where po.pack_id = p.id)
  ) then
    raise exception 'pack not found' using errcode = '22023';
  end if;

  select days_before, days_after into v_days_before, v_days_after
  from public.settings where id = 1;

  insert into public.orders (customer_name, phone, wedding_date, note, pickup_date, return_date)
  values (
    btrim(p_customer_name),
    v_phone,
    p_wedding_date,
    nullif(btrim(p_note), ''),
    p_wedding_date - coalesce(v_days_before, 1),
    p_wedding_date + coalesce(v_days_after, 2)
  )
  returning id, number into v_order_id, v_number;

  if p_outfit_id is not null then
    insert into public.order_items (order_id, outfit_id, requested_size)
    values (v_order_id, p_outfit_id, v_size);
  else
    -- One line per outfit in the pack. The customer's size applies to clothing;
    -- shoe sizes differ, so shoe lines are left for the shop to measure.
    insert into public.order_items (order_id, outfit_id, pack_id, requested_size)
    select v_order_id, po.outfit_id, p_pack_id,
           case when c.slug = 'chaussures' then null else v_size end
    from public.pack_outfits po
    join public.outfits o on o.id = po.outfit_id
    join public.categories c on c.id = o.category_id
    where po.pack_id = p_pack_id;
  end if;

  return v_number;
end;
$$;

-- create or replace keeps existing grants; restate them to be explicit.
revoke execute on function public.submit_booking(text, text, date, uuid, uuid, text, text) from public;
grant execute on function public.submit_booking(text, text, date, uuid, uuid, text, text) to anon, authenticated;

-- Live updates for the admin dashboard.
alter publication supabase_realtime add table public.orders;
