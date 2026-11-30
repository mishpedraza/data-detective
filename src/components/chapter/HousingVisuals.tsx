import { useState, type CSSProperties } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import type { ChapterQuestion } from '../../data/menWomen'
import { AFFORDABILITY, AIRBNB, BURDEN, CHAIN, PERMITS, SHORTFALL, STARTS, VACANT } from '../../data/housing'
import { parseEstimate } from '../../lib/chapterScore'
import { useTiming } from './motion'

function Grid({ total, on, cols, label, tone = 'on', deep = on }: { total: number; on: number; cols: number; label: string; tone?: string; deep?: number }) {
  const reduce = useReducedMotion()
  return (
    <div className="v-hs-grid" style={{ '--cols': cols } as CSSProperties} role="img" aria-label={label}>
      {Array.from({ length: total }, (_, i) => (
        <motion.span key={i} className={`v-hs-cell ${i < deep ? `is-${tone}` : i < on ? 'is-soft' : ''}`} initial={reduce ? false : { opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }}
          transition={reduce ? { duration: 0 } : { delay: 0.15 + i * 0.012, duration: 0.25 }} />
      ))}
    </div>
  )
}

const STEPS = ['New home near the centre', 'Their old flat', 'Someone else’s old flat', 'Further out, cheaper areas'] as const

/** Q1: an illustrative chain of moves, then the measured vacancies. */
function ChainVisual() {
  const t = useTiming()
  return (
    <div className="v-hs-chain">
      <p className="v-kicker">How one move frees another (illustration)</p>
      <ol className="v-hs-steps">
        {STEPS.map((step, i) => (
          <motion.li key={step} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={t(0.2 + i * 0.35, 0.4)}>
            <span className="v-hs-house" style={{ '--shade': i } as CSSProperties} aria-hidden="true" />
            <span>{step}</span>
          </motion.li>
        ))}
      </ol>
      <p className="v-kicker">What the Helsinki data showed, per 100 new homes</p>
      <Grid total={100} on={CHAIN.bottomHalf} deep={CHAIN.bottomFifth} cols={20} label={`Of every 100 new homes, ${CHAIN.bottomHalf} vacancies opened in below-median-income neighbourhoods, ${CHAIN.bottomFifth} of them in the poorest fifth.`} />
      <ul className="v-hs-key">
        <li><i className="is-on" /> In the poorest fifth of neighbourhoods <strong>{CHAIN.bottomFifth}</strong></li>
        <li><i className="is-soft" /> In other below-median-income neighbourhoods <strong>{CHAIN.bottomHalf - CHAIN.bottomFifth}</strong></li>
        <li>Total in below-median-income neighbourhoods <strong>{CHAIN.bottomHalf}</strong></li>
      </ul>
      <p className="v-note">Followed for {CHAIN.rounds} rounds of moves. The top row is a simplified illustration, not real households.</p>
    </div>
  )
}

/** Q2: today's renter vs tomorrow's, with 100 rental homes becoming 85. */
function RentControlVisual() {
  return (
    <div className="v-hs-split">
      <section>
        <p className="v-kicker">Today’s renter</p>
        <p className="v-hs-big">−20%</p>
        <p>less likely to move. More stability, and less likely to be pushed out of the city.</p>
      </section>
      <section>
        <p className="v-kicker">Tomorrow’s renter</p>
        <p className="v-hs-big">−15%</p>
        <p>fewer homes for rent in the covered buildings.</p>
        <Grid total={100} on={85} cols={20} label="Illustration: of 100 rental homes in covered buildings, 85 remained for rent." />
        <p className="v-note">Illustration of the 15% drop: landlords sold to owner-occupiers, converted or redeveloped.</p>
      </section>
    </div>
  )
}

function Bars({ rows, max, unit = '%' }: { rows: readonly { label: string; value: number; tone?: string }[]; max: number; unit?: string }) {
  const t = useTiming()
  return (
    <ul className="v-hs-bars">
      {rows.map(({ label, value, tone }, i) => (
        <li key={label} className={tone ? `is-${tone}` : ''}>
          <span className="v-hs-bar-label">{label}</span>
          <span className="v-hs-track"><motion.i initial={{ width: 0 }} animate={{ width: `${(value / max) * 100}%` }} transition={t(0.2 + i * 0.15, 0.8)} /></span>
          <strong>{value}{unit}</strong>
        </li>
      ))}
    </ul>
  )
}

