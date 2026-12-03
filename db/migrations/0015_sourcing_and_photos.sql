-- 0015 Sourcing fields, multi-show events and a photos table. Requires 0001.
-- Every change is additive: new columns are nullable or have a default, so existing rows and the running app keep
-- working. Run with DATABASE_URL_UNPOOLED. Nothing here is enforced on publish yet (see the note at the end).

begin;

-- Media: what the file is, how it may be used, and where it came from ------------------------------------------
alter table public.media
  add column kind text check (kind in ('photo', 'cover', 'graphic', 'model')),
  add column license text check (license in ('own', 'licensed', 'press', 'todo')),
  add column source_url text;

-- Member facts: the page a fact was taken from ------------------------------------------------------------------
alter table public.member_facts
  add column source_url text;

-- Events: source notice, venue timezone, an explicit "time not announced" flag, two more types ---------------
alter table public.events
  add column source_url text,                          -- official notice or post the date came from
  add column timezone text not null default 'Asia/Seoul',  -- IANA zone of the venue
  add column time_unknown boolean not null default false;  -- only the date is announced

-- Until now "time not announced" was stored as midnight KST (see isTimeTba in src/components/schedule/time.ts).
update public.events
   set time_unknown = true
 where (starts_at at time zone 'Asia/Seoul')::time = time '00:00';

alter table public.events drop constraint if exists events_event_type_check;
alter table public.events
  add constraint events_event_type_check
  check (event_type in ('concert', 'fanmeet', 'broadcast', 'festival', 'showcase', 'release', 'other'));

-- One row per show time of an event that runs more than once (two concert nights, several broadcast slots).
-- events.starts_at stays the first show, so lists and the countdown need no join.
create table public.event_shows (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events on delete cascade,
  starts_at timestamptz not null,
  unique (event_id, starts_at)
);

-- Mini City: size and colour of a spot's building -----------------------------------------------------------------
alter table public.city_spots
  add column scale real not null default 1 check (scale > 0 and scale <= 10),
  add column color_hex text check (color_hex ~ '^#[0-9A-Fa-f]{6}$');

-- Photos: one row per published picture, pointing at its file in media ---------------------------------------
create table public.photos (
  id uuid primary key default gen_random_uuid(),
  media_id uuid not null references public.media on delete cascade,
  member_ids uuid[] not null default '{}',             -- empty = group shot
  album_id uuid references public.albums on delete set null,   -- the era it belongs to
  caption text,
  kind text check (kind in ('concept_photo', 'teaser', 'jacket', 'mv_still', 'stage', 'behind_the_scenes')),
  taken_on date,
  sort_order int not null default 0,
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now()
);
create index photos_album_idx on public.photos (status, album_id, sort_order);
create index photos_member_ids_idx on public.photos using gin (member_ids);

commit;

-- Not in this migration, on purpose:
--   * "a published event / fact must have a source_url". Existing published rows have none, so the check would
--     fail today. Add it once the sources are filled in.
--   * rate_limits. Nothing calls it yet; it comes with the code that does.
