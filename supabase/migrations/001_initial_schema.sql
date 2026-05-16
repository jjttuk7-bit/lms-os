-- ================================================================
-- LMS OS — Initial Schema
-- 실행: Supabase 대시보드 > SQL Editor에서 전체 복붙 후 실행
-- ================================================================

-- harnesses
create table if not exists harnesses (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid references auth.users,
  name            text not null,
  version         text not null default '1.0.0',
  category        text not null default 'general',
  description     text not null default '',
  claude_md       text not null default '',
  settings_json   jsonb not null default '{}',
  hooks_json      jsonb default '{}',
  is_built_in     boolean default false,
  created_at      timestamptz default now()
);

-- skills
create table if not exists skills (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid references auth.users,
  name            text not null,
  command         text not null,
  description     text not null default '',
  content         text not null default '',
  is_built_in     boolean default false,
  created_at      timestamptz default now()
);

-- mcp_configs
create table if not exists mcp_configs (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid references auth.users not null,
  name            text not null,
  command         text,
  args            text[],
  url             text,
  env_json        jsonb default '{}',
  is_enabled      boolean default false,
  created_at      timestamptz default now()
);

-- workspaces
create table if not exists workspaces (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid references auth.users not null,
  name            text not null,
  preset_id       text not null,
  harness_id      uuid references harnesses(id),
  skill_ids       uuid[] default '{}',
  mcp_server_ids  uuid[] default '{}',
  ui_mode         text not null default 'terminal',
  status          text not null default 'idle',
  start_prompt    text,
  sandbox_id      text,
  snapshot_url    text,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- ── RLS 활성화 ──────────────────────────────────────────────────

alter table harnesses     enable row level security;
alter table skills        enable row level security;
alter table mcp_configs   enable row level security;
alter table workspaces    enable row level security;

-- ── RLS 정책 ────────────────────────────────────────────────────

-- harnesses: 본인 + 내장 읽기 가능, 본인 CUD
create policy "harnesses_select" on harnesses
  for select using (auth.uid() = user_id or is_built_in = true);
create policy "harnesses_insert" on harnesses
  for insert with check (auth.uid() = user_id);
create policy "harnesses_update" on harnesses
  for update using (auth.uid() = user_id);
create policy "harnesses_delete" on harnesses
  for delete using (auth.uid() = user_id);

-- skills: 본인 + 내장 읽기 가능, 본인 CUD
create policy "skills_select" on skills
  for select using (auth.uid() = user_id or is_built_in = true);
create policy "skills_insert" on skills
  for insert with check (auth.uid() = user_id);
create policy "skills_update" on skills
  for update using (auth.uid() = user_id);
create policy "skills_delete" on skills
  for delete using (auth.uid() = user_id);

-- mcp_configs: 본인만
create policy "mcp_select" on mcp_configs
  for select using (auth.uid() = user_id);
create policy "mcp_insert" on mcp_configs
  for insert with check (auth.uid() = user_id);
create policy "mcp_update" on mcp_configs
  for update using (auth.uid() = user_id);
create policy "mcp_delete" on mcp_configs
  for delete using (auth.uid() = user_id);

-- workspaces: 본인만
create policy "ws_select" on workspaces
  for select using (auth.uid() = user_id);
create policy "ws_insert" on workspaces
  for insert with check (auth.uid() = user_id);
create policy "ws_update" on workspaces
  for update using (auth.uid() = user_id);
create policy "ws_delete" on workspaces
  for delete using (auth.uid() = user_id);

-- ── updated_at 자동 갱신 ────────────────────────────────────────

create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger workspaces_updated_at
  before update on workspaces
  for each row execute function update_updated_at();