/** Q3: estimated increases due to Airbnb, average vs top-decile neighbourhoods. */
function AirbnbVisual({ question, pick }: { question: ChapterQuestion; pick?: string }) {
  const [measure, setMeasure] = useState<(typeof AIRBNB)[number]['id']>('rents')
  const guess = pick ? parseEstimate(question, pick) : undefined
  const row = AIRBNB.find(({ id }) => id === measure)!
  return (
    <div className="v-hs-airbnb">
      {guess !== undefined && <p className="v-yours">You guessed <strong>{guess}%</strong>.</p>}
      <div className="v-toggle" role="group" aria-label="Measure">
        {AIRBNB.map(({ id, label }) => <button key={id} type="button" aria-pressed={measure === id} onClick={() => setMeasure(id)}>{label}</button>)}
      </div>
      <Bars key={measure} max={20} rows={[
        { label: 'Average neighbourhood', value: row.average },
        { label: 'Top 10% for Airbnb', value: row.top, tone: 'strong' },
      ]} />
      <p className="v-note">Estimated increases due to Airbnb activity, 2012–2016. Neighbourhood bars are a comparison, not a map.</p>
    </div>
  )
}

/** Q4: the two Catalonia studies side by side. */
function TwoStudiesVisual() {
  const rows = [
    ['Rents', 'Down 4–6%', 'Down about 5%; up at the cheap end'],
    ['Rental supply', 'No fall found', 'About 10% fewer new contracts'],
    ['Supply measured as', 'Contracts signed and ended, active stock', 'New contracts above and below the cap'],
    ['Status', 'Peer-reviewed, 2023', 'Working paper, 2023'],
  ] as const
  return (
    <div className="v-hs-studies" role="table" aria-label="Two studies of Catalonia’s 2020 rent cap">
      <div role="row" className="v-hs-studies-head"><span role="columnheader" /><span role="columnheader">Study A</span><span role="columnheader">Study B</span></div>
      {rows.map(([label, a, b]) => (
        <div role="row" key={label}><span role="rowheader">{label}</span><span role="cell">{a}</span><span role="cell">{b}</span></div>
      ))}
      <p className="v-note">Same policy and the same official deposit register, different definitions of supply. The cap applied from September 2020 until it was struck down in March 2022.</p>
    </div>
  )
}

const signed = (value: number, unit = '%') => `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toLocaleString('en')}${unit}`

/** Bars growing left (negative) or right (positive) from a shared zero line. */
function Diverging({ rows, max, unit = '%', label }: { rows: readonly { id: string; label: string; value: number }[]; max: number; unit?: string; label: string }) {
  const t = useTiming()
  return (
    <ul className="v-hs-diverge" role="img" aria-label={label}>
      {rows.map(({ id, label: name, value }, i) => (
        <li key={id} className={value < 0 ? 'is-down' : 'is-up'}>
          <span className="v-hs-bar-label">{name}</span>
          <span className="v-hs-axis">
            <motion.i style={{ [value < 0 ? 'right' : 'left']: '50%' }} initial={{ width: 0 }} animate={{ width: `${(Math.abs(value) / max) * 50}%` }} transition={t(0.2 + i * 0.2, 0.8)} />
          </span>
          <strong>{signed(value, unit)}</strong>
        </li>
      ))}
    </ul>
  )
}

const AFFORD_VIEWS = [
  { id: 'change', label: 'Since 1980' },
  { id: 'why', label: 'Why Spain?' },
  { id: 'repay', label: 'Buying vs repaying' },
] as const

