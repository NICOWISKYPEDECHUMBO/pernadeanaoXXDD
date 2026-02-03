/**
 * Espera linhas TAB-separadas no formato:
 * GUIA \t REMESSA \t NOME \t PROCEDIMENTO \t VALOR \t OPERADORA \t OBS \t STATUS
 *
 * Se você colar sem TAB, a vida vira uma novela: ainda tentamos, mas o ideal é TAB.
 */

const normalizeMoney = (s) => {
  if (!s) return { raw: '', value: 0 }
  const raw = String(s).trim()
  // aceita "R$ 10,93", "10,93", "10.93", etc.
  const cleaned = raw
    .replace(/R\$\s?/gi, '')
    .replace(/\./g, '') // separador de milhar
    .replace(',', '.')
    .replace(/[^0-9.-]/g, '')
  const n = Number(cleaned)
  return { raw, value: Number.isFinite(n) ? n : 0 }
}

export function parseRows(rawText){
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean)

  const rows = []
  let bad = 0

  for (let i = 0; i < lines.length; i++){
    const line = lines[i]
    const parts = line.split('\t').map(p => p.trim())

    if (parts.length < 6){
      bad++
      // tentativa bem limitada: se não tem TAB, guarda a linha inteira como "obs"
      rows.push({
        id: crypto.randomUUID(),
        remessa: '',
        guia: '',
        nome: '',
        procedimento: '',
        valor: { raw: '', value: 0 },
        operadora: '',
        obs: line,
        status: '',
        original: line,
        _bad: true
      })
      continue
    }

    const safe = (idx) => (parts[idx] ?? '').trim()

    // ✅ Correção: na sua origem o 1º campo é GUIA e o 2º é REMESSA.
    const guia = safe(0)
    const remessa = safe(1)

    const nome = safe(2)
    const procedimento = safe(3)
    const valor = normalizeMoney(safe(4))
    const operadora = safe(5)
    const obs = safe(6)
    const status = parts.slice(7).join(' ').trim() // se vier mais coisa, junta aqui

    rows.push({
      id: crypto.randomUUID(),
      remessa,
      guia,
      nome,
      procedimento,
      valor,
      operadora,
      obs,
      status,
      original: line,
      _bad: false
    })
  }

  const remessas = Array.from(new Set(rows.map(r => r.remessa).filter(Boolean))).sort()

  return {
    rows,
    remessas,
    stats: {
      total: rows.length,
      ok: rows.filter(r => !r._bad).length,
      bad
    }
  }
}

export function formatBRL(n){
  const v = Number(n || 0)
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
