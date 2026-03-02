-- Add review_count column to business_profiles
alter table public.business_profiles
  add column if not exists review_count integer default 0 not null;