/** Q5: change in prices relative to income since 1980, then the context behind Spain's path. */
function AffordabilityVisual() {
  const [view, setView] = useState<(typeof AFFORD_VIEWS)[number]['id']>('change')
  return (
    <div className="v-hs-afford">
      <div className="v-toggle" role="group" aria-label="Show">
        {AFFORD_VIEWS.map(({ id, label }) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>)}
      </div>
      {view === 'change' && <>
        <p className="v-kicker">House prices relative to household income, change 1980–2025</p>
        <Diverging max={100} rows={AFFORDABILITY} label="Change in house prices relative to household income, 1980 to 2025: Spain +88.6%, euro area +10%, Germany −39.3%." />
        <p className="v-note">← More affordable · Less affordable →. This shows how each country changed since 1980, not which one has cheaper homes today.</p>
      </>}
      {view === 'why' && <>
        <ul className="v-hs-reasons">
          <li><strong>Before 2008:</strong> a huge building and property boom, fuelled by fast credit growth.</li>
          <li><strong>After the crash:</strong> construction collapsed and has recovered only partly.</li>
          <li><strong>Since then:</strong> demand came back faster than building. Population growth, much of it from immigration, added to it, along with the pull of big cities, tourism and purchases by non-residents.</li>
        </ul>
        <p className="v-kicker">Homes started in Spain per year</p>
        <Bars max={800} unit="k" rows={STARTS.map(({ year, value, note }) => ({ label: `${year} · ${note}`, value: Math.round(value / 1000), tone: year === '2025' ? 'strong' : undefined }))} />
        <p className="v-note">Starts, not completions: Banco de España publishes a consistent annual series for starts. 92,000 homes were completed in 2025.</p>
        <p className="v-kicker">New homes vs new households, 2021–2025</p>
        <Diverging max={5} rows={SHORTFALL} label="Housing surplus or shortfall 2021 to 2025, as a share of households: Spain −3.7%, Germany +0.5%." />
        <p className="v-note">Surplus or shortfall as a % of 2025 households. Spain counts completed homes; Germany counts homes permitted two years earlier, so the two are only roughly comparable. These recent factors don’t explain the whole 45-year divergence.</p>
      </>}
      {view === 'repay' && <>
        <div className="v-hs-burden" role="table" aria-label="Spain: house price and mortgage payment relative to household income">
          <div role="row" className="v-hs-burden-head"><span role="columnheader" /><span role="columnheader">Price, in years of income</span><span role="columnheader">First-year mortgage payment</span></div>
          {BURDEN.map(({ year, years, payment }) => (
            <div role="row" key={year}><span role="rowheader">{year}</span><span role="cell">{years} years</span><span role="cell">{payment}% of income</span></div>
          ))}
        </div>
        <p className="v-note">Spain, average home and gross household income. In 1990, mortgage rates were far higher, so monthly payments took a bigger share of income even though prices were lower. Today a higher price means a bigger deposit to save. Lower rates don’t make a mortgage easier to get: banks still require savings for the deposit and income to cover the payment.</p>
      </>}
    </div>
  )
}

/** Q6: share of people vs share of empty homes. */
function VacantVisual() {
  return (
    <div className="v-hs-vacant">
      {VACANT.map(({ id, label, people, vacant }) => (
        <section key={id}>
          <p className="v-kicker">{label}</p>
          <Bars max={50} rows={[{ label: 'Share of people', value: people }, { label: 'Share of empty homes', value: vacant, tone: 'strong' }]} />
        </section>
      ))}
      <p className="v-note">2021 census. Empty means no electricity contract or almost no use all year; occasional-use homes are counted separately.</p>
    </div>
  )
}

/** Q7: 100 new households vs 57 permitted homes. */
function PermitsVisual({ question, pick }: { question: ChapterQuestion; pick?: string }) {
  const guess = pick ? parseEstimate(question, pick) : undefined
  return (
    <div className="v-hs-permits">
      {guess !== undefined && <p className="v-yours">You guessed <strong>{guess}</strong>.</p>}
      <p className="v-kicker">100 new households</p>
      <Grid total={100} on={100} cols={20} tone="household" label="100 new households" />
      <p className="v-kicker">{PERMITS.per100} new homes permitted</p>
      <Grid total={100} on={PERMITS.per100} cols={20} label={`${PERMITS.per100} permitted homes for every 100 new households`} />
      <p className="v-note">{PERMITS.permits.toLocaleString('en')} permits vs {PERMITS.households.toLocaleString('en')} new households, 2022–2024. Permits aren’t finished homes.</p>
    </div>
  )
}

/** Q8: a skyline gaining homes, then rents vs the estimated no-reform path. */
function AucklandVisual() {
  const t = useTiming()
  const heights = [2, 3, 2, 4, 3, 5, 2, 3, 4, 2, 3, 5]
  return (
    <div className="v-hs-auckland">
      <div className="v-hs-skyline" aria-hidden="true">
        {heights.map((h, i) => (
          <motion.i key={i} initial={{ height: `${h * 8}%` }} animate={{ height: `${h * 8 + 30}%` }} transition={t(0.2 + i * 0.06, 0.7)} />
        ))}
      </div>
      <Bars max={100} unit="" rows={[
        { label: 'Estimated rents without the reform', value: 100 },
        { label: 'Actual rents with the reform', value: 77, tone: 'strong' },
      ]} />
      <p className="v-note">Rents on new tenancies in 2024, estimated no-reform path = 100. The skyline is illustrative. Rents still rose, just more slowly.</p>
    </div>
  )
}

export function HousingVisual({ question, pick }: { question: ChapterQuestion; pick?: string }) {
  switch (question.visual) {
    case 'chain': return <ChainVisual />
    case 'rentcontrol': return <RentControlVisual />
    case 'airbnb': return <AirbnbVisual question={question} pick={pick} />
    case 'twostudies': return <TwoStudiesVisual />
    case 'affordability': return <AffordabilityVisual />
    case 'vacant': return <VacantVisual />
    case 'permits': return <PermitsVisual question={question} pick={pick} />
    case 'auckland': return <AucklandVisual />
    default: return null
  }
}
