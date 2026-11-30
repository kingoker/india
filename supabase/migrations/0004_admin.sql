-- =====================================================================
-- Админка: каталог из БД, настройки сайта, картинки, роли редакторов.
--
-- 1. Таблицы каталога (yagyas, services, tours) получают колонки,
--    совпадающие с формой данных на сайте (useCatalog.ts). Ничего не удаляем:
--    только add column if not exists и снятие not null с даты.
-- 2. yagya.settings — ключ/значение: ссылки ЮKassa, Telegram, Instagram.
-- 3. yagya.admins + yagya.is_admin() — кто может редактировать.
--    Пользователи создаются в Supabase Auth (Studio → Authentication → Add user),
--    затем их id добавляется в yagya.admins (см. README, раздел «Админка»).
-- 4. Storage-бакет yagya-media (публичное чтение, запись только админам).
--
-- Админка пишет в БД прямо из браузера под JWT вошедшего эксперта,
-- права проверяет RLS через yagya.is_admin().
-- Применять ПОСЛЕ 0001–0003.
-- =====================================================================

-- ---------- Админы ----------
create table if not exists yagya.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  created_at timestamptz default now()
);
alter table yagya.admins enable row level security;

create or replace function yagya.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from yagya.admins where user_id = auth.uid())
$$;
grant execute on function yagya.is_admin() to anon, authenticated;

-- Каждый видит только свою строку (так админка понимает, есть ли доступ)
drop policy if exists "admin sees self" on yagya.admins;
create policy "admin sees self" on yagya.admins for select using (user_id = auth.uid());

-- ---------- Ягьи ----------
alter table yagya.yagyas alter column date drop not null;
alter table yagya.yagyas add column if not exists theme      text;  -- money/health/protect/love/spirit/work
alter table yagya.yagyas add column if not exists date_label text;  -- «5 окт» — как показывать дату
alter table yagya.yagyas add column if not exists image      text;
alter table yagya.yagyas add column if not exists sort       int default 0;

-- ---------- Практики и консультации (services) ----------
alter table yagya.services add column if not exists theme       text;
alter table yagya.services add column if not exists theme_label text;  -- подпись темы: «Подсознание»

-- ---------- Туры ----------
alter table yagya.tours alter column date drop not null;
alter table yagya.tours add column if not exists category       text;   -- temples/practice/journey/rest
alter table yagya.tours add column if not exists category_label text;
alter table yagya.tours add column if not exists status         text default 'dates'; -- past/soon/dates/individual/new
alter table yagya.tours add column if not exists price_note     text;
alter table yagya.tours add column if not exists cover_pos      text default '50% 50%';
alter table yagya.tours add column if not exists gallery        text[] default '{}';
alter table yagya.tours add column if not exists about          text[] default '{}';
alter table yagya.tours add column if not exists focus          text;
alter table yagya.tours add column if not exists program        jsonb default '[]';  -- [{t?, items: []}]
alter table yagya.tours add column if not exists note           text;
alter table yagya.tours add column if not exists sort           int default 0;

-- ---------- Отзывы ----------
-- tag — о чём отзыв («Смрити-медитация»), video_poster — обложка видео
alter table yagya.reviews add column if not exists tag          text;
alter table yagya.reviews add column if not exists video_poster text;

-- ---------- Настройки сайта ----------
create table if not exists yagya.settings (
  key        text primary key,
  value      text,
  updated_at timestamptz default now()
);
alter table yagya.settings enable row level security;
drop policy if exists "public read settings" on yagya.settings;
create policy "public read settings" on yagya.settings for select using (true);

insert into yagya.settings (key, value) values
  ('pay_link_yagya', ''),
  ('pay_link_consult', ''),
  ('pay_link_tour', ''),
  ('telegram_contact', ''),
  ('instagram_url', '')
on conflict (key) do nothing;

-- =====================================================================
-- RLS для редакторов: полный доступ к контенту, чтение заявок
-- =====================================================================
do $$
declare t text;
begin
  foreach t in array array['yagyas', 'services', 'tours', 'tour_days', 'reviews', 'settings', 'courses', 'articles']
  loop
    execute format('drop policy if exists "admin all %1$s" on yagya.%1$I', t);
    execute format(
      'create policy "admin all %1$s" on yagya.%1$I for all to authenticated using (yagya.is_admin()) with check (yagya.is_admin())',
      t
    );
    execute format('grant select, insert, update, delete on yagya.%I to authenticated', t);
  end loop;
end $$;

-- Заявки: админ читает и меняет статус, но не удаляет (история обращений)
drop policy if exists "admin read leads" on yagya.leads;
create policy "admin read leads" on yagya.leads for select to authenticated using (yagya.is_admin());
drop policy if exists "admin update leads" on yagya.leads;
create policy "admin update leads" on yagya.leads for update to authenticated
  using (yagya.is_admin()) with check (yagya.is_admin());
grant select, update on yagya.leads to authenticated;
grant select on yagya.admins to authenticated;

-- =====================================================================
-- Storage: публичный бакет для картинок сайта
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('yagya-media', 'yagya-media', true, 10485760,
        array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4'])
on conflict (id) do nothing;

drop policy if exists "yagya-media public read" on storage.objects;
create policy "yagya-media public read" on storage.objects
  for select using (bucket_id = 'yagya-media');

drop policy if exists "yagya-media admin insert" on storage.objects;
create policy "yagya-media admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'yagya-media' and yagya.is_admin());

drop policy if exists "yagya-media admin update" on storage.objects;
create policy "yagya-media admin update" on storage.objects
  for update to authenticated using (bucket_id = 'yagya-media' and yagya.is_admin());

drop policy if exists "yagya-media admin delete" on storage.objects;
create policy "yagya-media admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'yagya-media' and yagya.is_admin());
