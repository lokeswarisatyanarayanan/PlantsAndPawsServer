create function touch_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create table person (
  id uuid primary key,
  firebase_uid text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table home (
  id uuid primary key,
  name text,
  settled_sections text[] not null default '{}'
    check (settled_sections <@ array['food', 'daily', 'health', 'green', 'bday']),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table home_member (
  home_id uuid not null references home on delete cascade,
  person_id uuid not null references person on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (home_id, person_id)
);
create index home_member_person on home_member (person_id);

create table pet (
  id uuid primary key,
  home_id uuid not null references home on delete cascade,
  kind text not null check (kind in ('dog', 'cat', 'plant', 'other')),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  look text not null,
  birth_year smallint check (birth_year between 1950 and 2200),
  birth_month smallint check (birth_month between 1 and 12),
  birth_day smallint check (birth_day between 1 and 31),
  birth_is_rough boolean not null default false,
  left_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (home_id, id),
  check (birth_day is null or birth_month is not null)
);

create table care_plan (
  id uuid primary key,
  home_id uuid not null references home on delete cascade,
  for_house boolean not null default false,
  kind text not null check (kind in (
    'food', 'water', 'litter', 'cage', 'walk', 'play', 'brush', 'bath', 'nails',
    'medicine', 'tick_flea', 'worming', 'vaccine', 'vet', 'soil', 'other')),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  set_id uuid,
  is_guess boolean not null default false,
  repeat_type text not null check (repeat_type in ('daily', 'weekdays', 'interval', 'once')),
  weekdays smallint[],
  every_count smallint,
  every_unit text,
  once_on date,
  at_time time(0),
  part_of_day text check (part_of_day in ('morning', 'midday', 'evening', 'bedtime')),
  linked_plan_id uuid,
  offset_minutes smallint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (home_id, id),
  unique (id, for_house),
  foreign key (home_id, linked_plan_id) references care_plan (home_id, id),
  constraint weekdays_fit check (
    case when repeat_type = 'weekdays'
      then weekdays is not null and cardinality(weekdays) between 1 and 7
        and weekdays <@ array[1, 2, 3, 4, 5, 6, 7]::smallint[]
      else weekdays is null end),
  constraint interval_fits check (
    case when repeat_type = 'interval'
      then every_count is not null and every_unit is not null
        and every_count between 1 and 365 and every_unit in ('day', 'week', 'month', 'year')
      else every_count is null and every_unit is null end),
  constraint once_fits check (repeat_type = 'once' or once_on is null),
  constraint one_kind_of_time check (num_nonnulls(at_time, part_of_day, linked_plan_id) <= 1),
  constraint link_fits check (
    (linked_plan_id is null) = (offset_minutes is null)
    and linked_plan_id is distinct from id
    and offset_minutes between -720 and 720 and offset_minutes <> 0)
);
create index care_plan_home on care_plan (home_id) where deleted_at is null;
create index care_plan_linked on care_plan (linked_plan_id) where deleted_at is null;

create table care_plan_pet (
  home_id uuid not null,
  care_plan_id uuid not null,
  pet_id uuid not null,
  next_on date,
  next_set_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (care_plan_id, pet_id),
  foreign key (home_id, care_plan_id) references care_plan (home_id, id) on delete cascade,
  foreign key (home_id, pet_id) references pet (home_id, id) on delete cascade,
  check ((next_on is null) = (next_set_on is null))
);
create index care_plan_pet_pet on care_plan_pet (pet_id);

create table care_day_time (
  care_plan_id uuid not null,
  pet_id uuid not null,
  care_day date not null,
  at_time time(0) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (care_plan_id, pet_id, care_day),
  foreign key (care_plan_id, pet_id) references care_plan_pet on delete cascade
);

create table care_log (
  id uuid primary key,
  home_id uuid not null references home on delete cascade,
  care_plan_id uuid not null,
  pet_id uuid,
  for_house boolean generated always as (pet_id is null) stored,
  care_day date not null,
  status text not null check (status in ('done', 'skipped')),
  source text not null check (source in ('tap', 'setup')),
  done_at timestamptz,
  plan_name text not null,
  plan_time time(0),
  person_id uuid references person on delete set null,
  tap_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  foreign key (home_id, care_plan_id) references care_plan (home_id, id),
  foreign key (care_plan_id, for_house) references care_plan (id, for_house),
  foreign key (care_plan_id, pet_id) references care_plan_pet,
  constraint source_fits check (
    case when source = 'tap' then done_at is not null and tap_id is not null
      else done_at is null and tap_id is null and status = 'done' end)
);
create unique index one_log_a_day on care_log (care_plan_id, pet_id, care_day)
  nulls not distinct where deleted_at is null;
create index care_log_history on care_log (home_id, care_day desc) where deleted_at is null;
create index care_log_tap on care_log (tap_id) where deleted_at is null;

create table idempotency_key (
  person_id uuid not null references person on delete cascade,
  key uuid not null,
  request_hash text not null,
  response_status smallint,
  response_body jsonb,
  created_at timestamptz not null default now(),
  primary key (person_id, key)
);
create index idempotency_key_age on idempotency_key (created_at);

create trigger touch before update on person for each row execute function touch_updated_at();
create trigger touch before update on home for each row execute function touch_updated_at();
create trigger touch before update on pet for each row execute function touch_updated_at();
create trigger touch before update on care_plan for each row execute function touch_updated_at();
create trigger touch before update on care_plan_pet for each row execute function touch_updated_at();
create trigger touch before update on care_day_time for each row execute function touch_updated_at();
create trigger touch before update on care_log for each row execute function touch_updated_at();
