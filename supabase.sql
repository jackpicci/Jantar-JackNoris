-- ════════════════════════════════════════════════════════════════
-- Setup do banco para o Jantar JackNoris
-- Cole este arquivo inteiro no SQL Editor do Supabase e clique RUN
-- ════════════════════════════════════════════════════════════════

-- Tabela de pedidos
create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  mesa text not null,
  itens jsonb not null,
  total numeric not null default 0,
  status text not null default 'pendente', -- pendente | preparando | entregue
  created_at timestamptz not null default now()
);

-- Segurança em nível de linha (RLS)
-- Para um jantar em casa de uma noite, liberamos leitura/escrita
-- para a anon key. Não use esse esquema para um app público de verdade.
alter table public.pedidos enable row level security;

drop policy if exists "anon pode inserir pedidos" on public.pedidos;
create policy "anon pode inserir pedidos"
  on public.pedidos for insert to anon with check (true);

drop policy if exists "anon pode ler pedidos" on public.pedidos;
create policy "anon pode ler pedidos"
  on public.pedidos for select to anon using (true);

drop policy if exists "anon pode atualizar status" on public.pedidos;
create policy "anon pode atualizar status"
  on public.pedidos for update to anon using (true) with check (true);

drop policy if exists "p_delete" on public.pedidos;
create policy "p_delete"
  on public.pedidos for delete to anon using (true);

-- Habilita realtime na tabela (necessário para o /painel atualizar sozinho)
alter publication supabase_realtime add table public.pedidos;
