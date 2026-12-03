import type { CSSProperties } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import type { ChapterQuestion } from '../../data/menWomen'
import { CHOICE_BLIND, DEEP_TALK, HALF_STORY, LIE_JUDGMENTS, LIKING, LURE, MERGE_CASE, SLEEP_LIST, SPOTLIGHT } from '../../data/humanMind'
import { useTiming } from './motion'

function Dots({ total, on, cols, label, tone, soft = 0 }: { total: number; on: number; cols: number; label: string; tone: string; soft?: number }) {
  const reduce = useReducedMotion()
  return (
    <div className="v-hm-dots" style={{ '--cols': cols } as CSSProperties} role="img" aria-label={label}>
      {Array.from({ length: total }, (_, i) => (
        <motion.span key={i} className={i < on ? `is-${tone}` : i < on + soft ? 'is-soft' : ''} initial={reduce ? false : { opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }}
          transition={reduce ? { duration: 0 } : { delay: 0.2 + i * 0.01, duration: 0.3 }} />
      ))}
    </div>
  )
}

function Face({ hair, label }: { hair: 'dark' | 'blond'; label: string }) {
  return (
    <svg className={`v-hm-face is-${hair}`} viewBox="0 0 60 72" role="img" aria-label={label}>
      <path className="v-hm-hair" d="M8 40 C6 14 20 6 30 6 C40 6 54 14 52 40 L52 62 L8 62 Z" />
      <ellipse className="v-hm-skin" cx="30" cy="34" rx="15" ry="18" />
      <circle cx="24" cy="32" r="1.6" /><circle cx="36" cy="32" r="1.6" />
      <path d="M24 42 Q30 46 36 42" className="v-hm-mouth" />
    </svg>
  )
}

/** Q1: pick, secret swap, confident reason; then how many swaps were noticed. */
function ChoiceBlindVisual() {
  const t = useTiming()
  const { noticedAtOnce, noticedAtAll, thoughtTheydNotice } = CHOICE_BLIND
  return (
    <div className="v-hm-swap">
      <ol className="v-hm-steps" aria-label="Illustration of the experiment">
        <motion.li initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={t(0.1, 0.5)}>
          <span className="v-kicker">1 · You pick</span>
          <span className="v-hm-pair-faces"><span className="is-picked"><Face hair="blond" label="Face with blond hair, chosen" /></span><span><Face hair="dark" label="Face with dark hair, rejected" /></span></span>
        </motion.li>
        <motion.li initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={t(0.7, 0.5)}>
          <span className="v-kicker">2 · Secret swap</span>
          <span className="v-hm-pair-faces"><motion.span className="is-handed" initial={{ rotateY: 90 }} animate={{ rotateY: 0 }} transition={t(1, 0.6)}><Face hair="dark" label="The rejected face, handed over" /></motion.span></span>
        </motion.li>
        <motion.li initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={t(1.5, 0.5)}>
          <span className="v-kicker">3 · “Why her?”</span>
          <span className="v-hm-bubble">“I chose her because I love her dark hair.”</span>
          <small className="v-hm-aside">The face they picked was blond.</small>
        </motion.li>
      </ol>
      <p className="v-note">Illustration: an example of the kind of reason the paper describes, not a participant’s words.</p>
      <p className="v-kicker">Of every 100 swaps</p>
      <Dots total={100} on={noticedAtOnce} soft={noticedAtAll - noticedAtOnce} cols={20} tone="violet" label={`${noticedAtOnce} of every 100 swaps were noticed on the spot, and at most ${noticedAtAll} counting later suspicions.`} />
      <ul className="v-hm-key">
        <li><i className="is-violet" /> Noticed on the spot <strong>{noticedAtOnce}</strong></li>
        <li><i className="is-soft" /> Suspected later <strong>up to {noticedAtAll - noticedAtOnce}</strong></li>
        <li><i /> Never noticed <strong>{100 - noticedAtAll}+</strong></li>
      </ul>
      <p className="v-hm-aside"><strong>{thoughtTheydNotice}%</strong> of people who missed every swap were sure they would have noticed one.</p>
    </div>
  )
}

