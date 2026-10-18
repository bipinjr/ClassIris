-- Advisor auth_rls_initplan: wrap auth.jwt() itself in a subselect so it is evaluated once per query.
do $$
declare t text;
begin
  foreach t in array array['classes','students','student_photos','sessions','session_photos','detections','attendance']
  loop
    execute format('alter policy admin_all on public.%I using (((select auth.jwt()) -> ''app_metadata'' ->> ''role'') = ''admin'') with check (((select auth.jwt()) -> ''app_metadata'' ->> ''role'') = ''admin'')', t);
  end loop;
end $$;

alter policy admin_photos_all on storage.objects
using (
  bucket_id in ('enrolment-photos','session-photos')
  and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
)
with check (
  bucket_id in ('enrolment-photos','session-photos')
  and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
);
