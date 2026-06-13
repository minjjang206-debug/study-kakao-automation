import { buildSheetUpdates } from './sheet.ts'
import type { CapturedMessage, ClassifiedEvent, Participant, SheetCellUpdate, WeeklyRunConfig, WeeklySummary } from './types.ts'
import { runWeeklyAggregation } from './weekly.ts'

export interface KakaoCaptureAdapter {
  captureWeek(config: WeeklyRunConfig): Promise<CapturedMessage[]>
}

export interface ImageClassificationAdapter {
  classify(messages: CapturedMessage[], config: WeeklyRunConfig): Promise<ClassifiedEvent[]>
}

export interface WeeklyPublisher {
  publish(summary: WeeklySummary, updates: SheetCellUpdate[], config: WeeklyRunConfig): Promise<void>
}

export async function runAutomationPipeline(
  participants: Participant[],
  config: WeeklyRunConfig,
  captureAdapter: KakaoCaptureAdapter,
  classificationAdapter: ImageClassificationAdapter,
  publisher: WeeklyPublisher,
): Promise<WeeklySummary> {
  const capturedMessages = await captureAdapter.captureWeek(config)
  const classifiedEvents = await classificationAdapter.classify(capturedMessages, config)
  const summary = runWeeklyAggregation(participants, classifiedEvents, config)
  const updates = buildSheetUpdates(summary, { tabName: config.weekLabel })

  await publisher.publish(summary, updates, config)
  return summary
}

export class NotImplementedKakaoCaptureAdapter implements KakaoCaptureAdapter {
  async captureWeek(): Promise<CapturedMessage[]> {
    throw new Error('Kakao capture adapter is not wired yet.')
  }
}

export class NotImplementedImageClassificationAdapter implements ImageClassificationAdapter {
  async classify(): Promise<ClassifiedEvent[]> {
    throw new Error('Image classification adapter is not wired yet.')
  }
}

export class ConsolePreviewPublisher implements WeeklyPublisher {
  async publish(summary: WeeklySummary): Promise<void> {
    console.log(summary.reportText)
  }
}
