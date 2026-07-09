-- Run this entire file in your Supabase SQL Editor (one time setup)
-- Go to: https://supabase.com → Your Project → SQL Editor → New Query → paste → Run

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- TRANSACTIONS
create table if not exists transactions (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  type        text not null check (type in ('expense', 'income')),
  amount      numeric(10,2) not null,
  category    text not null default 'misc',
  note        text not null default '',
  date        date not null default current_date,
  created_at  timestamptz not null default now()
);

-- BILLS
create table if not exists bills (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  icon        text not null default '📦',
  name        text not null,
  amount      numeric(10,2) not null,
  due         text not null default 'Monthly',
  created_at  timestamptz not null default now()
);

-- INCOME SOURCES
create table if not exists income_sources (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  icon        text not null default '💰',
  name        text not null,
  amount      numeric(10,2) not null,
  freq        text not null default 'Monthly',
  created_at  timestamptz not null default now()
);

-- CATEGORY BUDGETS
create table if not exists category_budgets (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid references auth.users(id) on delete cascade not null,
  category_key text not null,
  budget       numeric(10,2) not null default 0,
  unique (user_id, category_key)
);

-- Row Level Security: each user only sees their own data
alter table transactions     enable row level security;
alter table bills            enable row level security;
alter table income_sources   enable row level security;
alter table category_budgets enable row level security;

create policy "Users own transactions"     on transactions     for all using (auth.uid() = user_id);
create policy "Users own bills"            on bills            for all using (auth.uid() = user_id);
create policy "Users own income_sources"   on income_sources   for all using (auth.uid() = user_id);
create policy "Users own category_budgets" on category_budgets for all using (auth.uid() = user_id);
