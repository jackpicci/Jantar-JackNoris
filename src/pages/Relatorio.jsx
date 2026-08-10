import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { fmtBRL, fmtData, hojeISO, mesAnterior, nomeMes, ultimoDiaDoMes } from '../lib/format.js'

export default function Relatorio() {
  const [mes, setMes] = useState(() => hojeISO().slice(0, 7))
  const [pagamentos, setPagamentos] = useState([])
  const [filtroCategoria, setFiltroCategoria] = useState(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    async function carregar() {
      setCarregando(true)
      const { data } = await supabase
        .from('pagamentos')
        .select('*, categorias(nome, cor)')
        .gte('data', `${mes}-01`)
        .lte('data', ultimoDiaDoMes(mes))
        .order('data', { ascending: false })
        .order('created_at', { ascending: false })
      setPagamentos(data || [])
      setFiltroCategoria(null)
      setCarregando(false)
    }
    carregar()
  }, [mes])

  const porCategoria = {}
  for (const p of pagamentos) {
    const chave = p.categoria_id
    if (!porCategoria[chave]) {
      porCategoria[chave] = {
        id: chave,
        nome: p.categorias?.nome || 'Sem categoria',
        cor: p.categorias?.cor || '#999',
        total: 0,
        qtd: 0,
      }
    }
    porCategoria[chave].total += Number(p.valor)
    porCategoria[chave].qtd += 1
  }
  const totais = Object.values(porCategoria).sort((a, b) => b.total - a.total)
  const totalGeral = totais.reduce((s, t) => s + t.total, 0)
  const maiorTotal = totais.length ? totais[0].total : 0
  const listaVisivel = filtroCategoria
    ? pagamentos.filter((p) => p.categoria_id === filtroCategoria)
    : pagamentos

  function exportarCSV() {
    const linhas = [['Data', 'Família/Categoria', 'Descrição', 'Banco', 'Valor (R$)']]
    for (const p of pagamentos) {
      linhas.push([
        fmtData(p.data),
        p.categorias?.nome || '',
        p.descricao || '',
        p.banco || '',
        Number(p.valor).toFixed(2).replace('.', ','),
      ])
    }
    const csv =
      '\ufeff' +
      linhas
        .map((linha) => linha.map((c) => `"${String(c ?? '').replaceAll('"', '""')}"`).join(';'))
        .join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `pagamentos-${mes}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="pagina">
      <div className="mes-seletor">
        <button onClick={() => setMes(mesAnterior(mes, -1))}>‹</button>
        <div className="mes-nome">
          {nomeMes(mes)}
          <input
            type="month"
            value={mes}
            onChange={(e) => e.target.value && setMes(e.target.value)}
          />
        </div>
        <button onClick={() => setMes(mesAnterior(mes, 1))}>›</button>
      </div>

      <div className="total-geral">
        <span>Total do mês</span>
        <strong>{fmtBRL(totalGeral)}</strong>
        <em>{pagamentos.length} pagamentos</em>
      </div>

      {carregando ? (
        <div className="lista-vazia">Carregando…</div>
      ) : totais.length === 0 ? (
        <div className="lista-vazia">Nenhum pagamento lançado neste mês.</div>
      ) : (
        <>
          <div className="secao-titulo">Por família — toque para filtrar a lista</div>
          <div className="totais-grid">
            {totais.map((t) => (
              <button
                key={t.id}
                className={'total-card' + (filtroCategoria === t.id ? ' ativa' : '')}
                style={{ '--cor': t.cor }}
                onClick={() => setFiltroCategoria(filtroCategoria === t.id ? null : t.id)}
              >
                <div className="total-card-topo">
                  <span className="cor-dot" style={{ background: t.cor }} />
                  {t.nome}
                </div>
                <div className="total-card-valor">{fmtBRL(t.total)}</div>
                <div className="total-card-barra">
                  <div style={{ width: `${maiorTotal ? (t.total / maiorTotal) * 100 : 0}%` }} />
                </div>
                <div className="total-card-qtd">{t.qtd} pagamentos</div>
              </button>
            ))}
          </div>

          <button className="btn-secundario" onClick={exportarCSV}>
            ⬇️ Exportar mês em Excel (CSV)
          </button>

          <div className="secao-titulo">
            {filtroCategoria
              ? `Pagamentos — ${porCategoria[filtroCategoria]?.nome}`
              : 'Todos os pagamentos do mês'}
          </div>
          <ul className="lista-pagamentos">
            {listaVisivel.map((p) => (
              <li key={p.id}>
                <span className="cor-dot" style={{ background: p.categorias?.cor || '#999' }} />
                <div className="pag-info">
                  <div className="pag-cat">{p.categorias?.nome}</div>
                  <div className="pag-desc">
                    {[fmtData(p.data), p.descricao, p.banco].filter(Boolean).join(' · ')}
                  </div>
                </div>
                <div className="pag-valor">{fmtBRL(p.valor)}</div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
