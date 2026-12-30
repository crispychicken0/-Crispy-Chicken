-- Crispy Chicken Branch Locator 2.0
-- Run once in Supabase SQL Editor, after the earlier migrations. Safe to re-run:
-- it never overwrites a branch you have already edited.
begin;

alter table public.branches
  add column if not exists slug text,
  add column if not exists name_ar text,
  add column if not exists area text,
  add column if not exists area_ar text,
  add column if not exists address text,
  add column if not exists address_ar text,
  add column if not exists lat double precision check (lat between 22 and 27),
  add column if not exists lng double precision check (lng between 51 and 57),
  add column if not exists coords_verified boolean not null default false,
  add column if not exists phone text,
  add column if not exists whatsapp text,
  add column if not exists hours text,
  add column if not exists hours_ar text,
  add column if not exists services text[] not null default '{}',
  add column if not exists status text not null default 'unconfirmed'
    check (status in ('unconfirmed','open','temporarily_closed','coming_soon')),
  add column if not exists kind text not null default 'branch' check (kind in ('branch','facility')),
  add column if not exists photo_url text check (photo_url ~ '^https://'),
  add column if not exists maps_url text check (maps_url ~ '^https://'),
  add column if not exists published boolean not null default false,
  add column if not exists sort_order integer not null default 1000;

create unique index if not exists branches_slug_unique on public.branches (slug);

-- Visitors may only READ published rows. Writing stays admin-only
-- (policy "admin manages branches" from 20261228000300).
grant select (id,slug,name,name_ar,emirate,area,area_ar,address,address_ar,lat,lng,coords_verified,
  phone,whatsapp,hours,hours_ar,services,status,kind,photo_url,maps_url,published,sort_order)
  on public.branches to anon;
