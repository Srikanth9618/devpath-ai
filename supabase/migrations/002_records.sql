-- User-scoped, atomic record synchronization. Only the caller's own rows are visible.
create or replace function public.academy_sync(expected integer default null, changes jsonb default '{}'::jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $sync$
declare
  account uuid := auth.uid();
  rev integer;
  current_data jsonb;
  target text;
  entry record;
  group_data jsonb;
  legacy boolean;
begin
  if account is null then raise exception 'Authentication required'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(account::text, 0));
  select version, payload into rev,current_data from public.learning_progress
    where user_id=account and item='academy';
  legacy := current_data is not null and current_data <> '{}'::jsonb;
  rev := coalesce(rev,0);
  if expected is not null and rev <> expected then raise exception 'Sync version changed' using errcode='40001'; end if;
  if expected is not null or legacy then
    if legacy then changes:=current_data || changes; end if;
    if jsonb_typeof(changes)<>'object' then raise exception 'Invalid changes'; end if;
    for entry in select * from jsonb_each(changes) loop
      if entry.key !~ '^[a-zA-Z0-9_-]{1,90}$' or jsonb_typeof(entry.value) not in ('null','string') then raise exception 'Invalid record'; end if;
      target:=case
        when entry.key ~ '^(note|journal|tagsnote|editednote)' then 'personal_notes'
        when entry.key ~ '^(history|conflict)' then 'note_versions'
        when entry.key ~ '^star' then 'bookmarks'
        when entry.key ~ '^(dsa|try_DSA|attemptDSA)' then 'dsa_attempts'
        when entry.key ~ '^(machine|design|english|try_English|attemptEnglish)' then 'coding_attempts'
        when entry.key ~ '^(interviews|try_Interviews|attemptInterviews)' then 'interview_attempts'
        when entry.key ~ '^(due|level|next|step|recall|rated)' then 'revision_items'
        when entry.key ~ '^(running|paused|session)' then 'study_sessions'
        when entry.key ~ '^(planned|start|mode)' then 'daily_plans'
        when entry.key ~ '^project' then 'project_progress'
        when entry.key ~ '^job_' then 'job_applications'
        when entry.key ~ '^schedule' then 'reminders'
        when entry.key ~ '^(test|evidence|proof|assessments|try_Assessments|attemptAssessments)' then 'user_assessments'
        when entry.key ~ '^(lab|try_Lab|attemptLab)' then 'validation_attempts'
        when entry.key ~ '^(pay|priority)' then 'profiles'
        when entry.key ~ '^(theme|category|focus)' then 'user_preferences'
        else 'learning_progress' end;
      if entry.value='null'::jsonb then
        execute format('delete from public.%I where user_id=$1 and item=$2',target) using account,'field_'||entry.key;
      else
        execute format('insert into public.%I(user_id,item,payload,version) values ($1,$2,$3,$4)
          on conflict(user_id,item) do update set payload=excluded.payload,version=excluded.version',target)
          using account,'field_'||entry.key,entry.value,rev+1;
      end if;
    end loop;
    rev:=rev+1;
    insert into public.learning_progress(user_id,item,payload,version) values(account,'academy','{}',rev)
      on conflict(user_id,item) do update set version=excluded.version,payload='{}';
  end if;
  current_data:='{}';
  foreach target in array string_to_array('profiles,user_preferences,learning_progress,personal_notes,note_versions,bookmarks,dsa_attempts,coding_attempts,interview_attempts,revision_items,study_sessions,daily_plans,project_progress,job_applications,reminders,user_assessments,validation_attempts',',') loop
    execute format('select jsonb_object_agg(substr(item,7),payload) from public.%I where user_id=$1 and left(item,6)=''field_''',target)
      into group_data using account;
    current_data:=current_data||coalesce(group_data,'{}');
  end loop;
  return jsonb_build_object('version',rev,'payload',current_data);
end;
$sync$;
revoke all on function public.academy_sync(integer,jsonb) from public,anon;
grant execute on function public.academy_sync(integer,jsonb) to authenticated;