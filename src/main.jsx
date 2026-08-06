import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Menu from './pages/Menu.jsx'
import Painel from './pages/Painel.jsx'
import QR from './pages/QR.jsx'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Menu />} />
        <Route path="/painel" element={<Painel />} />
        <Route path="/qr" element={<QR />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
