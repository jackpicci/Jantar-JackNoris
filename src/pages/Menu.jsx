import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import menuData from '../menu.json'
import { supabase, supabaseConfigured } from '../lib/supabase.js'

const fmt = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const STATUS_LABEL = {
  pendente: '🕐 Na fila',
  preparando: '👨‍🍳 Preparando',
  entregue: '✅ Entregue',
}

export default function Menu() {
  const [params] = useSearchParams()
  const mesa = params.get('mesa') || 'Sem mesa'

  // carrinho: { [itemId]: { item, qtd, obs } }
  const [cart, setCart] = useState({})
  const [cartOpen, setCartOpen] = useState(false)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [activeCat, setActiveCat] = useState(menuData.categorias[0]?.id)
  const catRefs = useRef({})
  const [contaOpen, setContaOpen] = useState(false)
  const [conta, setConta] = useState([])
  const [contaLoading, setContaLoading] = useState(false)

  const abrirConta = async () => {
    setContaOpen(true)
    if (!supabaseConfigured) return
    setContaLoading(true)
    const { data } = await supabase
      .from('pedidos')
      .select('*')
      .eq('mesa', mesa)
      .order('created_at', { ascending: true })
    setConta(data || [])
    setContaLoading(false)
  }

  const contaTotal = conta.reduce((s, p) => s + Number(p.total || 0), 0)

  const totalItens = useMemo(
    () => Object.values(cart).reduce((s, e) => s + e.qtd, 0),
    [cart]
  )
  const totalValor = useMemo(
    () => Object.values(cart).reduce((s, e) => s + e.qtd * e.item.preco, 0),
    [cart]
  )

  const add = (item) =>
    setCart((c) => {
      const cur = c[item.id]
      if (item.max && (cur?.qtd || 0) >= item.max) {
        window.alert(`Opa! ${item.nome} é limitado a ${item.max} por pessoa 😄`)
        return c
      }
      return {
        ...c,
        [item.id]: {
          item,
          qtd: (cur?.qtd || 0) + 1,
          obs: cur?.obs || '',
          opcoes: cur?.opcoes || [],
        },
      }
    })

  const toggleOpcao = (id, op) =>
    setCart((c) => {
      const cur = c[id]
      const opcoes = cur.opcoes.includes(op)
        ? cur.opcoes.filter((o) => o !== op)
        : [...cur.opcoes, op]
      return { ...c, [id]: { ...cur, opcoes } }
    })

  const remove = (item) =>
    setCart((c) => {
      const cur = c[item.id]
      if (!cur) return c
      if (cur.qtd <= 1) {
        const { [item.id]: _, ...rest } = c
        return rest
      }
      return { ...c, [item.id]: { ...cur, qtd: cur.qtd - 1 } }
    })

  const setObs = (id, obs) =>
    setCart((c) => ({ ...c, [id]: { ...c[id], obs } }))

  const scrollToCat = (id) => {
    setActiveCat(id)
    catRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const enviarPedido = async () => {
    if (!supabaseConfigured) {
      setError('Supabase ainda não configurado — veja o README.')
      return
    }
    setSending(true)
    setError('')
    const itens = Object.values(cart).map((e) => ({
      id: e.item.id,
      nome: e.item.nome,
      preco: e.item.preco,
      qtd: e.qtd,
      obs: e.obs || null,
      opcoes: e.opcoes?.length ? e.opcoes : null,
    }))
    const { error: err } = await supabase.from('pedidos').insert({
      mesa,
      itens,
      total: totalValor,
      status: 'pendente',
    })
    setSending(false)
    if (err) {
      setError('Erro ao enviar pedido: ' + err.message)
      return
    }
    setCart({})
    setCartOpen(false)
    setSent(true)
    setTimeout(() => setSent(false), 4000)
  }

  return (
    <div className="menu-page">
      <header className="menu-header">
        <div className="menu-logo">{menuData.restaurante.emoji}</div>
        <h1>{menuData.restaurante.nome}</h1>
        <p className="menu-sub">{menuData.restaurante.subtitulo}</p>
        <span className="mesa-badge">Mesa: {mesa}</span>
        <div>
          <button className="conta-btn" onClick={abrirConta}>
            🧾 Minha conta
          </button>
        </div>
      </header>

      <nav className="cat-nav">
        {menuData.categorias.map((cat) => (
          <button
            key={cat.id}
            className={activeCat === cat.id ? 'cat-pill active' : 'cat-pill'}
            onClick={() => scrollToCat(cat.id)}
          >
            {cat.emoji} {cat.nome}
          </button>
        ))}
      </nav>

      <main className="menu-list">
        {menuData.categorias.map((cat) => (
          <section key={cat.id} ref={(el) => (catRefs.current[cat.id] = el)}>
            <h2 className="cat-title">
              {cat.emoji} {cat.nome}
            </h2>
            {cat.itens.map((item) => {
              const qtd = cart[item.id]?.qtd || 0
              return (
                <div key={item.id} className="item-card">
                  {item.foto && (
                    <img className="item-foto" src={item.foto} alt={item.nome} />
                  )}
                  <div className="item-info">
                    <h3>{item.nome}</h3>
                    <p>{item.descricao}</p>
                    <div className="item-row">
                      <span className="item-preco">
                        {item.preco > 0 ? fmt(item.preco) : 'Grátis'}
                      </span>
                      <div className="qtd-controls">
                        {qtd > 0 && (
                          <>
                            <button className="qtd-btn" onClick={() => remove(item)}>−</button>
                            <span className="qtd-num">{qtd}</span>
                          </>
                        )}
                        <button className="qtd-btn add" onClick={() => add(item)}>+</button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </section>
        ))}
        <div style={{ height: 100 }} />
      </main>

      {sent && <div className="toast">✅ Pedido enviado! Já já chega aí 🍣</div>}

      {totalItens > 0 && !cartOpen && (
        <button className="cart-bar" onClick={() => setCartOpen(true)}>
          <span className="cart-count">{totalItens}</span>
          <span>Ver carrinho</span>
          <span>{fmt(totalValor)}</span>
        </button>
      )}

      {contaOpen && (
        <div className="cart-overlay" onClick={() => setContaOpen(false)}>
          <div className="cart-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="cart-head">
              <h2>🧾 Conta — {mesa}</h2>
              <button className="cart-close" onClick={() => setContaOpen(false)}>✕</button>
            </div>
            <div className="cart-items">
              {contaLoading && <p className="conta-vazia">Carregando...</p>}
              {!contaLoading && conta.length === 0 && (
                <p className="conta-vazia">Você ainda não pediu nada 🍣</p>
              )}
              {!contaLoading &&
                conta.map((p, i) => (
                  <div key={p.id} className="cart-item">
                    <div className="cart-item-row">
                      <span className="cart-item-nome">
                        Pedido {i + 1} ·{' '}
                        {new Date(p.created_at).toLocaleTimeString('pt-BR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <span className="conta-status">
                        {STATUS_LABEL[p.status] || p.status}
                      </span>
                    </div>
                    <ul className="conta-itens">
                      {(p.itens || []).map((it, j) => (
                        <li key={j}>
                          <span>
                            {it.qtd}× {it.nome}
                            {it.opcoes?.length > 0 && (
                              <em className="conta-opcoes"> ({it.opcoes.join(', ')})</em>
                            )}
                          </span>
                          <span className="conta-sub">{fmt(it.qtd * it.preco)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
            {!contaLoading && conta.length > 0 && (
              <div className="conta-total">
                <span>Total a pagar</span>
                <strong>{fmt(contaTotal)}</strong>
              </div>
            )}
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="cart-overlay" onClick={() => setCartOpen(false)}>
          <div className="cart-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="cart-head">
              <h2>Seu pedido — {mesa}</h2>
              <button className="cart-close" onClick={() => setCartOpen(false)}>✕</button>
            </div>
            <div className="cart-items">
              {Object.values(cart).map((e) => (
                <div key={e.item.id} className="cart-item">
                  <div className="cart-item-row">
                    <span className="cart-item-nome">{e.item.nome}</span>
                    <div className="qtd-controls">
                      <button className="qtd-btn" onClick={() => remove(e.item)}>−</button>
                      <span className="qtd-num">{e.qtd}</span>
                      <button className="qtd-btn add" onClick={() => add(e.item)}>+</button>
                    </div>
                  </div>
                  <div className="cart-item-sub">{fmt(e.qtd * e.item.preco)}</div>
                  {e.item.opcoes?.length > 0 && (
                    <div className="opcoes-row">
                      {e.item.opcoes.map((op) => (
                        <label key={op} className="opcao-check">
                          <input
                            type="checkbox"
                            checked={e.opcoes.includes(op)}
                            onChange={() => toggleOpcao(e.item.id, op)}
                          />
                          {op}
                        </label>
                      ))}
                    </div>
                  )}
                  <input
                    className="obs-input"
                    placeholder="Observações (ex: pouco arroz, sem cebolinha)"
                    value={e.obs}
                    onChange={(ev) => setObs(e.item.id, ev.target.value)}
                  />
                </div>
              ))}
            </div>
            {error && <p className="error-msg">{error}</p>}
            <button className="send-btn" disabled={sending} onClick={enviarPedido}>
              {sending ? 'Enviando...' : `Enviar pedido · ${fmt(totalValor)}`}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
