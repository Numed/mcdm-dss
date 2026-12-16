import { toast } from 'sonner'
import { parseCriteriaTable, readSpreadsheet } from '@/lib/spreadsheet'
import { useProjectStore } from '@/store/projectStore'
import { pluralUk } from '@/lib/utils'

async function importGroupFile(file: File, goalId: string, groupId: string): Promise<void> {
  let rows: string[][]
  try {
    rows = await readSpreadsheet(await file.arrayBuffer())
  } catch {
    toast.error('Не вдалося прочитати файл Excel', { description: file.name })
    return
  }
  const store = useProjectStore.getState()
  const names = store.project.alternatives.map((alternative) => alternative.name)
  const criteria = parseCriteriaTable(rows, names)
  if (criteria.length === 0) {
    toast.error('На першому аркуші немає таблиці з числами', {
      description: 'Рядки мають бути критеріями, стовпці - альтернативами.',
    })
    return
  }
  store.importGroupCriteria(goalId, groupId, criteria)
  const missing = criteria.reduce((total, item) => total + item.values.filter((value) => value === null).length, 0)
  const notes: string[] = []
  if (missing > 0) notes.push(`Порожніх комірок: ${missing}, їх треба заповнити.`)
  if (criteria.some((item) => item.direction === null)) notes.push('Перевірте напрям max / min.')
  toast.success(`Імпортовано ${criteria.length} ${pluralUk(criteria.length, 'критерій', 'критерії', 'критеріїв')}`, {
    description: notes.join(' ') || file.name,
    action: { label: 'Скасувати', onClick: () => useProjectStore.getState().undo() },
  })
}

export function pickGroupSpreadsheet(goalId: string, groupId: string): void {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.xlsx,.xls,.ods'
  input.addEventListener('change', () => {
    const file = input.files?.[0]
    if (file) void importGroupFile(file, goalId, groupId)
  })
  input.click()
}
