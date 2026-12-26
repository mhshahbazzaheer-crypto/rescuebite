-- RescueBite MVP schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'customer' check (role in ('customer','merchant','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  business_name text not null,
  area text not null,
  city text not null check (city in ('Rawalpindi','Islamabad')),
  price numeric(10,2) not null check (price > 0),
  original_price numeric(10,2) not null check (original_price >= price),
  quantity integer not null check (quantity >= 0),
  pickup_start text not null,
  pickup_end text not null,
  category text not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id),
  customer_id uuid not null references public.profiles(id),
  quantity integer not null default 1 check (quantity > 0),
  status text not null default 'reserved' check (status in ('reserved','accepted','collected','cancelled')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.orders enable row level security;

create policy "profiles readable by owner" on public.profiles for select using (auth.uid() = id);
create policy "profile insert by owner" on public.profiles for insert with check (auth.uid() = id);
create policy "profile update by owner" on public.profiles for update using (auth.uid() = id);

create policy "active listings public read" on public.listings for select using (is_active = true or merchant_id = auth.uid());
create policy "merchant create own listing" on public.listings for insert with check (merchant_id = auth.uid());
create policy "merchant update own listing" on public.listings for update using (merchant_id = auth.uid()) with check (merchant_id = auth.uid());
create policy "merchant delete own listing" on public.listings for delete using (merchant_id = auth.uid());

create policy "customer read own orders" on public.orders for select using (customer_id = auth.uid());
create policy "customer create own orders" on public.orders for insert with check (customer_id = auth.uid());
create policy "customer cancel own orders" on public.orders for update using (customer_id = auth.uid()) with check (customer_id = auth.uid());

-- Create a profile automatically after a new account is registered.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''));
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- IMPORTANT before public launch:
-- Add merchant approval, admin-only policies, atomic stock decrement/reservation,
-- order management for merchants, storage bucket policies, and server-side validation.
