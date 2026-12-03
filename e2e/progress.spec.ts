import { test, expect, seedStorage } from './support/fixtures'
import { CHAPTERS, maxPoints, QUIZZES, THEMES, chapterPoints, chapterUrl, formatPoints, mixedStrategy, seedProgress, type PlayableChapter } from './support/data'
import { cardFor, expectScore, kicker, playChapter } from './support/play'

const saved = (page: import('@playwright/test').Page, key: string) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}') as Record<string, { pick: string; edition: string }>, key)
const chaptersOf = (quizId: string) => CHAPTERS.filter(({ quiz }) => quiz.id === quizId)
const others = (chapter: PlayableChapter) => chaptersOf(chapter.quiz.id).filter((other) => other !== chapter)

test('Human Mind: a false-memory answer saved with the old two steps is asked again as one scored question', async ({ page }) => {
  const chapter = CHAPTERS.find(({ questions }) => questions.some(({ id }) => id === 'hm-lure'))!
  const at = chapter.questions.findIndex(({ id }) => id === 'hm-lure')
  await seedStorage(page, { [chapter.quiz.attemptKey]: { ...seedProgress(chapter, 'correct'), 'hm-lure': { pick: 'most|yes', edition: chapter.quiz.edition } } })
  await page.goto(chapterUrl(chapter))
  await expect(kicker(page)).toContainText(`Question ${at + 1} of ${chapter.questions.length}`)
  await expect(page.getByRole('list', { name: 'Word list' })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Your prediction' })).toHaveCount(0)
  await page.getByRole('button', { name: 'I’ve read them →' }).click()
  await expect(page.getByRole('list', { name: 'Word list' })).toHaveCount(0)
  await page.getByRole('group', { name: 'Your prediction' }).getByRole('button', { name: /No, it wasn’t/ }).click()
  await expect(page.locator('.ch-verdict')).toHaveClass(/is-right/)
  await expect(page.locator('.v-hm-aside')).toContainText('Right: it never appeared')
  expect((await saved(page, chapter.quiz.attemptKey))['hm-lure'].pick).toBe('no')
  await page.getByRole('button', { name: 'Next question →' }).click()
  await expect(kicker(page)).toContainText(`Question ${at + 2} of ${chapter.questions.length}`)
})

test('Human Mind: answers saved for the old line-up (v1) are never carried into the seven new questions', async ({ page }) => {
  const chapter = CHAPTERS.find(({ quiz }) => quiz.id === 'human-mind')!
  const old = Object.fromEntries(['hm-halfstory', 'hm-aistory', 'hm-humble', 'hm-news', 'hm-lure', 'hm-lies', 'hm-brainstorm']
    .map((id) => [id, { pick: id === 'hm-lure' ? 'no' : 'same', edition: 'v1' }]))
  await seedStorage(page, { [chapter.quiz.attemptKey]: old })
  await page.goto('/')
  await expect(page.locator('.quiz-show-hero h1')).toContainText('How easily can your brain fool you?')
  await expect(page.locator('.quiz-show-button')).toHaveText('Play quiz')
  await page.locator('.quiz-show-button').click()
  await expect(kicker(page)).toContainText(`Question 1 of ${chapter.questions.length}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Can you explain a decision you never made?')
  await page.getByRole('group', { name: 'Your prediction' }).getByRole('button', { name: /Most didn’t notice/ }).click()
  await expect(page.locator('.ch-verdict')).toHaveClass(/is-right/)
  const stored = await saved(page, chapter.quiz.attemptKey)
  expect(stored['hm-choiceblind']).toEqual(expect.objectContaining({ pick: 'fooled', edition: 'v2' }))
  expect(stored['hm-lure'].edition).toBe('v1')
})

test('Homepage: the brain quiz is featured once and Life by the numbers sits under The World Around Us', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.quiz-theme[data-theme="human-mind"]')).toHaveCount(0)
  const world = page.locator('.quiz-theme[data-theme="world"]')
  await expect(world.locator('.quiz-theme-title')).toHaveText('The World Around Us')
  await expect(world.locator('.quiz-card')).toHaveCount(1)
  await expect(world.locator('.quiz-card')).toContainText('Life by the numbers')
})

test('Money skills: a card-or-cash answer saved with the old warm-up is asked again as one scored question', async ({ page }) => {
  const chapter = CHAPTERS.find(({ questions }) => questions.some(({ id }) => id === 'mm-cashless'))!
  const at = chapter.questions.findIndex(({ id }) => id === 'mm-cashless')
  const progress = seedProgress(chapter, 'correct')
  await seedStorage(page, { [chapter.quiz.attemptKey]: { ...progress, 'mm-cashless': { pick: 'cashless|yes', edition: chapter.quiz.edition } } })
  await page.goto(chapterUrl(chapter))
  await expect(kicker(page)).toContainText(`Question ${at + 1} of ${chapter.questions.length}`)
  await expect(page.locator('.ch-warmup')).toHaveCount(0)
  await page.getByRole('group', { name: 'Your prediction' }).getByRole('button', { name: /We spend more when paying by card/ }).click()
  await expect(page.locator('.ch-verdict')).toHaveClass(/is-right/)
  expect((await saved(page, chapter.quiz.attemptKey))['mm-cashless'].pick).toBe('cashless')
  await page.getByRole('button', { name: 'Next question →' }).click()
  await expect(kicker(page)).toContainText(`Question ${at + 2} of ${chapter.questions.length}`)
})

for (const target of [{ q: 'mm-wealth', mode: 'challenge' }, { mode: 'results' }] as Record<string, string>[]) {
  test(`Money skills: an old ${target.q ? 'later-question' : 'results'} link replays the card-or-cash question and keeps its reveal`, async ({ page }) => {
    const chapter = CHAPTERS.find(({ questions }) => questions.some(({ id }) => id === 'mm-cashless'))!
    const at = chapter.questions.findIndex(({ id }) => id === 'mm-cashless')
    await seedStorage(page, { [chapter.quiz.attemptKey]: { ...seedProgress(chapter, 'correct'), 'mm-cashless': { pick: 'cashless|yes', edition: chapter.quiz.edition } } })
    await page.goto(chapterUrl(chapter, target))
    await expect(kicker(page)).toContainText(`Question ${at + 1} of ${chapter.questions.length}`)
    await page.getByRole('group', { name: 'Your prediction' }).getByRole('button', { name: /We spend more when paying by card/ }).click()
    await expect(kicker(page)).toContainText(`Question ${at + 1} of ${chapter.questions.length}`)
    await expect(page.locator('.ch-verdict')).toHaveClass(/is-right/)
    await page.getByRole('button', { name: 'Next question →' }).click()
    await expect(kicker(page)).toContainText(`Question ${at + 2} of ${chapter.questions.length}`)
  })
}

for (const chapter of CHAPTERS) {
  const n = chapter.questions.length
  test.describe(chapter.name, () => {
    test('saves answers and resumes after a reload and from the homepage', async ({ page }) => {
      await page.goto(chapterUrl(chapter))
      await playChapter(page, chapter, mixedStrategy, { to: 2, checkLayout: false })
      await expect(kicker(page)).toContainText(`Question 3 of ${n}`)
      const stored = await saved(page, chapter.quiz.attemptKey)
      expect(Object.keys(stored).sort()).toEqual(chapter.questions.slice(0, 2).map(({ id }) => id).sort())
      expect(Object.values(stored).every(({ edition }) => edition === chapter.quiz.edition)).toBe(true)

      await page.reload()
      await expect(kicker(page)).toContainText(`Question 3 of ${n}`)
      await expect(page.locator('.ch-rail button').first()).toHaveAttribute('aria-label', /points$/)

      await page.goto('/')
      const card = await cardFor(page, chapter)
      await expect(card).toContainText('Resume quiz')
      if (await page.locator(`.quiz-theme[data-theme="${chapter.quiz.id}"]`).count()) await expect(card).toContainText(`2 of ${n} answered`)
      await card.click()
      await expect(kicker(page)).toContainText(`Question 3 of ${n}`)
    })

    test('keeps the first prediction when going back to a question', async ({ page }) => {
      await page.goto(chapterUrl(chapter))
      await playChapter(page, chapter, () => 'wrong', { to: 1, checkLayout: false })
      await page.getByRole('button', { name: '← Previous' }).click()
      await expect(kicker(page)).toContainText(`Question 1 of ${n}`)
      await expect(page.locator('.ch-reveal-panel')).toBeVisible()
      await expect(page.locator('.ch-verdict')).not.toHaveClass(/is-right/)
      for (const control of await page.locator('.ch-option, .ch-row input, .ch-sliders input[type="range"]').all()) await expect(control).toBeDisabled()
    })

    test('shows results and replays from the first question', async ({ page }) => {
      const neighbours = others(chapter)
      await seedStorage(page, { [chapter.quiz.attemptKey]: { ...seedProgress(chapter, mixedStrategy), ...Object.assign({}, ...neighbours.map((other) => seedProgress(other, 'correct'))) } })
      await page.goto('/')
      const card = await cardFor(page, chapter)
      await expect(card).toContainText('Play again')
      await card.click()
      await expectScore(page, chapterPoints(chapter, mixedStrategy), maxPoints(chapter.questions))
      await page.getByRole('button', { name: 'Play again' }).click()
      await expect(kicker(page)).toContainText(`Question 1 of ${n}`)
      await expect(page.locator('.ch-reveal-panel')).toHaveCount(0)
      const stored = await saved(page, chapter.quiz.attemptKey)
      for (const { id } of chapter.questions) expect(stored[id], `${id} should be cleared on replay`).toBeUndefined()
      for (const other of neighbours) for (const { id } of other.questions) expect(stored[id], `${id} in another chapter should survive replay`).toBeDefined()
    })

    test('ignores answers saved for an older edition', async ({ page }) => {
      const stale = Object.fromEntries(Object.entries(seedProgress(chapter, 'correct')).map(([id, answer]) => [id, { ...answer, edition: 'old-edition' }]))
      await seedStorage(page, { [chapter.quiz.attemptKey]: stale })
      await page.goto('/')
      await expect(await cardFor(page, chapter)).toContainText(/Not started|Play quiz/)
    })
  })
}

test('progress in one quiz does not affect the others', async ({ page }) => {
  const [first] = CHAPTERS
  await seedStorage(page, { [first.quiz.attemptKey]: seedProgress(first, 'correct') })
  await page.goto('/')
  for (const chapter of CHAPTERS.filter(({ quiz }) => quiz.id !== first.quiz.id)) {
    await expect(await cardFor(page, chapter), chapter.name).toContainText(/Not started|Play quiz/)
  }
  expect(new Set(QUIZZES.map(({ attemptKey }) => attemptKey)).size, 'every quiz needs its own storage key').toBe(QUIZZES.length)
})

for (const quiz of THEMES) {
  const chapters = chaptersOf(quiz.id)
  const points = chapters.reduce((sum, chapter) => sum + chapterPoints(chapter, mixedStrategy), 0)
  const total = chapters.reduce((sum, { questions }) => sum + maxPoints(questions), 0)

  test.describe(`${quiz.id} combined results`, () => {
    test('combines every chapter once all are complete', async ({ page }) => {
      await seedStorage(page, { [quiz.attemptKey]: Object.assign({}, ...chapters.map((chapter) => seedProgress(chapter, mixedStrategy))) })
      await page.goto('/')
      const cta = page.locator(`.quiz-theme[data-theme="${quiz.id}"] .theme-results-cta`)
      await expect(cta).toContainText(`${formatPoints(points)}/${total}`)
      await cta.click()
      await expectScore(page, points, total)
      await expect(page.locator('.theme-breakdown li')).toHaveCount(chapters.length)
      for (const [i, chapter] of chapters.entries()) {
        await expect(page.locator('.theme-breakdown li').nth(i)).toContainText(chapter.chapter.title)
      }
    })

    test('waits for every chapter before showing a combined score', async ({ page }) => {
      await seedStorage(page, { [quiz.attemptKey]: seedProgress(chapters[0], 'correct') })
      await page.goto('/')
      await expect(page.locator(`.quiz-theme[data-theme="${quiz.id}"] .theme-results-cta`)).toHaveCount(0)
      await page.goto(`/#/discover?quiz=${quiz.id}&mode=theme`)
      await expect(page.getByText(`Finish every quiz in ${quiz.title}`)).toBeVisible()
      await expect(page.locator('.ch-score')).toHaveCount(0)
    })

    test('offers the combined results after finishing the last chapter', async ({ page }) => {
      const last = chapters.at(-1)!
      const seeded = Object.assign({}, ...chapters.map((chapter) => seedProgress(chapter, 'correct', chapter === last ? last.questions.length - 1 : undefined)))
      await seedStorage(page, { [quiz.attemptKey]: seeded })
      await page.goto(chapterUrl(last))
      await playChapter(page, last, () => 'correct', { from: last.questions.length - 1 })
      await page.locator('.theme-results-cta').first().click()
      await expectScore(page, total, total)
    })
  })
}

