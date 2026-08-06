# 🍣 Jantar JackNoris — Cardápio digital via QR code

Sistema de cardápio digital para o jantar de hand rolls em casa, no estilo
dos cardápios QR de restaurante japonês:

- **`/?mesa=Nome`** — cardápio do convidado (mobile-first): escolhe itens, adiciona observações e envia o pedido
- **`/painel`** — painel da cozinha: pedidos chegam **em tempo real**, com botões *preparando* / *entregue* e a conta acumulada por mesa
- **`/qr`** — gera um QR code por mesa, pronto pra imprimir

Stack: React + Vite (site estático na **Vercel**) + **Supabase** (banco + realtime).

---

## 🚀 Setup completo (uns 15 minutos)

### Passo 1 — Supabase (banco de dados)

1. Acesse [supabase.com](https://supabase.com) → **Start your project** → login com GitHub
2. **New project** → dê um nome (ex: `jantar-jacknoris`), escolha uma senha qualquer para o banco e região `South America (São Paulo)`
3. Quando o projeto carregar, vá em **SQL Editor** (menu lateral) → **New query**
4. Copie **todo** o conteúdo do arquivo [`supabase.sql`](./supabase.sql) deste repo, cole e clique **Run** ✅
5. Pegue as chaves: **Project Settings** (engrenagem) → **API**:
   - **Project URL** → é o seu `VITE_SUPABASE_URL`
   - **anon public** key → é o seu `VITE_SUPABASE_ANON_KEY`

### Passo 2 — Deploy na Vercel

1. Acesse [vercel.com](https://vercel.com) → login com GitHub
2. **Add New → Project** → importe este repositório (`Jantar-JackNoris`)
3. A Vercel detecta Vite sozinha. Antes de clicar em Deploy, abra **Environment Variables** e adicione:
   - `VITE_SUPABASE_URL` = a Project URL do passo 1
   - `VITE_SUPABASE_ANON_KEY` = a anon key do passo 1
4. **Deploy** 🚀 → em ~1 min você recebe uma URL tipo `https://jantar-jacknoris.vercel.app`

### Passo 3 — QR codes

1. Abra `https://SEU-SITE.vercel.app/qr`
2. Ele gera um QR por mesa (edite os nomes em [`src/config.js`](./src/config.js))
3. Clique **Imprimir** (ou tire print de cada cartão) e coloque um em cada lugar da mesa

### Passo 4 — Na hora do jantar

- Deixe **`/painel`** aberto no seu celular
- Cada convidado escaneia o QR do seu lugar → pede → o pedido aparece no seu painel na hora (com um bip 🔔)
- Vá marcando **preparando** → **entregue**
- No topo do painel fica a **conta acumulada por mesa** pra cobrar no final 😄

---

## ✏️ Personalizando

### Itens do cardápio
Tudo em [`src/menu.json`](./src/menu.json) — nome do "restaurante", categorias, itens, descrições e preços. Formato:

```json
{
  "id": "hr-salmao",
  "nome": "Hand Roll de Salmão",
  "descricao": "Salmão fresco, arroz temperado, nori crocante",
  "preco": 18.0,
  "foto": ""
}
```

- `foto` é opcional — pode ser uma URL de imagem qualquer, ou coloque o arquivo em `public/fotos/` e use `"/fotos/salmao.jpg"`
- Depois de editar, faça commit + push que a Vercel redeploya sozinha

### Mesas
Edite a lista `MESAS` em [`src/config.js`](./src/config.js) — pode usar nomes de pessoas em vez de "Mesa 1" (ex: `'Lucas'`, `'Ana & Pedro'`), aí você já sabe pra quem levar cada pedido.

---

## 💻 Rodando localmente (opcional)

```bash
npm install
cp .env.example .env   # preencha com as keys do Supabase
npm run dev
```

- Cardápio: http://localhost:5173/?mesa=Teste
- Painel: http://localhost:5173/painel
- QRs: http://localhost:5173/qr

---

## ⚠️ Notas

- As policies do Supabase estão **abertas para a anon key** (qualquer pessoa com o link consegue ler/criar pedidos). Para um jantar de uma noite em casa é perfeito; não use esse esquema num app público de verdade.
- Para "zerar" os pedidos antes do jantar (depois de testar), rode no SQL Editor: `delete from pedidos;`
