import type { RankingEntry } from './types.ts'

interface ReportInput {
  weekLabel: string
  attendanceRanking: RankingEntry[]
  studyRanking: RankingEntry[]
  overallRanking: RankingEntry[]
}

export function buildWeeklyReport(input: ReportInput): string {
  const lines: string[] = []

  lines.push(`${input.weekLabel}`)
  lines.push('Wake/Workout Verification (attendance ranking)')
  lines.push(...formatRanking(input.attendanceRanking, 'times'))
  lines.push('')
  lines.push(`Top attendance: ${buildAttendanceHighlight(input.attendanceRanking)}`)
  lines.push('')
  lines.push('Study Hours (time ranking)')
  lines.push(...formatRanking(input.studyRanking, 'hours'))
  lines.push('')
  lines.push(`Top study focus: ${buildStudyHighlight(input.studyRanking)}`)
  lines.push('')
  lines.push('Overall Ranking')
  lines.push(...formatOverallRanking(input.overallRanking))

  return lines.join('\n')
}

function formatRanking(ranking: RankingEntry[], unit: string): string[] {
  if (ranking.length === 0) return ['No classified events for this week.']
  return ranking.map((entry) => `${entry.names.join(' / ')} - ${formatNumber(entry.value)} ${unit}`)
}

function formatOverallRanking(ranking: RankingEntry[]): string[] {
  if (ranking.length === 0) return ['No weekly scores available.']

  return ranking.map((entry) => {
    const suffix = entry.names.length > 1 ? ' (tie)' : ''
    return `${entry.names.join(' / ')} - ${formatNumber(entry.value)} pts${suffix}`
  })
}

function buildAttendanceHighlight(ranking: RankingEntry[]): string {
  const top = ranking[0]
  if (!top) return 'No attendance data'
  return `${top.names.join(', ')} with ${formatNumber(top.value)} checks`
}

function buildStudyHighlight(ranking: RankingEntry[]): string {
  const top = ranking[0]
  if (!top) return 'No study data'

  const runnerUp = ranking[1]
  if (!runnerUp || top.value > runnerUp.value) {
    return `${top.names.join(', ')} led the week`
  }

  return `${top.names.join(', ')} shared first place`
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}
