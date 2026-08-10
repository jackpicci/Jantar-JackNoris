# 💸 Pagamentos da Família — controle diário por família

App privado para a secretária lançar os pagamentos do dia em segundos e, no fim
do mês, sair o consolidado de quanto cada família/categoria gastou — pronto para
o acerto contábil.

- **`/`** — lançamento rápido: digita o valor, toca na família, salva. Atalhos de
  1 toque para os pagamentos recorrentes.
- **`/recorrentes`** — cadastro dos pagamentos que se repetem todo mês.
- **`/relatorio`** — total do mês por família, filtro, lista completa e exportação
  para Excel (CSV).
- 🔒 **Login obrigatório** — sem cadastro aberto: só os usuários que você criar no
  painel do Supabase conseguem entrar. A URL pode até vazar que ninguém vê nada.

Stack: React + Vite (site estático na **Vercel**) + **Supabase** (banco + login).

---

## 🚀 Setup completo (uns 15 minutos)

### Passo 1 — Supabase (banco de dados + login)

1. Acesse [supabase.com](https://supabase.com) → **New project** (pode ser na mesma
   conta do jantar) → nome `pagamentos-familia`, senha qualquer para o banco,
   região `South America (São Paulo)`
2. Quando carregar, vá em **SQL Editor** → **New query** → copie **todo** o
   conteúdo do arquivo [`supabase.sql`](./supabase.sql), cole e clique **Run** ✅
3. **Desligue o cadastro aberto**: menu **Authentication** → **Sign In / Providers**
   → em **Email**, desative *"Allow new users to sign up"* → Save
4. **Crie os usuários**: **Authentication** → **Users** → **Add user** →
   *Create new user* → e-mail e senha (marque *Auto Confirm User*). Crie um para
   você e um para a secretária.
5. Pegue as chaves: **Project Settings** (engrenagem) → **API**:
   - **Project URL** → é o seu `VITE_SUPABASE_URL`
   - **anon public** key → é o seu `VITE_SUPABASE_ANON_KEY`

### Passo 2 — Deploy na Vercel

1. Acesse [vercel.com](https://vercel.com) → **Add New → Project** → importe este
   repositório (`pagamentos-familia`)
2. A Vercel detecta Vite sozinha. Antes de clicar em Deploy, abra
   **Environment Variables** e adicione:
   - `VITE_SUPABASE_URL` = a Project URL do passo 1
   - `VITE_SUPABASE_ANON_KEY` = a anon key do passo 1
3. **Deploy** 🚀 → em ~1 min você recebe uma URL tipo
   `https://pagamentos-familia.vercel.app`

### Passo 3 — Celular da secretária

1. Abra a URL no celular dela e faça o login (fica salvo, não pede toda hora)
2. **Adicionar à tela de início** (Compartilhar → *Adicionar à Tela de Início* no
   iPhone, ou menu ⋮ → *Adicionar à tela inicial* no Android) — vira um "app"

---

## 📅 Uso no dia a dia

**Secretária, ao fazer os pagamentos do dia:**

1. Abre o app → digita o valor → toca na família → (opcional) descrição e banco
   → **Salvar pagamento**. Uns 5 segundos por lançamento.
2. Pagamentos de todo mês: um toque no atalho de **Recorrentes** já preenche tudo.
3. Errou? A lista do dia fica logo abaixo, com editar ✏️ e excluir 🗑️.

**Você, no fim do mês:**

1. Aba **Relatório** → escolhe o mês → vê o total por família
2. **Exportar em Excel (CSV)** para mandar para a contabilidade / fazer o acerto

---

## ✏️ Personalizando

- **Nomes, cores e ordem das famílias**: no Supabase → **Table Editor** →
  tabela `categorias`. Pode renomear (ex: colocar os nomes reais), mudar a cor
  (formato `#rrggbb`), criar novas ou desativar (`ativa = false`) sem perder o
  histórico.
- **Bancos dos botões**: edite [`src/config.js`](./src/config.js).
- **Usuários**: Supabase → Authentication → Users (adicionar/remover/trocar senha).

## 🔒 Segurança

- Repositório privado; nenhuma senha ou chave fica no código.
- Todo acesso ao banco exige login (Row Level Security): a `anon key` pública que
  vai no site **não** consegue ler nem escrever nada sozinha.
- Para revogar o acesso de alguém, basta apagar o usuário no painel do Supabase.

## 🖥️ Rodando localmente (opcional)

```bash
npm install
cp .env.example .env   # preencha com as suas chaves do Supabase
npm run dev
```