drop policy if exists "public reads published branches" on public.branches;
create policy "public reads published branches"
  on public.branches for select to anon, authenticated using (published);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('branch-photos','branch-photos', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "Public reads branch photos" on storage.objects;
create policy "Public reads branch photos" on storage.objects for select
  to anon, authenticated using (bucket_id='branch-photos');
drop policy if exists "Admins add branch photos" on storage.objects;
create policy "Admins add branch photos" on storage.objects for insert to authenticated
  with check (bucket_id='branch-photos' and (auth.jwt() -> 'app_metadata' ->> 'role')='admin');
drop policy if exists "Admins delete branch photos" on storage.objects;
create policy "Admins delete branch photos" on storage.objects for delete to authenticated
  using (bucket_id='branch-photos' and (auth.jwt() -> 'app_metadata' ->> 'role')='admin');

-- Hamdan
update public.branches set slug='hamdan', name_ar='حمدان', emirate='Abu Dhabi', area='Al Danah, opposite Sun & Sand Sports', area_ar='الدانة، مقابل صن آند ساند للرياضة', address='722 Hamdan Bin Mohammed St, Al Danah', address_ar=null, lat=24.4952996, lng=54.3714579, coords_verified=false, phone='600527488', whatsapp='971501882206', hours=null, hours_ar=null, services='{}'::text[], status='unconfirmed', kind='branch', photo_url=null, maps_url=null, published=true, sort_order=10, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Hamdan') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='hamdan');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'hamdan', 'Hamdan', 'حمدان', 'Abu Dhabi', 'Al Danah, opposite Sun & Sand Sports', 'الدانة، مقابل صن آند ساند للرياضة', '722 Hamdan Bin Mohammed St, Al Danah', null, 24.4952996, 54.3714579, false, '600527488', '971501882206', null, null, '{}'::text[], 'unconfirmed', 'branch', null, null, true, 10
 where not exists (select 1 from public.branches where slug='hamdan');

-- Shabiya 11
update public.branches set slug='shabiya-11', name_ar='شعبية 11', emirate='Abu Dhabi', area='ME11, Mohamed Bin Zayed City', area_ar='ME11، مدينة محمد بن زايد', address='ME11, Mohamed Bin Zayed City', address_ar=null, lat=24.3273301, lng=54.5353479, coords_verified=false, phone='600527488', whatsapp='971501882206', hours=null, hours_ar=null, services='{}'::text[], status='unconfirmed', kind='branch', photo_url=null, maps_url=null, published=true, sort_order=20, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Shabiya 11') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='shabiya-11');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'shabiya-11', 'Shabiya 11', 'شعبية 11', 'Abu Dhabi', 'ME11, Mohamed Bin Zayed City', 'ME11، مدينة محمد بن زايد', 'ME11, Mohamed Bin Zayed City', null, 24.3273301, 54.5353479, false, '600527488', '971501882206', null, null, '{}'::text[], 'unconfirmed', 'branch', null, null, true, 20
 where not exists (select 1 from public.branches where slug='shabiya-11');

-- Khalidiyah
update public.branches set slug='khalidiyah', name_ar='الخالدية', emirate='Abu Dhabi', area='Khalidiya Tower, opposite Grand Store', area_ar='برج الخالدية، مقابل جراند ستور', address='Khalidiya Tower, Al Khalidiya Street', address_ar=null, lat=24.4777988, lng=54.3537698, coords_verified=false, phone='600527488', whatsapp='971501882206', hours=null, hours_ar=null, services='{}'::text[], status='unconfirmed', kind='branch', photo_url=null, maps_url=null, published=true, sort_order=30, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Khalidiyah') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='khalidiyah');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'khalidiyah', 'Khalidiyah', 'الخالدية', 'Abu Dhabi', 'Khalidiya Tower, opposite Grand Store', 'برج الخالدية، مقابل جراند ستور', 'Khalidiya Tower, Al Khalidiya Street', null, 24.4777988, 54.3537698, false, '600527488', '971501882206', null, null, '{}'::text[], 'unconfirmed', 'branch', null, null, true, 30
 where not exists (select 1 from public.branches where slug='khalidiyah');

-- Muroor
update public.branches set slug='muroor', name_ar='المرور', emirate='Abu Dhabi', area='Muroor Road, Al Sa''adah', area_ar='شارع المرور، السعادة', address='31 Muroor Road', address_ar=null, lat=24.4336634, lng=54.4378075, coords_verified=false, phone='600527488', whatsapp='971501882206', hours=null, hours_ar=null, services='{}'::text[], status='unconfirmed', kind='branch', photo_url=null, maps_url=null, published=true, sort_order=40, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Muroor') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='muroor');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'muroor', 'Muroor', 'المرور', 'Abu Dhabi', 'Muroor Road, Al Sa''adah', 'شارع المرور، السعادة', '31 Muroor Road', null, 24.4336634, 54.4378075, false, '600527488', '971501882206', null, null, '{}'::text[], 'unconfirmed', 'branch', null, null, true, 40
 where not exists (select 1 from public.branches where slug='muroor');

-- Electra
update public.branches set slug='electra', name_ar='إلكترا', emirate='Abu Dhabi', area='Electra Street', area_ar='شارع إلكترا', address=null, address_ar=null, lat=null, lng=null, coords_verified=false, phone='600527488', whatsapp='971501882206', hours=null, hours_ar=null, services='{}'::text[], status='unconfirmed', kind='branch', photo_url=null, maps_url=null, published=true, sort_order=50, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Electra') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='electra');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'electra', 'Electra', 'إلكترا', 'Abu Dhabi', 'Electra Street', 'شارع إلكترا', null, null, null, null, false, '600527488', '971501882206', null, null, '{}'::text[], 'unconfirmed', 'branch', null, null, true, 50
 where not exists (select 1 from public.branches where slug='electra');

-- Mussafah
update public.branches set slug='mussafah', name_ar='مصفح', emirate='Abu Dhabi', area='Mussafah', area_ar='مصفح', address=null, address_ar=null, lat=null, lng=null, coords_verified=false, phone='600527488', whatsapp='971501882206', hours=null, hours_ar=null, services='{}'::text[], status='unconfirmed', kind='branch', photo_url=null, maps_url=null, published=true, sort_order=60, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Mussafah') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='mussafah');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'mussafah', 'Mussafah', 'مصفح', 'Abu Dhabi', 'Mussafah', 'مصفح', null, null, null, null, false, '600527488', '971501882206', null, null, '{}'::text[], 'unconfirmed', 'branch', null, null, true, 60
 where not exists (select 1 from public.branches where slug='mussafah');

-- Al Barsha
update public.branches set slug='al-barsha', name_ar='البرشاء', emirate='Dubai', area='Al Barsha First', area_ar='البرشاء الأولى', address='Al Barsha First', address_ar=null, lat=25.1151968, lng=55.2045484, coords_verified=false, phone='600527488', whatsapp='971501882206', hours=null, hours_ar=null, services='{}'::text[], status='unconfirmed', kind='branch', photo_url=null, maps_url=null, published=true, sort_order=70, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Al Barsha') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='al-barsha');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'al-barsha', 'Al Barsha', 'البرشاء', 'Dubai', 'Al Barsha First', 'البرشاء الأولى', 'Al Barsha First', null, 25.1151968, 55.2045484, false, '600527488', '971501882206', null, null, '{}'::text[], 'unconfirmed', 'branch', null, null, true, 70
 where not exists (select 1 from public.branches where slug='al-barsha');

-- Al Satwa
update public.branches set slug='satwa', name_ar='السطوة', emirate='Dubai', area='Al Satwa', area_ar='السطوة', address=null, address_ar=null, lat=null, lng=null, coords_verified=false, phone='600527488', whatsapp='971501882206', hours=null, hours_ar=null, services='{}'::text[], status='unconfirmed', kind='branch', photo_url=null, maps_url=null, published=true, sort_order=80, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Al Satwa') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='satwa');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'satwa', 'Al Satwa', 'السطوة', 'Dubai', 'Al Satwa', 'السطوة', null, null, null, null, false, '600527488', '971501882206', null, null, '{}'::text[], 'unconfirmed', 'branch', null, null, true, 80
 where not exists (select 1 from public.branches where slug='satwa');

-- Al Rigga
update public.branches set slug='al-rigga', name_ar='الرقة', emirate='Dubai', area='Al Rigga Road, Deira', area_ar='شارع الرقة، ديرة', address='Al Rigga Road, Deira', address_ar=null, lat=25.2648472, lng=55.320272, coords_verified=false, phone='600527488', whatsapp='971501882206', hours=null, hours_ar=null, services='{}'::text[], status='unconfirmed', kind='branch', photo_url=null, maps_url=null, published=true, sort_order=90, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Al Rigga') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='al-rigga');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'al-rigga', 'Al Rigga', 'الرقة', 'Dubai', 'Al Rigga Road, Deira', 'شارع الرقة، ديرة', 'Al Rigga Road, Deira', null, 25.2648472, 55.320272, false, '600527488', '971501882206', null, null, '{}'::text[], 'unconfirmed', 'branch', null, null, true, 90
 where not exists (select 1 from public.branches where slug='al-rigga');

-- Al Karama
update public.branches set slug='al-karama', name_ar='الكرامة', emirate='Dubai', area='Al Karama', area_ar='الكرامة', address='Al Karama', address_ar=null, lat=25.2534375, lng=55.3053125, coords_verified=false, phone='600527488', whatsapp='971501882206', hours=null, hours_ar=null, services='{}'::text[], status='unconfirmed', kind='branch', photo_url=null, maps_url=null, published=true, sort_order=100, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Al Karama') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='al-karama');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'al-karama', 'Al Karama', 'الكرامة', 'Dubai', 'Al Karama', 'الكرامة', 'Al Karama', null, 25.2534375, 55.3053125, false, '600527488', '971501882206', null, null, '{}'::text[], 'unconfirmed', 'branch', null, null, true, 100
 where not exists (select 1 from public.branches where slug='al-karama');

-- Al Majaz
update public.branches set slug='al-majaz', name_ar='المجاز', emirate='Sharjah', area='Al Majaz 2', area_ar='المجاز 2', address='Al Majaz 2', address_ar=null, lat=25.3254207, lng=55.3904413, coords_verified=false, phone='600527488', whatsapp='971501882206', hours=null, hours_ar=null, services='{}'::text[], status='unconfirmed', kind='branch', photo_url=null, maps_url=null, published=true, sort_order=110, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Al Majaz') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='al-majaz');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'al-majaz', 'Al Majaz', 'المجاز', 'Sharjah', 'Al Majaz 2', 'المجاز 2', 'Al Majaz 2', null, 25.3254207, 55.3904413, false, '600527488', '971501882206', null, null, '{}'::text[], 'unconfirmed', 'branch', null, null, true, 110
 where not exists (select 1 from public.branches where slug='al-majaz');

-- Silicon Oasis
update public.branches set slug='silicon-oasis', name_ar='واحة السيليكون', emirate='Dubai', area='Dubai Silicon Oasis', area_ar='واحة دبي للسيليكون', address=null, address_ar=null, lat=null, lng=null, coords_verified=false, phone='600527488', whatsapp='971501882206', hours=null, hours_ar=null, services='{}'::text[], status='unconfirmed', kind='branch', photo_url=null, maps_url=null, published=true, sort_order=120, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Dubai Silicon Oasis') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='silicon-oasis');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'silicon-oasis', 'Silicon Oasis', 'واحة السيليكون', 'Dubai', 'Dubai Silicon Oasis', 'واحة دبي للسيليكون', null, null, null, null, false, '600527488', '971501882206', null, null, '{}'::text[], 'unconfirmed', 'branch', null, null, true, 120
 where not exists (select 1 from public.branches where slug='silicon-oasis');

-- Central Kitchen & Factory
update public.branches set slug='central-kitchen', name_ar='المطبخ المركزي والمصنع', emirate='Abu Dhabi', area='Mussafah', area_ar='مصفح', address='Mussafah', address_ar=null, lat=24.3558483, lng=54.4846611, coords_verified=true, phone=null, whatsapp=null, hours=null, hours_ar=null, services='{}'::text[], status='open', kind='facility', photo_url=null, maps_url='https://maps.app.goo.gl/GbZiHpoWMYGVYXDU6', published=true, sort_order=130, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Central Kitchen') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='central-kitchen');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'central-kitchen', 'Central Kitchen & Factory', 'المطبخ المركزي والمصنع', 'Abu Dhabi', 'Mussafah', 'مصفح', 'Mussafah', null, 24.3558483, 54.4846611, true, null, null, null, null, '{}'::text[], 'open', 'facility', null, 'https://maps.app.goo.gl/GbZiHpoWMYGVYXDU6', true, 130
 where not exists (select 1 from public.branches where slug='central-kitchen');

-- Al Nuaimiya
update public.branches set slug='al-nuaimiya', name_ar='النعيمية', emirate='Ajman', area='Al Nuaimiya (planned area)', area_ar='النعيمية (المنطقة المخططة)', address=null, address_ar=null, lat=25.3993, lng=55.4785, coords_verified=false, phone=null, whatsapp=null, hours=null, hours_ar=null, services='{}'::text[], status='coming_soon', kind='branch', photo_url=null, maps_url=null, published=true, sort_order=140, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Ajman') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='al-nuaimiya');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'al-nuaimiya', 'Al Nuaimiya', 'النعيمية', 'Ajman', 'Al Nuaimiya (planned area)', 'النعيمية (المنطقة المخططة)', null, null, 25.3993, 55.4785, false, null, null, null, null, '{}'::text[], 'coming_soon', 'branch', null, null, true, 140
 where not exists (select 1 from public.branches where slug='al-nuaimiya');

-- Khalifa City
update public.branches set slug='khalifa-city', name_ar='مدينة خليفة', emirate='Abu Dhabi', area='Khalifa City', area_ar='مدينة خليفة', address=null, address_ar=null, lat=null, lng=null, coords_verified=false, phone='600527488', whatsapp='971501882206', hours=null, hours_ar=null, services='{}'::text[], status='unconfirmed', kind='branch', photo_url=null, maps_url=null, published=false, sort_order=150, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Khalifa City') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='khalifa-city');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'khalifa-city', 'Khalifa City', 'مدينة خليفة', 'Abu Dhabi', 'Khalifa City', 'مدينة خليفة', null, null, null, null, false, '600527488', '971501882206', null, null, '{}'::text[], 'unconfirmed', 'branch', null, null, false, 150
 where not exists (select 1 from public.branches where slug='khalifa-city');

-- Al Hudaiba
update public.branches set slug='al-hudaiba', name_ar='الحضيبة', emirate='Dubai', area='Al Hudaiba', area_ar='الحضيبة', address='Al Hudaiba', address_ar=null, lat=25.2312075, lng=55.2703957, coords_verified=false, phone='600527488', whatsapp='971501882206', hours=null, hours_ar=null, services='{}'::text[], status='unconfirmed', kind='branch', photo_url=null, maps_url=null, published=false, sort_order=160, updated_at=now()
 where id=(select id from public.branches where slug is null and lower(name)=lower('Al Hudaiba') order by created_at limit 1)
   and not exists (select 1 from public.branches where slug='al-hudaiba');
insert into public.branches (slug, name, name_ar, emirate, area, area_ar, address, address_ar, lat, lng, coords_verified, phone, whatsapp, hours, hours_ar, services, status, kind, photo_url, maps_url, published, sort_order)
 select 'al-hudaiba', 'Al Hudaiba', 'الحضيبة', 'Dubai', 'Al Hudaiba', 'الحضيبة', 'Al Hudaiba', null, 25.2312075, 55.2703957, false, '600527488', '971501882206', null, null, '{}'::text[], 'unconfirmed', 'branch', null, null, false, 160
 where not exists (select 1 from public.branches where slug='al-hudaiba');

commit;
