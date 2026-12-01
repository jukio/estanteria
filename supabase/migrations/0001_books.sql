-- Estantería: tabla de libros con Row Level Security.
create type public.book_status as enum ('pending', 'reading', 'read');

create table public.books (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 200),
  author      text not null check (char_length(author) between 1 and 120),
  status      public.book_status not null default 'pending',
  rating      smallint check (rating between 1 and 5),
  notes       text check (char_length(notes) <= 1000),
  created_at  timestamptz not null default now(),
  finished_at timestamptz,
  -- Solo los libros leídos pueden tener valoración y fecha de fin.
  constraint rating_only_when_read check (rating is null or status = 'read'),
  constraint finished_only_when_read check (finished_at is null or status = 'read')
);

create index books_user_created_idx on public.books (user_id, created_at desc);

alter table public.books enable row level security;

create policy "books_select_own" on public.books
  for select to authenticated using (user_id = (select auth.uid()));

create policy "books_insert_own" on public.books
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "books_update_own" on public.books
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "books_delete_own" on public.books
  for delete to authenticated using (user_id = (select auth.uid()));