// Regression: Life by the numbers Q4 froze for players whose saved pick came from the question's earlier options.
for (const chapter of CHAPTERS) {
  test(`${chapter.name}: a saved pick the question no longer offers doesn't block answering`, async ({ page }) => {
    const n = chapter.questions.length
    await seedStorage(page, { [chapter.quiz.attemptKey]: Object.fromEntries(chapter.questions.map(({ id }) => [id, { pick: 'retired-option', edition: chapter.quiz.edition }])) })
    await page.goto(chapterUrl(chapter))
    await expect(kicker(page)).toContainText(`Question 1 of ${n}`)
    await playChapter(page, chapter, () => 'correct', { checkLayout: false })
    await expectScore(page, maxPoints(chapter.questions), maxPoints(chapter.questions))
    expect(Object.values(await saved(page, chapter.quiz.attemptKey)).some(({ pick }) => pick === 'retired-option')).toBe(false)
  })
}

test('Life by the numbers Q4: answering works over a pick saved before the question was revised', async ({ page }) => {
  const world = CHAPTERS.find(({ quiz }) => quiz.id === 'world')!
  await seedStorage(page, { [world.quiz.attemptKey]: { ...seedProgress(world, 'correct', 3), 'immigration-crime': { pick: 'Little or none', edition: world.quiz.edition } } })
  await page.goto(chapterUrl(world, { mode: 'challenge' }))
  await expect(kicker(page)).toContainText('Question 4 of 8')
  await page.getByRole('button', { name: /The group that missed out/ }).click()
  await expect(page.locator('.ch-verdict')).toHaveClass(/is-right/)
  await page.getByRole('button', { name: 'Next question →' }).click()
  await expect(kicker(page)).toContainText('Question 5 of 8')
})

