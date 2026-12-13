import { writeFileSync } from 'node:fs'
import { milestones, milestoneThumbs } from '../app/data/index.js'

function sqlString(value) {
  if (value == null) return 'NULL'
  return `'${String(value).replace(/'/g, "''")}'`
}

function thumb(record) {
  const [, , title, , url, explicit] = record
  if (explicit) return explicit
  if (milestoneThumbs[title]) return milestoneThumbs[title]
  const id = String(url).match(/(?:youtu\.be\/|youtube\.com\/watch\?[^#]*v=)([\w-]{11})/)?.[1]
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '/assets/project-riso.png'
}

const rows = milestones.map((record, index) => {
  const [date, category, title, description = '', url = null] = record
  return `(${sqlString(date)}, ${sqlString(category)}, ${sqlString(title)}, ${sqlString(description || '')}, ${sqlString(url)}, ${sqlString(thumb(record))}, ${index})`
})

const sql = `-- Auto-generated from app/data static milestones. Do not edit by hand.
-- Regenerate: node scripts/generate-milestones-seed.mjs

TRUNCATE milestones;

INSERT INTO milestones (date, category, title, description, url, cover_img, sort_order)
VALUES
${rows.join(',\n')};
`

writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql)
console.log(`wrote ${rows.length} milestones to supabase/seed.sql`)
