import { describe, expect, it } from 'vitest'
import { buildSheetUpdates } from './sheet.ts'
import type { ClassifiedEvent, Participant } from './types.ts'
import { runWeeklyAggregation } from './weekly.ts'

describe('weekly aggregation', () => {
  it('converts classified events into scores and rankings', () => {
    const participants: Participant[] = [
      { name: 'Alex' },
      { name: 'JQ' },
      { name: 'Coach', exempt: true },
    ]

    const events: ClassifiedEvent[] = [
      event('1', 'Alex', '2026-03-24T06:30:00+09:00', 'wake_or_workout'),
      event('2', 'Alex', '2026-03-25T06:30:00+09:00', 'wake_or_workout'),
      event('3', 'Alex', '2026-03-25T22:10:00+09:00', 'study', 120),
      event('4', 'Alex', '2026-03-26T22:10:00+09:00', 'study', 60),
      event('5', 'JQ', '2026-03-24T07:00:00+09:00', 'wake_or_workout'),
      event('6', 'JQ', '2026-03-24T23:00:00+09:00', 'study', 90),
      event('7', 'JQ', '2026-03-25T23:30:00+09:00', 'study', 30),
      event('8', 'JQ', '2026-03-25T23:45:00+09:00', 'study', 45),
    ]

    const summary = runWeeklyAggregation(participants, events, {
      weekLabel: '2026.03.24-03.30',
      weekStartDate: '2026-03-24',
    })

    expect(summary.rows[0]?.attendanceTotal).toBe(2)
    expect(summary.rows[0]?.studyTotalHours).toBe(3)
    expect(summary.rows[0]?.overallScore).toBe(7)

    expect(summary.rows[1]?.attendanceTotal).toBe(1)
    expect(summary.rows[1]?.studyTotalHours).toBe(3)
    expect(summary.rows[1]?.overallScore).toBe(5)

    expect(summary.reportText).toContain('Wake/Workout Verification')
    expect(summary.reportText).toContain('Alex - 2 times')
    expect(summary.reportText).toContain('Alex - 7 pts')
  })

  it('maps values into the spreadsheet layout', () => {
    const participants: Participant[] = [{ name: 'Alex' }]
    const events: ClassifiedEvent[] = [
      event('1', 'Alex', '2026-03-24T06:30:00+09:00', 'wake_or_workout'),
      event('2', 'Alex', '2026-03-24T22:10:00+09:00', 'study', 120),
    ]

    const summary = runWeeklyAggregation(participants, events, {
      weekLabel: '2026.03.24-03.30',
      weekStartDate: '2026-03-24',
    })
    const updates = buildSheetUpdates(summary)

    expect(updates).toContainEqual({ a1: '2026.03.24-03.30!B5', value: 'O' })
    expect(updates).toContainEqual({ a1: '2026.03.24-03.30!I5', value: 1 })
    expect(updates).toContainEqual({ a1: '2026.03.24-03.30!J5', value: 2 })
    expect(updates).toContainEqual({ a1: '2026.03.24-03.30!Q5', value: 2 })
  })
})

function event(
  messageId: string,
  nickname: string,
  capturedAt: string,
  kind: ClassifiedEvent['kind'],
  studyMinutes?: number,
): ClassifiedEvent {
  return {
    messageId,
    nickname,
    capturedAt,
    imagePath: `captures/${messageId}.png`,
    kind,
    confidence: 0.95,
    studyMinutes,
  }
}
