// ── Configuração geral ──────────────────────────────────────────────
// Edite aqui a lista de mesas (uma por convidado ou por dupla).
// A página /qr gera um QR code para cada nome desta lista.

export const MESAS = [
  'Raphael',
  'Raquel',
  'Deborah',
  'Mike',
  'Taly',
]

// URL base do site depois do deploy na Vercel (usada só para gerar os QR codes).
// Deixe vazio para usar a URL atual do navegador automaticamente.
export const BASE_URL = 'https://jantar-jack-noris.vercel.app'
