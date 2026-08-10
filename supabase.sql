-- ════════════════════════════════════════════════════════════════
-- Setup do banco para o Pagamentos da Família
-- Cole este arquivo inteiro no SQL Editor do Supabase e clique RUN
-- ════════════════════════════════════════════════════════════════

-- ── Famílias / categorias ──────────────────────────────────────
-- Os nomes podem ser editados depois direto no Table Editor.
create table if not exists public.categorias (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  cor text not null default '#64748b',
  ordem int not null default 0,
  ativa boolean not null default true
);

-- ── Pagamentos lançados ────────────────────────────────────────
create table if not exists public.pagamentos (
  id uuid primary key default gen_random_uuid(),
  data date not null,
  valor numeric(14, 2) not null check (valor > 0),
  categoria_id uuid not null references public.categorias (id),
  descricao text not null default '',
  banco text not null default '',
  criado_por uuid references auth.users (id) default auth.uid(),
  created_at timestamptz not null default now()
);

create index if not exists pagamentos_data_idx on public.pagamentos (data);
create index if not exists pagamentos_categoria_idx on public.pagamentos (categoria_id);

-- ── Pagamentos recorrentes (atalhos de 1 toque) ────────────────
create table if not exists public.recorrentes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  valor numeric(14, 2) check (valor is null or valor > 0),
  categoria_id uuid not null references public.categorias (id),
  banco text not null default '',
  ordem int not null default 0,
  ativa boolean not null default true
);

-- ── Segurança (RLS) ────────────────────────────────────────────
-- Somente usuários LOGADOS (criados por você no painel do Supabase)
-- podem ler ou escrever. A anon key sozinha não acessa nada.
alter table public.categorias enable row level security;
alter table public.pagamentos enable row level security;
alter table public.recorrentes enable row level security;

drop policy if exists "logados acesso total" on public.categorias;
create policy "logados acesso total"
  on public.categorias for all to authenticated using (true) with check (true);

drop policy if exists "logados acesso total" on public.pagamentos;
create policy "logados acesso total"
  on public.pagamentos for all to authenticated using (true) with check (true);

drop policy if exists "logados acesso total" on public.recorrentes;
create policy "logados acesso total"
  on public.recorrentes for all to authenticated using (true) with check (true);

-- ── Famílias iniciais ──────────────────────────────────────────
-- Renomeie à vontade depois (Table Editor → categorias → editar "nome").
insert into public.categorias (nome, cor, ordem) values
  ('Família Pai',   '#2563eb', 1),
  ('Família Tio',   '#d97706', 2),
  ('Vô',            '#7c3aed', 3),
  ('Comum (todos)', '#64748b', 4),
  ('Tdedaka',       '#059669', 5)
on conflict (nome) do nothing;
