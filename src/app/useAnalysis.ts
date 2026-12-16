import { type AnalysisResult, analyze } from '@/core/analysis'
import { completeProject } from '@/core/completeness'
import type { Project } from '@/core/model'
import { type RobustnessResult, robustnessAnalysis } from '@/core/robustness'
import { useProjectStore } from '@/store/projectStore'
import { type Issue, validateProject } from './validation'

const cache = new WeakMap<Project, AnalysisResult>()

export function analyzeCached(project: Project): AnalysisResult {
  const cached = cache.get(project)
  if (cached) return cached
  const result = analyze(project)
  cache.set(project, result)
  return result
}

const completeCache = new WeakMap<Project, Project>()

export function completeProjectCached(project: Project): Project {
  const cached = completeCache.get(project)
  if (cached) return cached
  const result = completeProject(project)
  completeCache.set(project, result)
  return result
}

// The project as the calculation sees it: without alternatives that still have empty cells.
export function useCompleteProject(): Project {
  return completeProjectCached(useProjectStore((state) => state.project))
}

export function useAnalysis(): AnalysisResult {
  return analyzeCached(useCompleteProject())
}

const issueCache = new WeakMap<Project, Issue[]>()

export function useIssues(): Issue[] {
  const project = useProjectStore((state) => state.project)
  const cached = issueCache.get(project)
  if (cached) return cached
  const issues = validateProject(project, analyzeCached(completeProjectCached(project)))
  issueCache.set(project, issues)
  return issues
}

export const ROBUSTNESS_RUNS = 1000
const robustnessCache = new WeakMap<Project, Map<number, RobustnessResult>>()

export function robustnessCached(project: Project, noise: number): RobustnessResult {
  const byNoise = robustnessCache.get(project) ?? new Map<number, RobustnessResult>()
  robustnessCache.set(project, byNoise)
  const cached = byNoise.get(noise)
  if (cached) return cached
  const result = robustnessAnalysis(project, { noise, runs: ROBUSTNESS_RUNS })
  byNoise.set(noise, result)
  return result
}

export function useRobustness(noise: number): RobustnessResult {
  return robustnessCached(useCompleteProject(), noise)
}