test('Housing: a finished run with the retired hs-ratio answer resumes at the new affordability question', async ({ page }) => {
  const housing = CHAPTERS.find(({ chapter }) => chapter.id === 'why-so-expensive')!
  const current = seedProgress(housing, 'correct')
  const { ['hs-affordability']: _, ...rest } = current
  await seedStorage(page, { [housing.quiz.attemptKey]: { ...rest, 'hs-ratio': { pick: '40', edition: housing.quiz.edition } } })
  await page.goto(chapterUrl(housing, { mode: 'challenge' }))
  await expect(kicker(page)).toContainText('Question 5 of 8')
  await page.getByRole('button', { name: /less affordable in Spain but more affordable in Germany/ }).click()
  await expect(page.locator('.ch-verdict')).toHaveClass(/is-right/)
})

test('Housing: an old results link resumes at the new question and still shows its reveal', async ({ page }) => {
  const housing = CHAPTERS.find(({ chapter }) => chapter.id === 'why-so-expensive')!
  const { ['hs-affordability']: _, ...rest } = seedProgress(housing, 'correct')
  await seedStorage(page, { [housing.quiz.attemptKey]: { ...rest, 'hs-ratio': { pick: '40', edition: housing.quiz.edition } } })
  await page.goto(chapterUrl(housing, { mode: 'results' }))
  await expect(kicker(page)).toContainText('Question 5 of 8')
  await page.getByRole('button', { name: /less affordable in Spain but more affordable in Germany/ }).click()
  await expect(page.locator('.ch-verdict')).toHaveClass(/is-right/)
  await expect(page.getByRole('button', { name: 'Since 1980' })).toBeVisible()
  await page.getByRole('button', { name: 'Next question →' }).click()
  await expect(kicker(page)).toContainText('Question 6 of 8')
})

