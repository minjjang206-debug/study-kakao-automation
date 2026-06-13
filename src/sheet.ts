import { WEEKDAYS, type SheetCellUpdate, type WeeklySummary } from './types.ts'
import { weekdayToSheetColumn } from './weekly.ts'

export interface SheetLayoutOptions {
  memberStartRow?: number
  tabName?: string
}

export function buildSheetUpdates(
  summary: WeeklySummary,
  options: SheetLayoutOptions = {},
): SheetCellUpdate[] {
  const memberStartRow = options.memberStartRow ?? 5
  const tabName = options.tabName ?? summary.weekLabel
  const updates: SheetCellUpdate[] = []

  summary.rows.forEach((row, index) => {
    const sheetRow = memberStartRow + index

    updates.push({ a1: `${tabName}!A${sheetRow}`, value: row.name })

    for (const day of WEEKDAYS) {
      updates.push({
        a1: `${tabName}!${weekdayToSheetColumn(day, 'B')}${sheetRow}`,
        value: row.attendance[day],
      })
      updates.push({
        a1: `${tabName}!${weekdayToSheetColumn(day, 'J')}${sheetRow}`,
        value: row.studyHours[day] ?? '-',
      })
    }

    updates.push({ a1: `${tabName}!I${sheetRow}`, value: row.attendanceTotal })
    updates.push({ a1: `${tabName}!Q${sheetRow}`, value: row.studyTotalHours })
  })

  return updates
}