function Scale({ rows, min, max, label }: { rows: readonly { label: string; value: number; tone: string; text: string }[]; min: number; max: number; label: string }) {
  const t = useTiming()
  const at = (v: number) => `${((v - min) / (max - min)) * 100}%`
  return (
    <ul className="v-hm-scale" aria-label={label}>
      {rows.map(({ label: name, value, tone, text }, i) => (
        <li key={name}>
          <span>{name}</span>
          <span className="v-hm-scale-track" aria-hidden="true"><motion.i className={`is-${tone}`} initial={{ width: 0 }} animate={{ width: at(value) }} transition={t(0.3 + i * 0.4, 0.9)} /></span>
          <strong>{text}</strong>
        </li>
      ))}
    </ul>
  )
}

/** Q2: how much people liked their partner, and how much they thought they were liked. */
function LikingVisual() {
  return (
    <div className="v-hm-liking">
      <p className="v-kicker">After a first conversation, on a scale of 1 to {LIKING.scale}</p>
      <Scale min={1} max={LIKING.scale} label="Liking ratings" rows={[
        { label: 'How much people liked their partner', value: LIKING.liked, tone: 'violet', text: LIKING.liked.toFixed(2) },
        { label: 'How much they thought their partner liked them', value: LIKING.thought, tone: 'soft', text: LIKING.thought.toFixed(2) },
      ]} />
      <p className="v-hm-aside">Each of us is the partner in someone else’s conversation, so on average both numbers should match. The gap is the misjudgment: <strong>you’re liked more than you think</strong>.</p>
      <p className="v-note">Boothby et al. (2018), first study. Bars start at 1, the lowest rating.</p>
    </div>
  )
}

/** Q4: two kinds of openers, then where people's preference moved after trying both. */
function DeepTalkVisual() {
  const t = useTiming()
  const { shallow, deep, preference, overestimate } = DEEP_TALK
  const at = (v: number) => `${((v + 5) / 10) * 100}%`
  return (
    <div className="v-hm-talk">
      <div className="v-hm-openers">
        <figure><figcaption>Small talk</figcaption>{shallow.map((q) => <p key={q}>“{q}”</p>)}</figure>
        <figure className="is-deep"><figcaption>Deep talk</figcaption>{deep.map((q) => <p key={q}>“{q}”</p>)}</figure>
      </div>
      <p className="v-kicker">Which conversation would you prefer? ({preference.people} people who had both)</p>
      <div className="v-hm-dial" role="img" aria-label={`Before talking, people leaned ${Math.abs(preference.before)} points towards small talk on a −5 to +5 scale; afterwards they leaned ${preference.after} towards deep talk.`}>
        <span className="v-hm-dial-track" aria-hidden="true"><b /></span>
        <span className="v-hm-dial-mark is-before" style={{ left: at(preference.before) }}>Before <strong>{Math.abs(preference.before).toFixed(2)}</strong> towards small talk</span>
        <motion.span className="v-hm-dial-mark is-after" initial={{ left: at(preference.before), opacity: 0 }} animate={{ left: at(preference.after), opacity: 1 }} transition={t(0.8, 1.2)}>After <strong>{preference.after.toFixed(2)}</strong> towards deep talk</motion.span>
        <span className="v-hm-dial-ends" aria-hidden="true"><span>−5 Small talk</span><span>Deep talk +5</span></span>
      </div>
      <p className="v-hm-aside">People overestimated the awkwardness of deep talk about <strong>{Math.round(overestimate.deep / overestimate.shallow)} times</strong> as much as small talk.</p>
      <p className="v-note">Openers from the study’s question lists. Preference from Experiment 6a; awkwardness from Experiment 2 (effect sizes {overestimate.deep} vs {overestimate.shallow}).</p>
    </div>
  )
}

