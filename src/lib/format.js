export function fmtBRL(n) {
  return Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// O valor é digitado só com números (centavos): "123456" → 1234,56
export function digitsToValor(digits) {
  return Number(digits || '0') / 100
}

export function valorToDigits(valor) {
  return String(Math.round(Number(valor) * 100))
}

export function hojeISO() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function fmtData(iso) {
  const [y, m, d] = String(iso).split('-')
  return `${d}/${m}/${y}`
}

export function fmtDataCurta(iso) {
  const [, m, d] = String(iso).split('-')
  return `${d}/${m}`
}

export function ultimoDiaDoMes(mes) {
  const [y, m] = mes.split('-').map(Number)
  return `${mes}-${String(new Date(y, m, 0).getDate()).padStart(2, '0')}`
}

export function nomeMes(mes) {
  const [y, m] = mes.split('-').map(Number)
  const nome = new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  return nome.charAt(0).toUpperCase() + nome.slice(1)
}

export function mesAnterior(mes, delta) {
  const [y, m] = mes.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}
