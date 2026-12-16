import { routeHref } from '@/app/routes'
import { isComplete } from '@/core/completeness'
import { useProjectStore } from '@/store/projectStore'
import { Callout } from './Callout'

export function IncompleteNotice() {
  const project = useProjectStore((state) => state.project)
  const names = project.alternatives.filter((item) => !isComplete(project, item.id)).map((item) => `«${item.name}»`)
  if (names.length === 0) return null
  return (
    <Callout tone="warning" title={`Не враховано в розрахунку: ${names.join(', ')}`}>
      Не всі дані введено.{' '}
      <a href={routeHref('goals')} className="font-medium text-foreground underline underline-offset-2">
        Заповнити дані
      </a>
    </Callout>
  )
}
