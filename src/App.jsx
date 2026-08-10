import React, { useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { supabase, supabaseConfigured } from './lib/supabase.js'
import Login from './pages/Login.jsx'
import Lancamentos from './pages/Lancamentos.jsx'
import Recorrentes from './pages/Recorrentes.jsx'
import Relatorio from './pages/Relatorio.jsx'

export default function App() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    if (!supabaseConfigured) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_evento, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  if (!supabaseConfigured) {
    return (
      <div className="tela-aviso">
        <h1>⚙️ Falta configurar</h1>
        <p>
          Defina <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> nas variáveis
          de ambiente (na Vercel ou num arquivo <code>.env</code> local). Veja o passo a passo no
          README.
        </p>
      </div>
    )
  }

  if (session === undefined) return <div className="tela-aviso">Carregando…</div>
  if (!session) return <Login />

  return (
    <div className="app">
      <header className="topo">
        <span className="topo-titulo">💸 Pagamentos</span>
        <button className="sair-btn" onClick={() => supabase.auth.signOut()}>
          sair
        </button>
      </header>

      <main className="conteudo">
        <Routes>
          <Route path="/" element={<Lancamentos />} />
          <Route path="/recorrentes" element={<Recorrentes />} />
          <Route path="/relatorio" element={<Relatorio />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <nav className="abas">
        <NavLink to="/" end>
          ➕ Lançar
        </NavLink>
        <NavLink to="/recorrentes">🔁 Recorrentes</NavLink>
        <NavLink to="/relatorio">📊 Relatório</NavLink>
      </nav>
    </div>
  )
}
