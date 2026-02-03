import React from 'react'

export default function Modal({ open, onClose, row }){
  if (!open) return null

  return (
    <div className="modalOverlay" role="dialog" aria-modal="true" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e)=>e.stopPropagation()}>
        <div className="modalHeader">
          <h3>Detalhes da linha</h3>
          <button className="btn" onClick={onClose}>Fechar</button>
        </div>

        <div className="modalBody">
          <div className="kv"><div className="k">Remessa</div><div className="v">{row?.remessa || '—'}</div></div>
          <div className="kv"><div className="k">Guia</div><div className="v">{row?.guia || '—'}</div></div>
          <div className="kv"><div className="k">Beneficiário</div><div className="v">{row?.nome || '—'}</div></div>
          <div className="kv"><div className="k">Procedimento</div><div className="v">{row?.procedimento || '—'}</div></div>
          <div className="kv"><div className="k">Valor</div><div className="v">{row?.valor?.raw || '—'}</div></div>
          <div className="kv"><div className="k">Operadora</div><div className="v">{row?.operadora || '—'}</div></div>
          <div className="kv"><div className="k">Observação</div><div className="v">{row?.obs || '—'}</div></div>
          <div className="kv"><div className="k">Status</div><div className="v">{row?.status || '—'}</div></div>

          <div className="footerNote">Linha original (pra quando tudo dá errado):</div>
          <pre>{row?.original || ''}</pre>
        </div>
      </div>
    </div>
  )
}
