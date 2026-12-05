-- Entries for the 4-Letter Challenge. The server action creates this table
-- on first use if it is missing; this file is the same definition for anyone
-- who prefers to run it by hand.
create table if not exists challenge_entries (
  id bigserial primary key,
  email text not null check (char_length(email) between 3 and 254),
  x_handle text not null check (char_length(x_handle) between 1 and 15),
  name text not null check (char_length(name) = 4),
  report_url text not null,
  -- 'verified': the report shows the .com and the X handle free.
  -- 'needs_review': the report could not be read, so someone looks by hand.
  check_status text not null check (check_status in ('verified', 'needs_review')),
  created_at timestamptz not null default now()
);
create unique index if not exists challenge_entries_email_idx
  on challenge_entries (lower(email));
create index if not exists challenge_entries_created_idx
  on challenge_entries (created_at);
