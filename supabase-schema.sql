-- ============================================================
-- BYSABR — схема базы данных для Supabase
-- Одна универсальная таблица key/value, в которой хранятся все
-- общие данные магазина как JSON (товары, заказы, клиенты и т.д.).
-- Слой синхронизации (sync.js) сам раскладывает данные по ключам.
-- ============================================================

create table if not exists public.store (
    key         text primary key,
    value       jsonb,
    updated_at  timestamptz not null default now()
);

-- Включаем Row Level Security и открываем доступ анонимному ключу.
-- (Витрина публичная: посетители читают товары и оставляют заказы
--  без входа. Ключ anon безопасно держать во фронтенде.)
alter table public.store enable row level security;

drop policy if exists "store_read"   on public.store;
drop policy if exists "store_insert" on public.store;
drop policy if exists "store_update" on public.store;

create policy "store_read"   on public.store for select using (true);
create policy "store_insert" on public.store for insert with check (true);
create policy "store_update" on public.store for update using (true) with check (true);

-- Включаем realtime, чтобы изменения прилетали на другие устройства.
alter publication supabase_realtime add table public.store;
