import { buildWeeklyReport } from './report.ts'
import { WEEKDAYS, type AttendanceMark, type ClassifiedEvent, type Participant, type RankingEntry, type Weekday, type WeeklyMemberRow, type WeeklyRunConfig, type WeeklySummary } from './types.ts'

const WEEKDAY_INDEX: Record<Weekday, number> = {
  mon: 0,
  tue: 1,
  wed: 2,
  thu: 3,
  fri: 4,
  sat: 5,
  sun: 6,
}

export function buildWeeklyRows(
  participants: Participant[],
  events: ClassifiedEvent[],
  config: WeeklyRunConfig,
): WeeklyMemberRow[] {
  const rows = new Map<string, WeeklyMemberRow>()

  for (const participant of participants) {
    rows.set(participant.name, createEmptyRow(participant))
  }

  for (const event of events) {
    const row = rows.get(event.nickname)
    if (!row || row.exempt || event.kind === 'unknown') continue

    const weekday = getWeekSlot(event.capturedAt, config.weekStartDate, config.timeZone ?? 'Asia/Seoul')
    if (!weekday) continue

    if (event.kind === 'wake_or_workout') {
      row.attendance[weekday] = 'O'
      continue
    }

    const studyMinutes = Math.max(0, event.studyMinutes ?? 0)
    const existingHours = row.studyHours[weekday] ?? 0
    row.studyHours[weekday] = existingHours + studyMinutes / 60
  }

  return Array.from(rows.values()).map(finalizeRow)
}

export function summarizeWeeklyRows(weekLabel: string, rows: WeeklyMemberRow[]): WeeklySummary {
  const attendanceRanking = buildRanking(rows, (row) => row.attendanceTotal)
  const studyRanking = buildRanking(rows, (row) => row.studyTotalHours)
  const overallRanking = buildRanking(rows, (row) => row.overallScore)

  return {
    weekLabel,
    rows,
    attendanceRanking,
    studyRanking,
    overallRanking,
    reportText: buildWeeklyReport({
      weekLabel,
      attendanceRanking,
      studyRanking,
      overallRanking,
    }),
  }
}

export function runWeeklyAggregation(
  participants: Participant[],
  events: ClassifiedEvent[],
  config: WeeklyRunConfig,
): WeeklySummary {
  return summarizeWeeklyRows(config.weekLabel, buildWeeklyRows(participants, events, config))
}

export function weekdayToSheetColumn(day: Weekday, sectionStartColumn: string): string {
  const offset = WEEKDAY_INDEX[day]
  return String.fromCharCode(sectionStartColumn.charCodeAt(0) + offset)
}

function createEmptyRow(participant: Participant): WeeklyMemberRow {
  const exempt = Boolean(participant.exempt)
  const attendance = Object.fromEntries(
    WEEKDAYS.map((day) => [day, exempt ? '-' : 'X']),
  ) as Record<Weekday, AttendanceMark>
  const studyHours = Object.fromEntries(
    WEEKDAYS.map((day) => [day, exempt ? null : 0]),
  ) as Record<Weekday, number | null>

  return {
    name: participant.name,
    exempt,
    attendance,
    attendanceTotal: 0,
    studyHours,
    studyTotalHours: 0,
    overallScore: 0,
  }
}

function finalizeRow(row: WeeklyMemberRow): WeeklyMemberRow {
  const roundedStudyHours = Object.fromEntries(
    WEEKDAYS.map((day) => [day, row.studyHours[day] == null ? null : roundToHalfHour(row.studyHours[day])]),
  ) as Record<Weekday, number | null>
  const attendanceTotal = WEEKDAYS.reduce((count, day) => count + (row.attendance[day] === 'O' ? 1 : 0), 0)
  const studyTotalHours = roundToHalfHour(
    WEEKDAYS.reduce((hours, day) => hours + (roundedStudyHours[day] ?? 0), 0),
  )

  return {
    ...row,
    studyHours: roundedStudyHours,
    attendanceTotal,
    studyTotalHours,
    overallScore: roundScore(attendanceTotal * 2 + studyTotalHours),
  }
}

function buildRanking(rows: WeeklyMemberRow[], valueOf: (row: WeeklyMemberRow) => number): RankingEntry[] {
  const grouped = new Map<number, string[]>()

  for (const row of rows) {
    const value = valueOf(row)
    if (value <= 0) continue
    const current = grouped.get(value) ?? []
    current.push(row.name)
    grouped.set(value, current)
  }

  return Array.from(grouped.entries())
    .sort((a, b) => b[0] - a[0] || a[1][0].localeCompare(b[1][0], 'en'))
    .map(([value, names], index) => ({
      names: [...names].sort((a, b) => a.localeCompare(b, 'en')),
      value,
      rank: index + 1,
    }))
}

function getWeekSlot(isoDateTime: string, weekStartDate: string, timeZone: string): Weekday | null {
  const eventDate = toZonedDateOnly(isoDateTime, timeZone)
  const startDate = parseDateOnly(weekStartDate)
  if (!eventDate || !startDate) return null

  const diffDays = Math.floor((eventDate.getTime() - startDate.getTime()) / 86_400_000)
  if (diffDays < 0 || diffDays >= WEEKDAYS.length) return null

  return WEEKDAYS[diffDays] ?? null
}

function roundToHalfHour(value: number): number {
  return Math.round(value * 2) / 2
}

function roundScore(value: number): number {
  return Math.round(value * 10) / 10
}

function toZonedDateOnly(isoDateTime: string, timeZone: string): Date | null {
  const date = new Date(isoDateTime)
  if (Number.isNaN(date.getTime())) return null

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value
  if (!year || !month || !day) return null

  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
}

function parseDateOnly(ymd: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd)
  if (!match) return null
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
}
