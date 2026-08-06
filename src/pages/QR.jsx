import { useEffect, useRef } from 'react'
import QRCode from 'qrcode'
import { MESAS, BASE_URL } from '../config.js'

export default function QR() {
  const base = BASE_URL || window.location.origin

  return (
    <div className="qr-page">
      <header className="qr-header no-print">
        <h1>🔗 QR Codes das mesas</h1>
        <p>
          Um QR por mesa (edite a lista em <code>src/config.js</code>).
          Imprima esta página ou tire print de cada cartão.
        </p>
        <button className="print-btn" onClick={() => window.print()}>
          🖨️ Imprimir
        </button>
      </header>
      <div className="qr-grid">
        {MESAS.map((mesa) => (
          <QRCard key={mesa} mesa={mesa} base={base} />
        ))}
      </div>
    </div>
  )
}

function QRCard({ mesa, base }) {
  const canvasRef = useRef(null)
  const url = `${base}/?mesa=${encodeURIComponent(mesa)}`

  useEffect(() => {
    QRCode.toCanvas(canvasRef.current, url, {
      width: 220,
      margin: 1,
      color: { dark: '#141414', light: '#ffffff' },
    })
  }, [url])

  return (
    <div className="qr-card">
      <div className="qr-card-emoji">🍣</div>
      <h2>{mesa}</h2>
      <canvas ref={canvasRef} />
      <p className="qr-url">{url}</p>
      <p className="qr-hint">Aponte a câmera e faça seu pedido!</p>
    </div>
  )
}
