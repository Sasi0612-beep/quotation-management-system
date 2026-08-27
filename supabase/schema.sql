-- QuoteFlow database setup
-- Run this entire file in Supabase Dashboard -> SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quotation_number text not null,
  customer_name text not null,
  company_name text default '',
  email text not null,
  phone text default '',
  quotation_date date not null,
  valid_until date not null,
  subtotal numeric(14,2) not null default 0,
  gst numeric(14,2) not null default 0,
  total numeric(14,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotations(id) on delete cascade,
  product_name text not null,
  quantity numeric(12,2) not null check (quantity > 0),
  unit_price numeric(14,2) not null check (unit_price >= 0),
  discount numeric(5,2) not null default 0 check (discount >= 0 and discount <= 100),
  amount numeric(14,2) not null default 0
);

create index if not exists quotations_user_id_idx on public.quotations(user_id);
create index if not exists quotation_items_quotation_id_idx on public.quotation_items(quotation_id);

alter table public.quotations enable row level security;
alter table public.quotation_items enable row level security;

revoke all on table public.quotations from anon, authenticated;
revoke all on table public.quotation_items from anon, authenticated;

grant select, insert, delete on table public.quotations to authenticated;
grant select, insert, delete on table public.quotation_items to authenticated;

drop policy if exists "Users can view their own quotations" on public.quotations;
create policy "Users can view their own quotations"
on public.quotations for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own quotations" on public.quotations;
create policy "Users can create their own quotations"
on public.quotations for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own quotations" on public.quotations;
create policy "Users can delete their own quotations"
on public.quotations for delete to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can view items from their quotations" on public.quotation_items;
create policy "Users can view items from their quotations"
on public.quotation_items for select to authenticated
using (
  exists (
    select 1 from public.quotations q
    where q.id = quotation_items.quotation_id
      and q.user_id = (select auth.uid())
  )
);

drop policy if exists "Users can create items for their quotations" on public.quotation_items;
create policy "Users can create items for their quotations"
on public.quotation_items for insert to authenticated
with check (
  exists (
    select 1 from public.quotations q
    where q.id = quotation_items.quotation_id
      and q.user_id = (select auth.uid())
  )
);

drop policy if exists "Users can delete items from their quotations" on public.quotation_items;
create policy "Users can delete items from their quotations"
on public.quotation_items for delete to authenticated
using (
  exists (
    select 1 from public.quotations q
    where q.id = quotation_items.quotation_id
      and q.user_id = (select auth.uid())
  )
);
