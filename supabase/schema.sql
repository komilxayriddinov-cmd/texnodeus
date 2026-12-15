-- Run this SQL in your Supabase Dashboard -> SQL Editor

create table if not exists public.products (
  id text primary key,
  category text not null,
  brand text not null,
  image text not null,
  price bigint not null,
  old_price bigint,
  rating numeric default 4.9,
  reviews integer default 1,
  badge text default '',
  warranty jsonb not null default '{"uz":"1 yil rasmiy kafolat","ru":"1 год официальной гарантии"}',
  color jsonb not null default '{"uz":"Qora","ru":"Чёрный"}',
  name jsonb not null,
  short_desc jsonb not null,
  specs jsonb not null default '[]',
  created_at timestamptz default now()
);

create table if not exists public.orders (
  id text primary key,
  customer_name text not null,
  phone text not null,
  address text not null,
  total bigint not null,
  items_count integer not null,
  date text not null,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Public read/write policies for storefront & admin panel
create policy "Allow public read products" on public.products
  for select using (true);

create policy "Allow public insert products" on public.products
  for insert with check (true);

create policy "Allow public update products" on public.products
  for update using (true);

create policy "Allow public delete products" on public.products
  for delete using (true);

create policy "Allow public read orders" on public.orders
  for select using (true);

create policy "Allow public insert orders" on public.orders
  for insert with check (true);

-- Grant table privileges to anon and authenticated roles
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.products to anon, authenticated;
grant select, insert on table public.orders to anon, authenticated;
