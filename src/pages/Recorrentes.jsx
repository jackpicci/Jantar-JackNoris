import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { BANCOS } from '../config.js'
import { digitsToValor, fmtBRL, valorToDigits } from '../lib/format.js'

export default function Recorrentes() {
  const [categorias, setCategorias] = useState([])
  const [lista, setLista] = useState([])

  const [mostrarForm, setMostrarForm] = useState(false)
  const [editandoId, setEditandoId] = useState(null)
  const [nome, setNome] = useState('')
  const [digits, setDigits] = useState('')
  const [categoriaId, setCategoriaId] = useState(null)
  const [banco, setBanco] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  const valor = digitsToValor(digits)

  async function carregar() {
    const [c, r] = await Promise.all([
      supabase.from('categorias').select('*').eq('ativa', true).order('ordem'),
      supabase.from('recorrentes').select('*, categorias(nome, cor)').order('ordem'),
    ])
    setCategorias(c.data || [])
    setLista(r.data || [])
  }

  useEffect(() => {
    carregar()
  }, [])

  function limpar() {
    setMostrarForm(false)
    setEditandoId(null)
    setNome('')
    setDigits('')
    setCategoriaId(null)
    setBanco('')
    setErro('')
  }

  function editar(r) {
    setMostrarForm(true)
    setEditandoId(r.id)
    setNome(r.nome)
    setDigits(r.valor != null ? valorToDigits(r.valor) : '')
    setCategoriaId(r.categoria_id)
    setBanco(r.banco || '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function salvar() {
    setErro('')
    if (!nome.trim()) {
      setErro('Dê um nome (ex: "Escola crianças", "Condomínio").')
      return
    }
    if (!categoriaId) {
      setErro('Escolha a família/categoria.')
      return
    }
    setSalvando(true)
    const registro = {
      nome: nome.trim(),
      valor: valor > 0 ? valor : null,
      categoria_id: categoriaId,
      banco,
      ordem: editandoId ? undefined : lista.length + 1,
    }
    if (registro.ordem === undefined) delete registro.ordem
    const { error } = editandoId
      ? await supabase.from('recorrentes').update(registro).eq('id', editandoId)
      : await supabase.from('recorrentes').insert(registro)
    setSalvando(false)
    if (error) {
      setErro('Não foi possível salvar: ' + error.message)
      return
    }
    limpar()
    carregar()
  }

  async function alternarAtiva(r) {
    await supabase.from('recorrentes').update({ ativa: !r.ativa }).eq('id', r.id)
    carregar()
  }

  async function excluir(r) {
    if (!confirm(`Excluir o recorrente "${r.nome}"?`)) return
    await supabase.from('recorrentes').delete().eq('id', r.id)
    if (editandoId === r.id) limpar()
    carregar()
  }

  return (
    <div className="pagina">
      <div className="secao-titulo">Pagamentos recorrentes</div>
      <p className="texto-ajuda">
        Cadastre aqui os pagamentos que se repetem todo mês. Na tela de lançamento eles viram um
        atalho de 1 toque que já preenche tudo.
      </p>

      {!mostrarForm && (
        <button className="btn-principal" onClick={() => setMostrarForm(true)}>
          ➕ Novo recorrente
        </button>
      )}

      {mostrarForm && (
        <div className="card-lancamento">
          <input
            className="campo-texto"
            placeholder="Nome — ex: Escola crianças"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
          <input
            className="campo-texto"
            inputMode="numeric"
            placeholder="Valor fixo (opcional) — R$ 0,00"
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
          {erro && <div className="msg-erro">{erro}</div>}
          <div className="botoes-linha">
            <button className="btn-secundario" onClick={limpar}>
              Cancelar
            </button>
            <button className="btn-principal" onClick={salvar} disabled={salvando}>
              {salvando ? 'Salvando…' : editandoId ? 'Salvar alteração' : 'Salvar'}
            </button>
          </div>
        </div>
      )}

      {lista.length === 0 ? (
        <div className="lista-vazia">Nenhum recorrente cadastrado ainda.</div>
      ) : (
        <ul className="lista-pagamentos">
          {lista.map((r) => (
            <li key={r.id} className={r.ativa ? '' : 'inativa'}>
              <span className="cor-dot" style={{ background: r.categorias?.cor || '#999' }} />
              <div className="pag-info">
                <div className="pag-cat">{r.nome}</div>
                <div className="pag-desc">
                  {[r.categorias?.nome, r.banco, r.ativa ? '' : 'pausado']
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              </div>
              <div className="pag-valor">{r.valor != null ? fmtBRL(r.valor) : '—'}</div>
              <button
                className="acao-btn"
                title={r.ativa ? 'Pausar' : 'Reativar'}
                onClick={() => alternarAtiva(r)}
              >
                {r.ativa ? '⏸️' : '▶️'}
              </button>
              <button className="acao-btn" title="Editar" onClick={() => editar(r)}>
                ✏️
              </button>
              <button className="acao-btn" title="Excluir" onClick={() => excluir(r)}>
                🗑️
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
