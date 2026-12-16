import type { Criterion, Project } from './model'

export type Completeness = {
  filled: number
  total: number
}

export function hasValue(value: number | undefined): value is number {
  return value !== undefined && Number.isFinite(value)
}

function projectCriteria(project: Project): Criterion[] {
  return project.goals.flatMap((goal) => goal.groups.flatMap((group) => group.criteria))
}

export function completeness(project: Project, alternativeId: string): Completeness {
  const values =
    project.inputMode === 'criteria'
      ? projectCriteria(project).map((criterion) => criterion.values[alternativeId])
      : project.goals.map((goal) => goal.directScores[alternativeId])
  return { filled: values.filter(hasValue).length, total: values.length }
}

export function isComplete(project: Project, alternativeId: string): boolean {
  const { filled, total } = completeness(project, alternativeId)
  return filled === total
}

// Alternatives with missing values are left out of the calculation instead of being given made-up numbers.
export function completeProject(project: Project): Project {
  const alternatives = project.alternatives.filter((alternative) => isComplete(project, alternative.id))
  if (alternatives.length === project.alternatives.length) return project
  return { ...project, alternatives }
}
