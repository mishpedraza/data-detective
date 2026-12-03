import { test, seedStorage } from './support/fixtures'
import { CHAPTERS, maxPoints, chapterUrl, mixedStrategy, seedProgress, type Strategy } from './support/data'
import { cardFor, expectScore, playChapter } from './support/play'
import { expect, expectNoHorizontalOverflow } from './support/fixtures'

// One run per chapter and strategy, on desktop and mobile. New chapters and questions are picked up from the quiz registry.
const STRATEGIES: [string, (i: number) => Strategy][] = [
  ['all correct', () => 'correct'],
  ['all wrong', () => 'wrong'],
  ['mixed correct, wrong and partial', mixedStrategy],
]

for (const chapter of CHAPTERS) {
  test.describe(`${chapter.name} (${chapter.questions.length} questions)`, () => {
    for (const [label, strategy] of STRATEGIES) {
      test(`plays through ${label}`, async ({ page }) => {
        await page.goto(chapterUrl(chapter))
        const points = await playChapter(page, chapter, strategy)
        if (label === 'all correct') expect(points, 'a perfect run should score every point').toBe(maxPoints(chapter.questions))
        await expectScore(page, points, maxPoints(chapter.questions))
        await expect(page.locator('.ch-tally li')).toHaveCount(chapter.questions.length)
        await expectNoHorizontalOverflow(page, `on ${chapter.name} results`)
      })
    }
  })
}

// Life by the numbers names the quiz in its header; the other quizzes keep each question's topic.
for (const chapter of CHAPTERS) {
  test(`${chapter.name}: the question header shows the right label`, async ({ page }) => {
    const n = chapter.questions.length
    const label = (i: number) => `Question ${i + 1} of ${n} · ${chapter.quiz.titleInHeader ? chapter.chapter.title : chapter.questions[i].short}`
    await page.goto(chapterUrl(chapter))
    await expect(page.locator('.discovery-kicker')).toHaveText(label(0))
    await seedStorage(page, { [chapter.quiz.attemptKey]: seedProgress(chapter, 'correct', n - 1) })
    await page.goto('/')
    await (await cardFor(page, chapter)).click()
    await expect(page.locator('.discovery-kicker')).toHaveText(label(n - 1))
  })
}
