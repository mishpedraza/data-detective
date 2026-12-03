import { test } from 'node:test'
import assert from 'node:assert/strict'
import { quizById, quizQuestions } from '../src/data/quizzes'
import { CHOICE_BLIND, DEEP_TALK, HALF_STORY, LIE_JUDGMENTS, LIES, LIKING, LURE, MIND_QUESTIONS, SLEEP_LIST, SPOTLIGHT } from '../src/data/humanMind'
import { CHAPTER_QUESTIONS } from '../src/data/chapterQuestions'
import { chapterAnswers, scoreQuestion } from '../src/lib/chapterScore'

test('The Human Mind plays "How easily can your brain fool you?" as one chapter', () => {
  const quiz = quizById('human-mind')!
  assert.equal(quiz.title, 'The Human Mind')
  assert.equal(quiz.format, 'chapter')
  assert.equal(quiz.chapters[0].title, 'How easily can your brain fool you?')
  assert.deepEqual(quizQuestions(quiz).map(({ id }) => id), MIND_QUESTIONS.map(({ id }) => id))
  for (const question of MIND_QUESTIONS) {
    assert.equal(CHAPTER_QUESTIONS[question.id], question)
    for (const { url } of [question.evidence!, ...(question.evidence!.more ?? [])]) assert.match(url, /^https:\/\/doi\.org\//)
    if (question.kind === 'choice') assert.ok(question.options.some(({ id }) => id === question.answer), question.id)
  }
})

test('seven questions in the approved order, each one scored prediction', () => {
  assert.deepEqual(MIND_QUESTIONS.map(({ id }) => id), ['hm-choiceblind', 'hm-liking', 'hm-lure', 'hm-deeptalk', 'hm-liedetect', 'hm-spotlight', 'hm-halfstory'])
  assert.deepEqual(MIND_QUESTIONS.map((q) => q.kind === 'choice' && q.answer), ['fooled', 'under', 'no', 'less', 'fifty', 'half', 'same'])
  for (const q of MIND_QUESTIONS) {
    assert.ok(q.kind === 'choice' && !q.warmup, q.id)
    assert.equal(q.options.length, q.id === 'hm-lure' ? 2 : 3, q.id)
    for (const { id } of q.options) assert.equal(scoreQuestion(q, id), id === q.answer ? 1 : 0)
  }
  assert.equal(MIND_QUESTIONS.at(-1)!.question, 'Do we realize when we’re missing half the story?')
})

test('the new edition never scores answers saved for the old line-up', () => {
  const quiz = quizById('human-mind')!
  assert.equal(quiz.edition, 'v2')
  assert.equal(quiz.attemptKey, 'data-detective.quiz.human-mind.v1')
  const half = MIND_QUESTIONS.find(({ id }) => id === 'hm-halfstory')!
  assert.equal(scoreQuestion(half, 'same|merge'), undefined)
  const answers = chapterAnswers({ 'hm-halfstory': { pick: 'same', edition: 'v1' }, 'hm-lure': { pick: 'no', edition: 'v1' } }, MIND_QUESTIONS, quiz.edition)
  assert.deepEqual(answers, [])
})

test('Q3 false memory: read the list, then one scored recognition question', () => {
  const lure = MIND_QUESTIONS.find(({ id }) => id === 'hm-lure')!
  assert.ok(lure.kind === 'choice' && !lure.warmup)
  assert.equal(lure.study?.words, SLEEP_LIST)
  assert.equal(scoreQuestion(lure, 'no'), 1)
  assert.equal(scoreQuestion(lure, 'yes'), 0)
  // Answers saved with the old two-step version are asked again.
  assert.equal(scoreQuestion(lure, 'most|yes'), undefined)
  assert.equal(lure.finding, 'A memory can feel real without being accurate.')
  assert.deepEqual(lure.deeper?.points.map(({ lead }) => lead), ['Certainty', 'Eyewitnesses', 'Conversations', 'Lists aren’t life events'])
  assert.deepEqual(lure.evidence!.more!.map(({ url }) => url).slice(-4), ['https://doi.org/10.1177/1529100616686966', 'https://doi.org/10.1101/lm.94705', 'https://doi.org/10.1111/cogs.13271', 'https://doi.org/10.1080/09658211.2016.1260747'])
  assert.match(JSON.stringify(lure.deeper), /4\.7%.*30%.*23%/)
  assert.match(lure.evidence!.method, /40% of free recalls.*55%/)
})

test('Human Mind figures match the audited sources', () => {
  assert.deepEqual([CHOICE_BLIND.people, CHOICE_BLIND.swapped, CHOICE_BLIND.noticedAtOnce, CHOICE_BLIND.noticedAtAll, CHOICE_BLIND.thoughtTheydNotice], [120, 354, 13, 26, 84])
  assert.equal(Math.round((46 / 354) * 100), CHOICE_BLIND.noticedAtOnce)
  assert.deepEqual([LIKING.liked, LIKING.thought], [5.82, 5.17])
  assert.deepEqual([DEEP_TALK.overestimate.deep, DEEP_TALK.overestimate.shallow, DEEP_TALK.preference.before, DEEP_TALK.preference.after], [2.23, 0.55, -1.56, 0.88])
  assert.deepEqual([LIE_JUDGMENTS.documents, LIE_JUDGMENTS.judges, LIE_JUDGMENTS.overall, LIE_JUDGMENTS.truths, LIE_JUDGMENTS.lies], [206, 24_483, 54, 61, 47])
  assert.equal(LIES.human, 46.47)
  assert.deepEqual([SPOTLIGHT.embarrassing.expected, SPOTLIGHT.embarrassing.actual, SPOTLIGHT.flattering.expected, SPOTLIGHT.flattering.actual], [46, 23, 48, 8])
  assert.equal(SPOTLIGHT.embarrassing.actual * 2, SPOTLIGHT.embarrassing.expected)
  assert.deepEqual([LURE.hits, LURE.lure], [86, 84])
  assert.equal(SLEEP_LIST.length, 15)
  assert.ok(!SLEEP_LIST.includes('sleep' as never))
  assert.equal(HALF_STORY.people, 1261)
})

test('reveals state the figures shown in their visuals', () => {
  const text = (id: string) => JSON.stringify(MIND_QUESTIONS.find((q) => q.id === id))
  assert.match(text('hm-choiceblind'), /13%.*26%/)
  assert.match(text('hm-liedetect'), /54%.*61%.*47%/)
  assert.match(text('hm-spotlight'), /46%.*23%/)
  assert.match(text('hm-choiceblind'), /not participants’ words/)
})
