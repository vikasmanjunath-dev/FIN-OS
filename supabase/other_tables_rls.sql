-- Row level security for tables the apps read or write that the other files here do not create.
-- Safe to run more than once, and safe if a table does not exist (it is skipped with a notice).
-- Each person can then reach only rows whose user_id is their own. A table without a user_id column is locked to the server.
-- It does not remove other policies: check the list printed at the end for any that allow more than that.

do $$
declare t text;
begin
  foreach t in array array['user_context', 'financial_profiles', 'user_behavior', 'agent_memories'] loop
    if to_regclass('public.' || t) is null then
      raise notice '% does not exist, skipped', t;
      continue;
    end if;
    execute format('alter table public.%I enable row level security', t);
    if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = t and column_name = 'user_id') then
      execute format('drop policy if exists %I on public.%I', t || '_own', t);
      execute format('create policy %I on public.%I for all using (auth.uid()::text = user_id::text) with check (auth.uid()::text = user_id::text)', t || '_own', t);
    end if;
  end loop;
end $$;

select tablename, policyname, cmd, roles, qual from pg_policies
where schemaname = 'public' and tablename in ('user_context', 'financial_profiles', 'user_behavior', 'agent_memories')
order by 1, 2;
