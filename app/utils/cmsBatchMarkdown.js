// 把 cmsBatchSchemas 的欄位規格轉成一份 md 指令，貼給別的 AI 整理資料、輸出成 CSV 用。

function csvEscape(value) {
  const str = String(value ?? '')
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function exampleCsv(fields) {
  const header = fields.map(f => f.key).join(',')
  const row = fields.map(f => csvEscape(f.example ?? '')).join(',')
  return `${header}\n${row}`
}

export function buildCmsBatchMarkdown(schema) {
  const lines = []

  lines.push(`# ${schema.title}・批次匯入欄位規格`)
  lines.push('')
  lines.push(`- 資料表：\`${schema.table}\``)
  if (schema.note) lines.push(`- 說明：${schema.note}`)
  lines.push('- 輸出成 CSV 檔，不要輸出 `id`／`created_at`／`updated_at`，這些由資料庫自動產生。')
  lines.push('')
  lines.push('## 欄位')
  lines.push('')
  lines.push('| 欄位 (CSV 表頭) | 顯示名稱 | 型別 | 必填 | 說明 |')
  lines.push('| --- | --- | --- | --- | --- |')
  for (const field of schema.fields) {
    lines.push(`| \`${field.key}\` | ${field.label} | ${field.type} | ${field.required ? '是' : '否'} | ${field.note || ''} |`)
  }
  lines.push('')
  lines.push('## CSV 格式規則')
  lines.push('')
  lines.push('- 第一列是表頭，必須完全使用上面「欄位 (CSV 表頭)」的英文 key，順序不拘，可以省略不需要的非必填欄位欄。')
  lines.push('- 編碼用 UTF-8。')
  lines.push('- 欄位內容包含逗號、換行或雙引號時，要用雙引號 `"..."` 包住整個欄位，欄位內的雙引號要寫成兩個雙引號 `""`。')
  lines.push('- 非必填欄位沒有資料就留空字串，不要寫 `null` 或 `NULL` 這種文字。')
  lines.push('')
  lines.push('## 範例（表頭 + 一列資料）')
  lines.push('')
  lines.push('```csv')
  lines.push(exampleCsv(schema.fields))
  lines.push('```')

  return lines.join('\n')
}