test('Housing: an old hs-ratio link opens the housing chapter', async ({ page }) => {
  const housing = CHAPTERS.find(({ chapter }) => chapter.id === 'why-so-expensive')!
  await page.goto(`/#/discover?quiz=${housing.quiz.id}&q=hs-ratio&mode=challenge`)
  await expect(kicker(page)).toContainText(`Question 1 of ${housing.questions.length}`)
  await expect(page.locator('h1')).toHaveText(housing.questions[0].question)
})

test('Money, ambition & power: answers saved before the November revisions are not moved to other questions', async ({ page }) => {
  const money = CHAPTERS.find(({ chapter }) => chapter.id === 'money-ambition-power')!
  const edition = money.quiz.edition
  const current = seedProgress(money, 'correct')
  const weekIndex = money.questions.findIndex(({ id }) => id === 'mp-week-ideal')
  // A finished run from the previous version: a removed risk question and an unscored week pick.
  const old = { ...current, 'mp-risk-feedback': { pick: 'similar', edition }, 'mp-week-ideal': { pick: '3,2', edition } }
  await seedStorage(page, { [money.quiz.attemptKey]: old })
  await page.goto('/')
  const card = await cardFor(page, money)
  await expect(card).toContainText('Resume quiz')
  await expect(card).toContainText(`${money.questions.length - 1} of ${money.questions.length} answered`)
  await card.click()
  await expect(kicker(page)).toContainText(`Question ${weekIndex + 1} of ${money.questions.length}`)
  await playChapter(page, money, () => 'correct', { from: weekIndex, to: weekIndex + 1, checkLayout: false })
})

