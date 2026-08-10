-- Melora Luxe Gallery + Testimonials CMS
-- Apply this migration to the same Supabase project used by Melora Luxe.

create extension if not exists pgcrypto;

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  media_type text not null check (media_type in ('image', 'video')),
  storage_path text not null unique,
  public_url text not null,
  title text,
  caption text,
  category text,
  alt_text text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists gallery_items_public_idx
  on public.gallery_items (is_published, is_featured desc, sort_order asc, created_at desc);
create index if not exists gallery_items_category_idx
  on public.gallery_items (category);

alter table public.gallery_items enable row level security;
drop policy if exists "Public can read published gallery items" on public.gallery_items;
create policy "Public can read published gallery items"
  on public.gallery_items
  for select
  to anon, authenticated
  using (is_published = true);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  occasion text,
  city text,
  testimonial text not null,
  rating integer check (rating between 1 and 5),
  client_image_path text,
  client_image_url text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists testimonials_public_idx
  on public.testimonials (is_published, is_featured desc, sort_order asc, created_at desc);

alter table public.testimonials enable row level security;
drop policy if exists "Public can read published testimonials" on public.testimonials;
create policy "Public can read published testimonials"
  on public.testimonials
  for select
  to anon, authenticated
  using (is_published = true);

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'melora-gallery',
  'melora-gallery',
  true,
  125829120,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'video/mp4',
    'video/webm'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
