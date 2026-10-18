-- SnapAttend initial schema. Spec: Docs/02-TECH-SPEC.md §3.
-- Access model (D3): single admin, magic-link auth. Admin = a user whose
-- app_metadata.role = 'admin' (server-set, not user-editable). anon gets nothing.
-- Disable public sign-ups in Auth settings as well; this policy is the backstop.

-- Classes -------------------------------------------------------------------
create table public.classes (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  created_at  timestamptz not null default now()
);

-- Students ------------------------------------------------------------------
create table public.students (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.classes(id) on delete cascade,
  roll_no     text not null,
  name        text not null,
  consent_at  timestamptz,
  created_at  timestamptz not null default now(),
  unique (class_id, roll_no)            -- also serves as the class_id FK index
);

-- One row per enrolment photo. Multiple descriptors per student: do not collapse.
create table public.student_photos (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references public.students(id) on delete cascade,
  storage_path  text not null,
  descriptor    jsonb check (descriptor is null or jsonb_array_length(descriptor) = 128),
  quality_note  text check (quality_note in ('ok','no_face','multiple_faces','too_small','load_failed')),
  created_at    timestamptz not null default now()
);
create index student_photos_student_id_idx on public.student_photos (student_id);

-- Attendance sessions -------------------------------------------------------
create table public.sessions (
  id            uuid primary key default gen_random_uuid(),
  class_id      uuid not null references public.classes(id) on delete cascade,
  subject       text,
  captured_at   timestamptz not null default now(),
  teacher_name  text,
  status        text not null default 'draft' check (status in ('draft','finalized')),
  finalized_at  timestamptz,
  created_at    timestamptz not null default now()
);
create index sessions_class_id_idx on public.sessions (class_id);

create table public.session_photos (
  id            uuid primary key default gen_random_uuid(),
  session_id    uuid not null references public.sessions(id) on delete cascade,
  position      text not null check (position in ('left','center','right')),
  storage_path  text not null,
  faces_found   int,
  created_at    timestamptz not null default now(),
  unique (session_id, position)         -- one photo per column; also the FK index
);

-- One row per detected face. Calibration and "why was it wrong" rely on these.
create table public.detections (
  id                  uuid primary key default gen_random_uuid(),
  session_id          uuid not null references public.sessions(id) on delete cascade,
  session_photo_id    uuid not null references public.session_photos(id) on delete cascade,
  bbox                jsonb not null,
  crop_path           text,
  best_student_id     uuid references public.students(id) on delete set null,
  best_distance       real,
  second_student_id   uuid references public.students(id) on delete set null,
  second_distance     real,
  state               text not null check (state in ('auto','review','unknown','resolved','discarded')),
  resolved_student_id uuid references public.students(id) on delete set null,
  created_at          timestamptz not null default now()
);
create index detections_session_id_idx          on public.detections (session_id);
create index detections_session_photo_id_idx    on public.detections (session_photo_id);
create index detections_best_student_id_idx     on public.detections (best_student_id);
create index detections_second_student_id_idx   on public.detections (second_student_id);
create index detections_resolved_student_id_idx on public.detections (resolved_student_id);

-- Final result --------------------------------------------------------------
create table public.attendance (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid not null references public.sessions(id) on delete cascade,
  student_id  uuid not null references public.students(id) on delete cascade,
  status      text not null check (status in ('present','absent')),
  source      text not null check (source in ('auto','review','manual')),
  distance    real,
  created_at  timestamptz not null default now(),
  unique (session_id, student_id)       -- finalize is an upsert on this; also the session_id index
);
create index attendance_student_id_idx on public.attendance (student_id);

-- RLS + grants --------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['classes','students','student_photos','sessions','session_photos','detections','attendance']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format($p$
      create policy admin_all on public.%I for all to authenticated
      using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
      with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
    $p$, t);
  end loop;
end $$;

-- Storage: two private buckets, admin-only -----------------------------------
insert into storage.buckets (id, name, public)
values ('enrolment-photos', 'enrolment-photos', false),
       ('session-photos',   'session-photos',   false)
on conflict (id) do nothing;

-- select + insert + update + delete: upsert needs all of the first three.
create policy admin_photos_all on storage.objects for all to authenticated
using (
  bucket_id in ('enrolment-photos','session-photos')
  and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
)
with check (
  bucket_id in ('enrolment-photos','session-photos')
  and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);
