import React, { useMemo, useState } from 'react'
import { parseRows, formatBRL } from './utils/parse.js'
import { exportPDF } from './utils/pdf.js'
import Modal from './components/Modal.jsx'

function clamp(s, n){
  const str = String(s || '')
  if (str.length <= n) return str
  return str.slice(0, n - 1) + '…'
}

export default function App(){
  const [rawText, setRawText] = useState('')
  const [parsed, setParsed] = useState({ rows: [], remessas: [], stats: { total: 0, ok: 0, bad: 0 } })
  const [selectedRemessa, setSelectedRemessa] = useState('Todas')
  const [q, setQ] = useState('')
  const [compatMode, setCompatMode] = useState(false)
  const [modalRow, setModalRow] = useState(null)

  const filtered = useMemo(() => {
    let rows = parsed.rows || []
    if (selectedRemessa !== 'Todas') rows = rows.filter(r => r.remessa === selectedRemessa)
    if (q.trim()){
      const needle = q.trim().toLowerCase()
      rows = rows.filter(r => (
        (r.remessa || '').toLowerCase().includes(needle) ||
        (r.guia || '').toLowerCase().includes(needle) ||
        (r.nome || '').toLowerCase().includes(needle) ||
        (r.procedimento || '').toLowerCase().includes(needle) ||
        (r.operadora || '').toLowerCase().includes(needle) ||
        (r.status || '').toLowerCase().includes(needle)
      ))
    }
    return rows
  }, [parsed.rows, selectedRemessa, q])

  const totalValue = useMemo(() => {
    return filtered.reduce((acc, r) => acc + (r?.valor?.value || 0), 0)
  }, [filtered])

  function onParse(){
    const out = parseRows(rawText)
    setParsed(out)
    const rems = out.remessas || []
    setSelectedRemessa(rems.length === 1 ? rems[0] : 'Todas')
  }

  function onClear(){
    setRawText('')
    setParsed({ rows: [], remessas: [], stats: { total: 0, ok: 0, bad: 0 } })
    setSelectedRemessa('Todas')
    setQ('')
    setModalRow(null)
  }

  function onExport(){
    if (!filtered.length) return
    exportPDF({
      rows: filtered,
      remessaLabel: selectedRemessa,
      compatMode
    })
  }

  return (
    <div className="container">
      <div className="header">
        <div className="hgroup">
          <h1>Remessa → Tabela → PDF</h1>
          <p>
            Cole as linhas (TAB-separadas), clique em <b>Montar Tabela</b> e exporte o PDF.
            Sim, isso existe porque planilhas e PDFs insistem em não se entender.
          </p>
        </div>

        <div className="badges">
          <div className="badge">Itens: <b>{filtered.length}</b></div>
          <div className="badge">Total: <b>{formatBRL(totalValue)}</b></div>
          <div className="badge">OK: <b>{parsed.stats.ok}</b> | Ruins: <b>{parsed.stats.bad}</b></div>
        </div>
      </div>

      <div className="grid">
        <div className="card">
          <div className="title">
            <h2>1) Cole aqui</h2>
            <div className="row">
              <button className="btn primary" onClick={onParse} disabled={!rawText.trim()}>Montar Tabela</button>
              <button className="btn danger" onClick={onClear} disabled={!rawText && parsed.rows.length===0}>Limpar</button>
            </div>
          </div>
          <div className="body">
            <textarea
              value={rawText}
              onChange={(e)=>setRawText(e.target.value)}
              placeholder={"Exemplo (TAB entre colunas):
3752442	2376434097	NOME	PROCEDIMENTO	R$ 10,93	GEAP	Remessa: ...	⚪ (sem status)"}
            />
            <div className="small" style={{marginTop:10}}>
              Dica: cole direto do Google Sheets/Excel. Se vier sem TAB, a linha entra como “ruim” e vai inteira para a coluna de observação.
            </div>
          </div>
        </div>

        <div className="card">
          <div className="title">
            <h2>2) Filtros e PDF</h2>
            <div className="row">
              <button className="btn primary" onClick={onExport} disabled={!filtered.length}>Exportar PDF</button>
            </div>
          </div>

          <div className="body">
            <div className="row">
              <div className="field" style={{flex:'1 1 220px'}}>
                <label>Remessa</label>
                <select value={selectedRemessa} onChange={(e)=>setSelectedRemessa(e.target.value)}>
                  <option value="Todas">Todas</option>
                  {parsed.remessas.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              <div className="field" style={{flex:'1 1 220px'}}>
                <label>Buscar</label>
                <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="nome, guia, procedimento, status..." />
              </div>
            </div>

            <hr className="sep" />

            <div className="row">
              <label className="chip" style={{cursor:'pointer'}}>
                <input
                  type="checkbox"
                  checked={compatMode}
                  onChange={(e)=>setCompatMode(e.target.checked)}
                  style={{marginRight:8}}
                />
                PDF compatível (sem emojis)
              </label>

              <span className="small">
                Se o PDF sair com “quadradinhos” no lugar dos emojis, ative isso. Alguns leitores de PDF são… temperamentais.
              </span>
            </div>

            <hr className="sep" />

            <div className="small">
              Colunas detectadas: Remessa, Guia, Beneficiário, Procedimento, Valor, Operadora, Obs, Status.
              Cada linha aparece com <b>🔎</b> (detalhes) e <b>💳</b> (sinal de débito) na tabela.
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{marginTop:16}}>
        <div className="title">
          <h2>3) Tabela</h2>
          <div className="row">
            <span className="small">Clique na 🔎 para ver a linha completa.</span>
          </div>
        </div>

        <div className="body">
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th style={{width:120}}>Ações</th>
                  <th>Remessa</th>
                  <th>Guia</th>
                  <th>Beneficiário</th>
                  <th>Procedimento</th>
                  <th style={{width:110}}>Valor</th>
                  <th style={{width:90}}>Operadora</th>
                  <th style={{width:140}}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} style={r._bad ? {opacity:.72} : null}>
                    <td className="actions">
                      <button className="iconBtn" title="Detalhes" onClick={()=>setModalRow(r)}>🔎</button>
                      <span className="iconBtn" title="Débito" aria-hidden="true" style={{cursor:'default'}}>💳</span>
                    </td>
                    <td className="mono">{r.remessa || '—'}</td>
                    <td className="mono">{r.guia || '—'}</td>
                    <td>{r.nome || '—'}</td>
                    <td title={r.procedimento}>{clamp(r.procedimento, 68) || '—'}</td>
                    <td className="mono">{r.valor?.raw || '—'}</td>
                    <td className="mono">{r.operadora || '—'}</td>
                    <td>{clamp(r.status, 46) || '—'}</td>
                  </tr>
                ))}

                {!filtered.length && (
                  <tr>
                    <td colSpan="8" className="small" style={{padding:16}}>
                      Nada aqui ainda. Cole as linhas e clique em “Montar Tabela”.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {parsed.stats.bad > 0 && (
            <div className="footerNote">
              {parsed.stats.bad} linha(s) sem TAB suficiente foram marcadas como “ruins” (fica tudo na observação).
              O mundo não é perfeito.
            </div>
          )}
        </div>
      </div>

      <Modal open={!!modalRow} onClose={()=>setModalRow(null)} row={modalRow} />
    </div>
  )
}