test('working week: an untouched calendar counts as 0 days and the question can be answered', async ({ page }) => {
  const money = CHAPTERS.find(({ chapter }) => chapter.id === 'money-ambition-power')!
  const index = money.questions.findIndex(({ id }) => id === 'mp-week-ideal')
  await seedStorage(page, { [money.quiz.attemptKey]: seedProgress(money, 'correct', index) })
  await page.goto(chapterUrl(money, { mode: 'challenge' }))
  await expect(kicker(page)).toContainText(`Question ${index + 1} of ${money.questions.length}`)
  const warm = page.locator('.ch-warmup')
  await expect(warm.getByRole('button', { name: 'Set your weeks' })).toBeDisabled()
  for (const day of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) await warm.getByRole('button', { name: `You: work ${day} morning` }).click()
  await warm.getByRole('button', { name: 'Continue →' }).click()
  await page.getByRole('group', { name: 'Your prediction' }).getByRole('button', { name: /Men wanted to work more than their partner/ }).click()
  await expect(page.locator('.ch-verdict')).toHaveClass(/is-right/)
  const stored = await saved(page, money.quiz.attemptKey)
  expect(stored['mp-week-ideal'].pick).toBe('father-more|2.5,0')
  await page.locator('.challenge-continue').click()
  await expect(kicker(page)).toContainText(`Question ${index + 2} of ${money.questions.length}`)
})

test('Life by the numbers: battle deaths is out of play, a saved answer to it is ignored, and its old link still opens the discovery', async ({ page }) => {
  const world = CHAPTERS.find(({ quiz }) => quiz.id === 'world')!
  expect(world.questions.map(({ id }) => id)).not.toContain('global-danger')
  const edition = world.quiz.edition
  await seedStorage(page, { [world.quiz.attemptKey]: { ...seedProgress(world, 'correct', 5), 'global-danger': { pick: 'They fell by more than half', edition } } })
  await page.goto('/')
  const card = await cardFor(page, world)
  await expect(card).toContainText('Resume quiz')
  await card.click()
  await expect(kicker(page)).toContainText(`Question 6 of ${world.questions.length}`)
  await playChapter(page, world, () => 'correct', { from: 5, checkLayout: false })
  await expectScore(page, world.questions.length, world.questions.length)
  await page.goto('/#/discover?quiz=world&q=global-danger')
  await expect(page.locator('h1')).toHaveText('More armed conflicts were active in 2023. What happened to battle deaths?')
})