/** Q5: overall accuracy beside a coin flip, then truths against lies. */
function LieDetectVisual() {
  const t = useTiming()
  const { overall, truths, lies, documents } = LIE_JUDGMENTS
  const x = (v: number) => 4 + (v / 100) * 312
  return (
    <div className="v-hm-lies">
      <svg className="v-hm-track" viewBox="0 0 320 72" role="img" aria-label={`People were right ${overall}% of the time; guessing gives 50%.`}>
        <line x1={4} x2={316} y1={34} y2={34} className="v-hm-axis" />
        <text x={x(50)} y={16} className="v-hm-label" textAnchor="end">Coin flip 50%</text>
        <circle cx={x(50)} cy={34} r={7} className="v-hm-coin" />
        <motion.g initial={{ x: x(50) - x(overall), opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={t(0.4, 1)}>
          <circle cx={x(overall)} cy={34} r={7} className="v-hm-people" />
          <text x={x(overall)} y={16} className="v-hm-label is-people" textAnchor="start" dx={4}>People {overall}%</text>
        </motion.g>
        <text x={4} y={64} className="v-hm-label">0%</text>
        <text x={316} y={64} className="v-hm-label" textAnchor="end">100%</text>
      </svg>
      <p className="v-kicker">Judged correctly, out of 20</p>
      <ul className="v-hm-rows" aria-label="Share of truths and lies judged correctly">
        {[{ label: 'Truths', value: truths, tone: 'sage' }, { label: 'Lies', value: lies, tone: 'violet' }].map(({ label, value, tone }) => (
          <li key={label}>
            <span>{label}</span>
            <Dots total={20} on={Math.round(value / 5)} cols={20} tone={tone} label={`${label}: ${value}% judged correctly`} />
            <strong>{value}%</strong>
          </li>
        ))}
      </ul>
      <p className="v-hm-aside">We lean towards believing people, so truths are easier to call than lies.</p>
      <p className="v-note">Averages across {documents} research documents. Dots are rounded to the nearest 5%.</p>
    </div>
  )
}

/** Q6: the share of the room wearers expected to notice, and the share who did. */
function SpotlightVisual() {
  const { embarrassing: e } = SPOTLIGHT
  return (
    <div className="v-hm-spot">
      <p className="v-kicker">Out of every 100 people in the room</p>
      <ul className="v-hm-rows is-stacked" aria-label="Expected and actual share of observers who could name the T-shirt">
        <li><span>Wearers expected</span><Dots total={100} on={e.expected} cols={25} tone="soft" label={`Wearers expected ${e.expected}% to notice`} /><strong>{e.expected}%</strong></li>
        <li><span>Could actually name it</span><Dots total={100} on={e.actual} cols={25} tone="violet" label={`${e.actual}% could name who was on the shirt`} /><strong>{e.actual}%</strong></li>
      </ul>
      <p className="v-hm-aside">Half as many people noticed as the wearers feared, and noticing a shirt isn’t the same as judging the person in it.</p>
      <p className="v-note">Gilovich, Medvec &amp; Savitsky (2000), Study 1: {SPOTLIGHT.wearers} wearers, {SPOTLIGHT.observers} observers.</p>
    </div>
  )
}

/** Q7: the same feeling of being informed, with three arguments never seen. */
function HalfStoryVisual() {
  const t = useTiming()
  const page = (lines: readonly ('merge' | 'separate' | 'neutral' | 'missing')[], title: string, delay: number) => (
    <figure className="v-hm-page">
      <figcaption>{title}</figcaption>
      <div className="v-hm-sheet" aria-hidden="true">
        {lines.map((kind, i) => <motion.i key={i} className={`is-${kind}`} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={t(delay + i * 0.08, 0.4)} />)}
      </div>
      <p className="v-hm-meter-label">Felt informed</p>
      <span className="v-hm-meter" aria-hidden="true"><motion.i initial={{ width: 0 }} animate={{ width: '78%' }} transition={t(delay + 0.7, 1)} /></span>
    </figure>
  )
  return (
    <div className="v-hm-half">
      <div className="v-hm-pages" role="img" aria-label="People who read all seven points and people who read only four felt equally well informed: a difference of 0.00 on the study's scale.">
        {page(['merge', 'merge', 'merge', 'neutral', 'separate', 'separate', 'separate'], 'Read both sides', 0.1)}
        {page(['merge', 'merge', 'merge', 'neutral', 'missing', 'missing', 'missing'], 'Read one side', 0.35)}
      </div>
      <p className="v-hm-headline"><span className="v-big">0.00</span> difference in how informed they felt <small>95% CI {HALF_STORY.adequacy.low.toFixed(2)} to +{HALF_STORY.adequacy.high.toFixed(2)}</small></p>
      <p className="v-kicker">What the pro-merger readers never saw</p>
      <ul className="v-hm-unseen">
        {MERGE_CASE.separate.map((line, i) => <motion.li key={line} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={t(1.6 + i * 0.25, 0.4)}>{line}</motion.li>)}
      </ul>
      <p className="v-kicker">Average guess of how many people would agree with them</p>
      <ul className="v-hm-agree">
        {HALF_STORY.agree.map(({ id, label, share }, i) => (
          <li key={id}>
            <span>{label}</span>
            <span className="v-hm-line" aria-hidden="true"><b style={{ left: '50%' }} /><motion.i initial={{ left: '50%' }} animate={{ left: `${share}%` }} transition={t(2.2 + i * 0.15, 0.8)} /></span>
            <strong>{share}%</strong>
          </li>
        ))}
      </ul>
      <p className="v-note">The bars and “felt informed” levels are illustrations; the numbers are the study’s. The tick marks 50%.</p>
    </div>
  )
}

function LureVisual({ pick }: { pick?: string }) {
  const t = useTiming()
  const rows = [
    { label: 'Words on the list', value: LURE.hits, tone: 'ink' },
    { label: '“Sleep”-type words, never shown', value: LURE.lure, tone: 'violet' },
    { label: 'Unrelated words, never shown', value: LURE.unrelated, tone: 'sage' },
  ]
  return (
    <div className="v-hm-lure">
      <div className="v-hm-cloud" aria-hidden="true">
        {SLEEP_LIST.map((word, i) => <span key={word} style={{ '--i': i } as CSSProperties}>{word}</span>)}
        <motion.strong initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={t(0.6, 0.9)}>sleep</motion.strong>
      </div>
      {pick && <p className="v-hm-aside">{pick === 'yes' ? 'You said “sleep” was there. It wasn’t, but people in the study made the same mistake for 84% of words like it.' : 'You said “sleep” wasn’t there. Right: it never appeared, though people in the study said they’d seen 84% of words like it.'}</p>}
      <p className="v-kicker">Said “I saw it”, out of 20</p>
      <ul className="v-hm-rows" aria-label="Share of words people said they had seen">
        {rows.map(({ label, value, tone }) => (
          <li key={label}>
            <span>{label}</span>
            <Dots total={20} on={Math.round(value / 5)} cols={20} tone={tone} label={`${label}: ${value}%`} />
            <strong>{value}%</strong>
          </li>
        ))}
      </ul>
      <p className="v-note">Bayoud, Pierce &amp; Gallo (2026), first experiment. Dots are rounded to the nearest 5%.</p>
    </div>
  )
}

export function MindVisual({ question, pick }: { question: ChapterQuestion; pick?: string }) {
  switch (question.visual) {
    case 'choiceblind': return <ChoiceBlindVisual />
    case 'liking': return <LikingVisual />
    case 'lure': return <LureVisual pick={pick} />
    case 'deeptalk': return <DeepTalkVisual />
    case 'liedetect': return <LieDetectVisual />
    case 'spotlight': return <SpotlightVisual />
    case 'halfstory': return <HalfStoryVisual />
    default: return null
  }
}
