create function public.touch_record() returns trigger language plpgsql as $$ begin new.updated_at=now();return new;end; $$;
do $migration$
declare t text;
begin
foreach t in array string_to_array('profiles,user_preferences,learning_progress,personal_notes,note_versions,bookmarks,dsa_attempts,coding_attempts,interview_attempts,revision_items,study_sessions,daily_plans,project_progress,job_applications,reminders,user_assessments,validation_attempts',',') loop
 execute format('create table public.%I (id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,item text not null,payload jsonb not null,version integer not null default 1,created_at timestamptz default now(),updated_at timestamptz default now(),unique(user_id,item))',t);
 execute format('alter table public.%I enable row level security',t);
 execute format('create policy owner_only on public.%I for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id)',t);
 execute format('grant select,insert,update,delete on public.%I to authenticated',t);
 execute format('create trigger touch before update on public.%I for each row execute function public.touch_record()',t);
end loop;
end $migration$;
create function public.delete_self() returns void language sql security definer set search_path='' as $$ delete from auth.users where id=auth.uid() $$;
revoke all on function public.delete_self() from public,anon;
grant execute on function public.delete_self() to authenticated;