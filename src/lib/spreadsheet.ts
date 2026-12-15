import type { CriterionDirection } from '@/core/normalization'
import { parseLocaleNumber } from './parse'

export type ImportedCriterion = {
  name: string
  direction: CriterionDirection | null
  values: (number | null)[]
}

const DIRECTION_WORDS: Record<string, CriterionDirection> = {
  max: 'benefit',
  '↑ max': 'benefit',
  min: 'cost',
  '↓ min': 'cost',
}

function isNumeric(cell: string | undefined): boolean {
  return cell !== undefined && parseLocaleNumber(cell) !== null
}

function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('uk')
}

export async function readSpreadsheet(data: ArrayBuffer): Promise<string[][]> {
  const XLSX = await import('xlsx')
  const workbook = XLSX.read(data, { type: 'array' })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  if (!sheet?.['!ref']) return []
  const range = XLSX.utils.decode_range(sheet['!ref'])
  const rows: string[][] = []
  for (let r = range.s.r; r <= range.e.r; r++) {
    const row: string[] = []
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cell = sheet[XLSX.utils.encode_cell({ r, c })]
      if (!cell || cell.v === undefined || cell.t === 'e') row.push('')
      else if (cell.t === 'n' && cell.w?.trim().endsWith('%')) row.push(String(Number((cell.v * 100).toPrecision(12))))
      else row.push(String(cell.v))
    }
    rows.push(row)
  }
  return rows
}

// Values follow the order of alternativeNames; columns are matched by header, or by position if no header matches.
export function parseCriteriaTable(rows: string[][], alternativeNames: string[]): ImportedCriterion[] {
  const wanted = alternativeNames.map(normalizeName)
  const headerIndex = rows.findIndex((row) => row.some((cell) => wanted.includes(normalizeName(cell))))
  const body = rows.slice(headerIndex + 1)
  const firstData = body.find((row) => row.some(isNumeric))
  if (!firstData) return []
  const nameColumn = firstData.findIndex((cell) => cell.trim() !== '' && !isNumeric(cell))

  let valueColumns: number[]
  if (headerIndex >= 0) {
    const header = rows[headerIndex].map(normalizeName)
    valueColumns = wanted.map((name) => header.indexOf(name))
  } else {
    valueColumns = firstData
      .map((_, column) => column)
      .filter((column) => column > nameColumn && body.some((row) => isNumeric(row[column])))
      .slice(0, alternativeNames.length)
  }

  return body
    .filter((row) => valueColumns.some((column) => isNumeric(row[column])))
    .map((row) => ({
      name: (row[nameColumn] ?? '').trim(),
      direction: row.map((cell) => DIRECTION_WORDS[normalizeName(cell)]).find((item) => item !== undefined) ?? null,
      values: valueColumns.map((column) => parseLocaleNumber(row[column] ?? '')),
    }))
}
