import { buildSheetUpdates } from './sheet.ts'
import type { ClassifiedEvent, Participant } from './types.ts'
import { runWeeklyAggregation } from './weekly.ts'

const participants: Participant[] = [
  { name: 'Alex' },
  { name: 'Mina' },
  { name: 'Rina' },
  { name: 'JQ' },
  { name: 'Coach' },
]

const events: ClassifiedEvent[] = [
  event('1', 'Alex', '2026-03-24T06:30:00+09:00', 'wake_or_workout'),
  event('2', 'Alex', '2026-03-25T21:00:00+09:00', 'study', 120),
  event('3', 'Alex', '2026-03-27T22:10:00+09:00', 'study', 60),
  event('4', 'Mina', '2026-03-24T07:20:00+09:00', 'wake_or_workout'),
  event('5', 'Mina', '2026-03-25T07:10:00+09:00', 'wake_or_workout'),
  event('6', 'Mina', '2026-03-28T20:30:00+09:00', 'study', 180),
  event('7', 'Rina', '2026-03-26T22:40:00+09:00', 'study', 240),
  event('8', 'JQ', '2026-03-24T06:10:00+09:00', 'wake_or_workout'),
  event('9', 'JQ', '2026-03-25T06:10:00+09:00', 'wake_or_workout'),
  event('10', 'JQ', '2026-03-26T06:10:00+09:00', 'wake_or_workout'),
]

const summary = runWeeklyAggregation(participants, events, {
  weekLabel: '2026.03.24-03.30',
  weekStartDate: '2026-03-24',
})

const updates = buildSheetUpdates(summary)

console.log(summary.reportText)
console.log('')
console.log('Sample cell updates:')
for (const update of updates.slice(0, 10)) {
  console.log(`${update.a1} = ${update.value}`)
}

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
