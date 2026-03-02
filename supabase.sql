-- Create the business_profiles table
create table public.business_profiles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  business_name text not null,
  google_review_link text not null,
  logo_url text,
  slug text unique not null,
  extra_data jsonb default '{}'::jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.business_profiles enable row level security;

-- Policy: Users can insert their own profile
create policy "Users can insert their own profile" on public.business_profiles
  for insert with check (auth.uid() = user_id);

-- Policy: Users can view their own profile
create policy "Users can view their own profile" on public.business_profiles
  for select using (auth.uid() = user_id);

-- Policy: Users can update their own profile
create policy "Users can update their own profile" on public.business_profiles
  for update using (auth.uid() = user_id);

-- Policy: ANYONE can read a profile (required for the public dynamic page `/[slug]`)
create policy "Public can read profiles" on public.business_profiles
  for select using (true);

-- Create a storage bucket for logos
insert into storage.buckets (id, name, public) values ('logos', 'logos', true);

-- Policy: Only authenticated users can upload logos
create policy "Authenticated users can upload logos" on storage.objects
  for insert with check (auth.role() = 'authenticated' and bucket_id = 'logos');

-- Policy: Anyone can view logos
create policy "Anyone can view logos" on storage.objects
  for select using (bucket_id = 'logos');
