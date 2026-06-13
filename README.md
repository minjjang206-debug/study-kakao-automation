# Study Kakao Weekly Automation

Public-safe automation core for a KakaoTalk-based study room that tracks photo verifications, updates a weekly spreadsheet, and generates a ranking summary.

This repository is intentionally split into:

- a fully open-source core for weekly aggregation and report generation
- adapter boundaries for desktop capture, image classification, and sheet publishing
- sample data only, with no private chat logs or account credentials

## What it does

- Aggregates weekly photo-verification events by participant
- Separates `wake/workout` verification from `study` verification
- Rolls attendance into a spreadsheet-friendly weekly layout
- Calculates the current score rule: `attendanceCount * 2 + studyHours`
- Produces a Kakao-style weekly summary message

## Why the adapters are split

Public repositories should not contain:

- private KakaoTalk conversation exports
- account cookies or login tokens
- tightly coupled desktop automation logic that depends on one private machine

So this project exposes interfaces for:

- `KakaoCaptureAdapter`
- `ImageClassificationAdapter`
- `WeeklyPublisher`

You can implement those locally without publishing personal data.

## Current spreadsheet layout

- `A`: participant name
- `B:H`: wake/workout verification marks by weekday
- `I`: weekly attendance total
- `J:P`: study hours by weekday
- `Q`: weekly study total hours

## Quick start

```bash
npm install
npm run demo
npm run test
npm run type-check
```

## Demo output

`npm run demo` prints:

- a weekly summary message
- a few sample sheet cell updates

## Repository structure

```text
src/
  adapters.ts
  demo.ts
  index.ts
  report.ts
  sheet.ts
  types.ts
  weekly.ts
  weekly.test.ts
```

## Roadmap

1. Add a real desktop capture adapter for KakaoTalk PC
2. Add an image-classification adapter for study-time extraction
3. Add a Google Sheets publisher
4. Add de-duplication for repeated image uploads
5. Add a weekly scheduler for unattended runs

## Safety note

This repository demonstrates the automation core and integration boundaries. Anyone using desktop automation against KakaoTalk should review platform policies and keep private account/session details out of the repository.
