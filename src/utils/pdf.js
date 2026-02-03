import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { formatBRL } from './parse.js'

function todayBR(){
  const d = new Date()
  const dd = String(d.getDate()).padStart(2,'0')
  const mm = String(d.getMonth()+1).padStart(2,'0')
  const yy = d.getFullYear()
  return `${dd}/${mm}/${yy}`
}

function safeFilename(s){
  return String(s || 'todas')
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_\-]/g, '')
    .slice(0, 80) || 'export'
}

/**
 * Exporta as linhas para PDF.
 * Observação (porque humanos): alguns leitores de PDF renderizam emojis como "quadradinhos".
 * Por isso existe o modo compatível (sem emoji).
 */
export function exportPDF({ rows, remessaLabel, compatMode }){
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })

  const title = remessaLabel && remessaLabel !== 'Todas' 
    ? `Remessa ${remessaLabel} - Guias para cobrança`
    : 'Remessas - Guias para cobrança'

  doc.setFontSize(14)
  doc.text(title, 40, 48)

  doc.setFontSize(10)
  doc.setTextColor(120)
  doc.text(`Gerado em: ${todayBR()} | Itens: ${rows.length}`, 40, 66)
  doc.setTextColor(0)

  const total = rows.reduce((acc, r) => acc + (r?.valor?.value || 0), 0)
  doc.setFontSize(10)
  doc.text(`Total: ${formatBRL(total)}`, 40, 84)

  const actionsText = compatMode ? 'LUPA | DÉBITO' : '🔎 💳'

  const head = [['Ações', 'Remessa', 'Guia', 'Beneficiário', 'Procedimento', 'Valor', 'Operadora', 'Status']]
  const body = rows.map(r => ([
    actionsText,
    r.remessa || '',
    r.guia || '',
    r.nome || '',
    r.procedimento || '',
    r.valor?.raw || '',
    r.operadora || '',
    r.status || ''
  ]))

  autoTable(doc, {
    startY: 98,
    head,
    body,
    styles: { fontSize: 8, cellPadding: 4, overflow: 'linebreak' },
    headStyles: { fillColor: [20, 28, 40] },
    columnStyles: {
      0: { cellWidth: 54 },
      1: { cellWidth: 56 },
      2: { cellWidth: 52 },
      5: { cellWidth: 56 }
    },
    didDrawPage: (data) => {
      const pageCount = doc.internal.getNumberOfPages()
      const pageSize = doc.internal.pageSize
      const pageHeight = pageSize.height ? pageSize.height : pageSize.getHeight()
      doc.setFontSize(9)
      doc.setTextColor(120)
      doc.text(`Página ${data.pageNumber} de ${pageCount}`, 40, pageHeight - 22)
      doc.setTextColor(0)
    }
  })

  const fname = `remessa_${safeFilename(remessaLabel)}_${new Date().toISOString().slice(0,10)}.pdf`
  doc.save(fname)
}
