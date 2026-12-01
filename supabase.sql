create table if not exists public.seats (
  id uuid primary key default gen_random_uuid(),
  nickname text not null check (char_length(nickname) between 1 and 20),
  section text not null,
  row_label text not null,
  seat_number text not null,
  show_date text,
  created_at timestamptz not null default now(),
  constraint unique_seat unique (show_date, section, row_label, seat_number)
);
alter table public.seats enable row level security;
create policy "Anyone can read seats" on public.seats for select using (true);
create policy "Anyone can add seats" on public.seats for insert with check (
  char_length(nickname) between 1 and 20
  and char_length(section) <= 8
  and char_length(row_label) <= 8
  and char_length(seat_number) <= 8
);
alter publication supabase_realtime add table public.seats;
