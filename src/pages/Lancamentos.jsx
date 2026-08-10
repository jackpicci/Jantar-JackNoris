import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { BANCOS } from '../config.js'
import { digitsToValor, fmtBRL, hojeISO, valorToDigits } from '../lib/format.js'

export default function Lancamentos() {
  const [categorias, setCategorias] = useState([])
  const [recorrentes, setRecorrentes] = useState([])
  const [doDia, setDoDia] = useState([])

  const [digits, setDigits] = useState('')
  const [categoriaId, setCategoriaId] = useState(null)
  const [descricao, setDescricao] = useState('')
  const [banco, setBanco] = useState('')
  const [data, setData] = useState(hojeISO())
  const [editandoId, setEditandoId] = useState(null)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [okMsg, setOkMsg] = useState('')

  const valor = digitsToValor(digits)

  async function carregarFixos() {
    const [c, r] = await Promise.all([
      supabase.from('categorias').select('*').eq('ativa', true).order('ordem'),
      supabase.from('recorrentes').select('*').eq('ativa', true).order('ordem'),
    ])
    setCategorias(c.data || [])
    setRecorrentes(r.data || [])
  }

  async function carregarDia(d) {
    const { data: rows } = await supabase
      .from('pagamentos')
      .select('*, categorias(nome, cor)')
      .eq('data', d)
      .order('created_at', { ascending: false })
    setDoDia(rows || [])
  }

  useEffect(() => {
    carregarFixos()
  }, [])

  useEffect(() => {
    carregarDia(data)
  }, [data])

  function usarRecorrente(r) {
    if (r.valor != null) setDigits(valorToDigits(r.valor))
    setCategoriaId(r.categoria_id)
    setDescricao(r.nome)
    setBanco(r.banco || '')
  }

  function limpar() {
    setDigits('')
    setCategoriaId(null)
    setDescricao('')
    setBanco('')
    setEditandoId(null)
    setErro('')
  }

  async function salvar() {
    setErro('')
    if (!(valor > 0)) {
      setErro('Digite o valor do pagamento.')
      return
    }
    if (!categoriaId) {
      setErro('Escolha de qual família/categoria é o pagamento.')
      return
    }
    setSalvando(true)
    const registro = { data, valor, categoria_id: categoriaId, descricao: descricao.trim(), banco }
    const { error } = editandoId
      ? await supabase.from('pagamentos').update(registro).eq('id', editandoId)
      : await supabase.from('pagamentos').insert(registro)
    setSalvando(false)
    if (error) {
      setErro('Não foi possível salvar: ' + error.message)
      return
    }
    limpar()
    setOkMsg('Pagamento salvo ✓')
    setTimeout(() => setOkMsg(''), 2500)
    carregarDia(data)
  }

  function editar(p) {
    setEditandoId(p.id)
    setDigits(valorToDigits(p.valor))
    setCategoriaId(p.categoria_id)
    setDescricao(p.descricao || '')
    setBanco(p.banco || '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function excluir(p) {
    const nomeCat = p.categorias?.nome || ''
    if (!confirm(`Excluir ${fmtBRL(p.valor)} (${nomeCat})?`)) return
    await supabase.from('pagamentos').delete().eq('id', p.id)
    if (editandoId === p.id) limpar()
    carregarDia(data)
  }

  const totalDia = doDia.reduce((soma, p) => soma + Number(p.valor), 0)

  return (
    <div className="pagina">
      {recorrentes.length > 0 && (
        <>
          <div className="secao-titulo">Recorrentes — 1 toque preenche</div>
          <div className="chips-scroll">
            {recorrentes.map((r) => (
              <button key={r.id} className="chip-recorrente" onClick={() => usarRecorrente(r)}>
                {r.nome}
                {r.valor != null && <span className="chip-valor">{fmtBRL(r.valor)}</span>}
              </button>
            ))}
          </div>
        </>
      )}

      <div className="card-lancamento">
        {editandoId && (
          <div className="editando-aviso">
            ✏️ Editando um pagamento — <button onClick={limpar}>cancelar</button>
          </div>
        )}

        <input
          className="valor-input"
          inputMode="numeric"
          autoComplete="off"
          placeholder="R$ 0,00"
          value={digits ? fmtBRL(valor) : ''}
          onChange={(e) => setDigits(e.target.value.replace(/\D/g, '').slice(0, 12))}
        />

        <div className="cat-grid">
          {categorias.map((c) => (
            <button
              key={c.id}
              className={'cat-btn' + (categoriaId === c.id ? ' ativa' : '')}
              style={{ '--cor': c.cor }}
              onClick={() => setCategoriaId(c.id)}
            >
              {c.nome}
            </button>
          ))}
        </div>

        <input
          className="campo-texto"
          placeholder="Descrição (opcional) — ex: Kolar Express"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />

        <div className="banco-linha">
          {BANCOS.map((b) => (
            <button
              key={b}
              className={'banco-chip' + (banco === b ? ' ativa' : '')}
              onClick={() => setBanco(banco === b ? '' : b)}
            >
              {b}
            </button>
          ))}
        </div>

        <div className="data-linha">
          <label htmlFor="data-pagamento">Data:</label>
          <input
            id="data-pagamento"
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value || hojeISO())}
          />
        </div>

        {erro && <div className="msg-erro">{erro}</div>}
        {okMsg && <div className="msg-ok">{okMsg}</div>}

        <button className="btn-principal" onClick={salvar} disabled={salvando}>
          {salvando ? 'Salvando…' : editandoId ? 'Salvar alteração' : 'Salvar pagamento'}
        </button>
      </div>

      <div className="secao-titulo">
        Lançados no dia {data.split('-').reverse().join('/')}
        {doDia.length > 0 && <span className="secao-total">{fmtBRL(totalDia)}</span>}
      </div>

      {doDia.length === 0 ? (
        <div className="lista-vazia">Nenhum pagamento lançado nesta data ainda.</div>
      ) : (
        <ul className="lista-pagamentos">
          {doDia.map((p) => (
            <li key={p.id}>
              <span className="cor-dot" style={{ background: p.categorias?.cor || '#999' }} />
              <div className="pag-info">
                <div className="pag-cat">{p.categorias?.nome}</div>
                <div className="pag-desc">
                  {[p.descricao, p.banco].filter(Boolean).join(' · ') || '—'}
                </div>
              </div>
              <div className="pag-valor">{fmtBRL(p.valor)}</div>
              <button className="acao-btn" title="Editar" onClick={() => editar(p)}>
                ✏️
              </button>
              <button className="acao-btn" title="Excluir" onClick={() => excluir(p)}>
                🗑️
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
