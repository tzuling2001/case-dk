// 簡單的 RFC4180 風格 CSV 解析：支援引號包欄位、欄位內逗號／換行、"" 轉義雙引號。

function parseCsvRows(text) {
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false
  const len = text.length
  let i = 0

  while (i < len) {
    const char = text[i]

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i += 2
          continue
        }
        inQuotes = false
        i += 1
        continue
      }
      field += char
      i += 1
      continue
    }

    if (char === '"') {
      inQuotes = true
      i += 1
      continue
    }
    if (char === ',') {
      row.push(field)
      field = ''
      i += 1
      continue
    }
    if (char === '\r') {
      i += 1
      continue
    }
    if (char === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
      i += 1
      continue
    }
    field += char
    i += 1
  }

  if (field.length || row.length) {
    row.push(field)
    rows.push(row)
  }

  return rows.filter(r => !(r.length === 1 && r[0] === ''))
}

/** 把 CSV 文字轉成 [{ 欄位key: 值 }]，第一列當 header */
export function parseCsvText(text) {
  const clean = text.replace(/^\uFEFF/, '')
  const rows = parseCsvRows(clean)
  if (!rows.length) return { headers: [], records: [] }

  const headers = rows[0].map(h => h.trim())
  const records = rows.slice(1).map((cells) => {
    const record = {}
    headers.forEach((key, idx) => {
      record[key] = (cells[idx] ?? '').trim()
    })
    return record
  })

  return { headers, records }
}
