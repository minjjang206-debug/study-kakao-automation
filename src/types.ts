export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const

export type Weekday = (typeof WEEKDAYS)[number]
export type AttendanceMark = 'O' | 'X' | '-'
export type VerificationKind = 'wake_or_workout' | 'study' | 'unknown'

export interface Participant {
  name: string
  exempt?: boolean
}

export interface CapturedMessage {
  messageId: string
  nickname: string
  capturedAt: string
  imagePath: string
  textHint?: string
}

export interface ClassifiedEvent extends CapturedMessage {
  kind: VerificationKind
  confidence: number
  studyMinutes?: number
  rejectedReason?: string
}

export interface WeeklyMemberRow {
  name: string
  exempt: boolean
  attendance: Record<Weekday, AttendanceMark>
  attendanceTotal: number
  studyHours: Record<Weekday, number | null>
  studyTotalHours: number
  overallScore: number
}

export interface RankingEntry {
  names: string[]
  value: number
  rank: number
}

export interface WeeklySummary {
  weekLabel: string
  rows: WeeklyMemberRow[]
  attendanceRanking: RankingEntry[]
  studyRanking: RankingEntry[]
  overallRanking: RankingEntry[]
  reportText: string
}

export interface WeeklyRunConfig {
  weekLabel: string
  weekStartDate: string
  timeZone?: string
}

export interface SheetCellUpdate {
  a1: string
  value: string | number
}
