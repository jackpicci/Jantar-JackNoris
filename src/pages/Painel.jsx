import { useEffect, useMemo, useState } from 'react'
import { supabase, supabaseConfigured } from '../lib/supabase.js'

const fmt = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const STATUS = {
  pendente: { label: '🕐 Pendente', next: 'preparando', nextLabel: '👨‍🍳 Preparando' },
  preparando: { label: '👨‍🍳 Preparando', next: 'entregue', nextLabel: '✅ Entregue' },
  entregue: { label: '✅ Entregue', next: null },
}

export default function Painel() {
  const [pedidos, setPedidos] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (!supabaseConfigured) {
      setLoading(false)
      setErro('Supabase não configurado. Preencha o .env (veja o README) e faça o deploy de novo.')
      return
    }

    const carregar = async () => {
      const { data, error } = await supabase
        .from('pedidos')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) setErro(error.message)
      else setPedidos(data)
      setLoading(false)
    }
    carregar()

    const channel = supabase
      .channel('pedidos-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'pedidos' },
        (payload) => {
          setPedidos((p) => [payload.new, ...p])
          // aviso sonoro simples quando chega pedido novo
          try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)()
            const osc = ctx.createOscillator()
            osc.frequency.value = 880
            osc.connect(ctx.destination)
            osc.start()
            osc.stop(ctx.currentTime + 0.2)
          } catch {}
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'pedidos' },
        (payload) => {
          setPedidos((p) => p.map((x) => (x.id === payload.new.id ? payload.new : x)))
        }
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  const limparPedidos = async () => {
    const ok = window.confirm(
      'Apagar TODOS os pedidos? Isso zera o painel e as contas das mesas. Use antes do jantar começar!'
    )
    if (!ok) return
    const { error } = await supabase.from('pedidos').delete().not('id', 'is', null)
    if (error) {
      setErro('Erro ao limpar: ' + error.message + ' (rodou o SQL da policy de delete?)')
      return
    }
    setPedidos([])
  }

  const mudarStatus = async (pedido, status) => {
    setPedidos((p) => p.map((x) => (x.id === pedido.id ? { ...x, status } : x)))
    const { error } = await supabase.from('pedidos').update({ status }).eq('id', pedido.id)
    if (error) setErro('Erro ao atualizar: ' + error.message)
  }

  const totaisPorMesa = useMemo(() => {
    const tot = {}
    for (const p of pedidos) {
      tot[p.mesa] = (tot[p.mesa] || 0) + Number(p.total || 0)
    }
    return Object.entries(tot).sort((a, b) => a[0].localeCompare(b[0]))
  }, [pedidos])

  const ativos = pedidos.filter((p) => p.status !== 'entregue')
  const entregues = pedidos.filter((p) => p.status === 'entregue')

  return (
    <div className="painel-page">
      <header className="painel-header">
        <h1>👨‍🍳 Painel da Cozinha</h1>
        <span className="painel-count">
          {ativos.length} pedido{ativos.length !== 1 ? 's' : ''} na fila
        </span>
        {pedidos.length > 0 && (
          <button className="limpar-btn" onClick={limparPedidos}>
            🧹 Limpar tudo
          </button>
        )}
      </header>

      {erro && <p className="error-msg">{erro}</p>}
      {loading && <p className="painel-empty">Carregando...</p>}

      {!loading && totaisPorMesa.length > 0 && (
        <section className="totais">
          <h2>💰 Conta por mesa</h2>
          <div className="totais-grid">
            {totaisPorMesa.map(([mesa, total]) => (
              <div key={mesa} className="total-card">
                <span>{mesa}</span>
                <strong>{fmt(total)}</strong>
              </div>
            ))}
          </div>
        </section>
      )}

      {!loading && pedidos.length === 0 && !erro && (
        <p className="painel-empty">Nenhum pedido ainda. Aguardando a galera... 🍣</p>
      )}

      {[...ativos, ...entregues].map((p) => (
        <div key={p.id} className={`pedido-card status-${p.status}`}>
          <div className="pedido-head">
            <strong className="pedido-mesa">{p.mesa}</strong>
            <span className="pedido-hora">
              {new Date(p.created_at).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
            <span className="pedido-status">{STATUS[p.status]?.label || p.status}</span>
          </div>
          <ul className="pedido-itens">
            {(p.itens || []).map((it, i) => (
              <li key={i}>
                <span className="pedido-qtd">{it.qtd}×</span> {it.nome}
                {it.opcoes?.length > 0 && (
                  <span className="pedido-opcoes"> · {it.opcoes.join(' · ')}</span>
                )}
                {it.obs && <em className="pedido-obs"> — “{it.obs}”</em>}
              </li>
            ))}
          </ul>
          <div className="pedido-foot">
            <span className="pedido-total">{fmt(p.total)}</span>
            {STATUS[p.status]?.next && (
              <button
                className="status-btn"
                onClick={() => mudarStatus(p, STATUS[p.status].next)}
              >
                Marcar {STATUS[p.status].nextLabel}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
