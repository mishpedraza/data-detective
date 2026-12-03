// "How easily can your brain fool you?" Every figure is checked against the cited source; see the PR's research table.
import type { ChapterQuestion } from './menWomen'

/** Johansson et al. (2005): swapped trials, and how many were noticed during the trial and at all. */
export const CHOICE_BLIND = { people: 120, choices: 15, swapped: 354, noticedAtOnce: 13, noticedAtAll: 26, thoughtTheydNotice: 84 } as const
/** Boothby et al. (2018), Study 1a: ratings on a 1–7 scale after a first conversation. */
export const LIKING = { liked: 5.82, thought: 5.17, scale: 7 } as const
/** Kardas, Kumar & Epley (2022): openers from Experiment 2, effect sizes, and Experiment 6a's preference (−5 small talk … +5 deep). */
export const DEEP_TALK = {
  shallow: ['How did you celebrate last Halloween?', 'How often do you get your hair cut?'],
  deep: ['For what in your life do you feel most grateful?', 'Can you describe a time you cried in front of another person?'],
  overestimate: { deep: 2.23, shallow: 0.55 },
  preference: { before: -1.56, after: 0.88, people: 120 },
} as const
/** Bond & DePaulo (2006): judgments of strangers in real time, with no aids or training. */
export const LIE_JUDGMENTS = { documents: 206, judges: 24_483, overall: 54, truths: 61, lies: 47 } as const
/** von Schenk et al. (2024): unaided accuracy on written statements. */
export const LIES = { human: 46.47 } as const
/** Gilovich, Medvec & Savitsky (2000): share of observers wearers expected could name the T-shirt, and who could. */
export const SPOTLIGHT = { wearers: 15, observers: 64, embarrassing: { expected: 46, actual: 23 }, flattering: { expected: 48, actual: 8 } } as const
/** Gehlbach, Robinson & Fletcher (2024): conditions, and each group's average guess of the share of people who would agree with them. */
export const HALF_STORY = {
  people: 1261,
  adequacy: { b: 0.0, low: -0.021, high: 0.022 },
  agree: [{ id: 'all', label: 'Read both sides', share: 62 }, { id: 'merge', label: 'Read only pro-merger', share: 68 }, { id: 'separate', label: 'Read only anti-merger', share: 65 }],
} as const
/** Arguments written for this quiz in the shape of the study's article: three each way, one neutral. */
export const MERGE_CASE = {
  neutral: 'Both schools are about the same size.',
  merge: ['The other school has a reliable water supply.', 'Pooling staff would keep every subject on the timetable.', 'Students would have more classmates and clubs to choose from.'],
  separate: ['Many children would face a long bus ride every day.', 'The school is the heart of a small community.', 'Wetter years could refill the aquifer.'],
} as const
/** Roediger & McDermott (1995), list for the critical word "sleep". */
export const SLEEP_LIST = ['bed', 'rest', 'awake', 'tired', 'dream', 'wake', 'snooze', 'blanket', 'doze', 'slumber', 'snore', 'nap', 'peace', 'yawn', 'drowsy'] as const
/** Recent recognition studies: share of studied words and of the missing related word that people said they had seen. */
export const LURE = { hits: 86, lure: 84, unrelated: 10, frontiers: 75 } as const

export const MIND_QUESTIONS: readonly ChapterQuestion[] = [
  {
    id: 'hm-choiceblind', kind: 'choice', short: 'Choice blindness',
    question: 'Can you explain a decision you never made?',
    prompt: 'People picked the more attractive of two faces. Sometimes the researcher secretly swapped the photos, handed them the face they had rejected and asked why they chose it. What happened?',
    options: [
      { id: 'noticed', label: 'Most noticed the switch immediately.' },
      { id: 'stuck', label: 'Most accepted the photograph but couldn’t explain their choice.' },
      { id: 'fooled', label: 'Most didn’t notice the switch, and some gave reasons for preferring the rejected photograph.' },
    ],
    answer: 'fooled',
    finding: 'We can construct convincing explanations for decisions we never made.',
    takeaway: 'Only 13% of the swaps were noticed on the spot, and no more than 26% even counting people who grew suspicious later. The reasons people gave for faces they hadn’t chosen sounded just as confident, detailed and emotional as their reasons for real choices.',
    deeper: {
      title: 'Why it matters beyond faces',
      points: [
        { lead: 'Sure we’d notice', text: 'Of the people who missed every swap, 84% said afterwards that they would have spotted one.' },
        { lead: 'Opinions too', text: 'In a 2012 survey on moral questions, a magic trick reversed two of people’s answers. 69% missed at least one reversal, and many argued for the view they had just rejected.' },
        { lead: 'Reasons can come later', text: 'A fluent explanation isn’t proof of why we chose. Sometimes we build the reason after the decision.' },
      ],
    },
    visual: 'choiceblind',
    evidence: {
      citation: 'Johansson, Hall, Sikström & Olsson (2005), Science',
      url: 'https://doi.org/10.1126/science.1111709',
      more: [
        { citation: 'Hall, Johansson & Strandberg (2012), PLoS ONE', url: 'https://doi.org/10.1371/journal.pone.0045457' },
        { citation: 'Lachaud, Jacquet & Baratgin (2022), European Journal of Investigation in Health, Psychology and Education', url: 'https://doi.org/10.3390/ejihpe12110113' },
      ],
      sample: '120 people (70 women), each making 15 choices; 3 per person were secretly swapped, 354 swapped trials in all.',
      method: 'A card trick handed over the rejected photo. Swaps were counted as noticed during the trial (46 of 354, 13%) or in a later interview (all forms together, at most 26%). Reasons for swapped and real choices were rated for emotion, detail and certainty: no differences. The 2012 study used a self-changing paper survey; a 2022 study repeated the face task with meditators.',
      limitation: 'Photos of unfamiliar faces, chosen quickly, mostly in studies by the same research group. The reasons in the illustration are examples of the kinds the paper describes, not participants’ words.',
    },
  },
  {
    id: 'hm-liking', kind: 'choice', short: 'The liking gap',
    question: 'How accurately can you tell if someone likes you?',
    prompt: 'After meeting someone new, how accurately do people estimate how much the other person enjoyed their company?',
    options: [
      { id: 'over', label: 'They tend to overestimate it.' },
      { id: 'under', label: 'They tend to underestimate it.' },
      { id: 'right', label: 'Their estimates are generally accurate.' },
    ],
    answer: 'under',
    finding: 'You may be making a better impression than you realize.',
    takeaway: 'After a first conversation, people thought their partner liked them less than the partner really did. Researchers call it the liking gap. Students sharing university rooms still showed it months later.',
    deeper: {
      title: 'Why it matters',
      points: [
        { lead: 'New friendships', text: 'If a first chat seems to have gone worse than it did, you may not follow it up. The researchers suggest the gap can quietly hold friendships back.' },
        { lead: 'Why it happens', text: 'We’re busy replaying what we said, and miss the signs that the other person liked us. Outside observers spotted those signs.' },
        { lead: 'Found again and again', text: 'In work teams, in children from about age 5, in text, audio and video chats, and across 2,753 first meetings.' },
      ],
    },
    visual: 'liking',
    evidence: {
      citation: 'Boothby, Cooney, Sandstrom & Clark (2018), Psychological Science',
      url: 'https://doi.org/10.1177/0956797618783714',
      more: [
        { citation: 'Mastroianni, Cooney, Boothby & Reece (2021), Organizational Behavior and Human Decision Processes', url: 'https://doi.org/10.1016/j.obhdp.2020.10.013' },
        { citation: 'Wolf, Nafe & Tomasello (2021), Psychological Science', url: 'https://doi.org/10.1177/0956797620980754' },
        { citation: 'Oviedo, Guydish & Fox Tree (2025), Computers in Human Behavior Reports', url: 'https://doi.org/10.1016/j.chbr.2024.100582' },
        { citation: 'Tissera et al. (2025), Journal of Personality and Social Psychology', url: 'https://doi.org/10.1037/pspp0000548' },
      ],
      sample: 'Five studies: strangers in a lab, first-year students sharing suites at Yale over a year, and members of the public at a UK workshop.',
      method: 'After talking, each person rated how much they liked their partner and how much they thought the partner liked them, from 1 to 7. In the first study: liked their partner 5.82, thought their partner liked them 5.17. Both can’t be true on average, so the gap is a misjudgment.',
      limitation: 'Self-reported liking, mostly students and short conversations. The gap is an average: some people do overestimate. A 2025 study found it varies from person to person.',
    },
  },
  {
    id: 'hm-lure', kind: 'choice', short: 'False memory',
    question: 'Can you remember a word you never saw?',
    study: { prompt: 'Read these 15 words once. They’ll disappear.', words: SLEEP_LIST },
    prompt: 'Without looking back: was the word “sleep” on the list?',
    options: [
      { id: 'yes', label: 'Yes, it was there' },
      { id: 'no', label: 'No, it wasn’t' },
    ],
    answer: 'no',
    finding: 'A memory can feel real without being accurate.',
    takeaway: 'Your brain doesn’t store experiences like a video recording. It rebuilds memories from associations, expectations and what you already know, and sometimes fills in details that were never there. So feeling certain about a memory doesn’t guarantee it’s accurate.',
    deeper: {
      title: 'Why it matters beyond word lists',
      points: [
        { lead: 'Certainty', text: 'In the original 1995 study, people recognised the missing word with high confidence. For eyewitnesses, confidence is a good guide on a first, fair test with no hints. After suggestions or repeated questioning, even confident memories can be wrong.' },
        { lead: 'Eyewitnesses', text: 'Misleading information after an event, such as a leading question, can change what people later report seeing. They aren’t lying: they sincerely remember it that way.' },
        { lead: 'Conversations', text: 'A week after talking in pairs, partners recalled mostly different details: only 4.7% were remembered by both. What each recalled was largely accurate, but two people can remember the same conversation differently without either lying.' },
        { lead: 'Lists aren’t life events', text: 'Mistaking a related word is easy and very common. Planting a false memory of a whole childhood event is harder: across 8 studies (423 people), about 30% formed one and another 23% partly accepted the event.' },
      ],
    },
    visual: 'lure',
    evidence: {
      citation: 'Bayoud, Pierce & Gallo (2026), Memory & Cognition',
      url: 'https://doi.org/10.3758/s13421-026-01892-4',
      more: [
        { citation: 'Tringali & Huff (2025), Frontiers in Psychology', url: 'https://doi.org/10.3389/fpsyg.2025.1529070' },
        { citation: 'Roediger & McDermott (1995), Journal of Experimental Psychology: Learning, Memory, and Cognition', url: 'https://doi.org/10.1037/0278-7393.21.4.803' },
        { citation: 'Wixted & Wells (2017), Psychological Science in the Public Interest', url: 'https://doi.org/10.1177/1529100616686966' },
        { citation: 'Loftus (2005), Learning & Memory', url: 'https://doi.org/10.1101/lm.94705' },
        { citation: 'Brown-Schmidt et al. (2023), Cognitive Science', url: 'https://doi.org/10.1111/cogs.13271' },
        { citation: 'Scoboria et al. (2017), Memory', url: 'https://doi.org/10.1080/09658211.2016.1260747' },
      ],
      sample: 'About 36 university students in the first experiment; the word list is the classic one from 1995.',
      method: 'People said “seen” to 86% of studied words and 84% of the missing related words, against 10% for missing words from lists they never studied. A 2025 study found 75%. The original 1995 study used shorter lists of 12 words: people wrote down the missing word in 40% of free recalls in its first experiment and 55% in its second, and later said they had seen these words about as often as real ones. Our game asks one yes-or-no question after one list, so a single answer can’t be compared with any of these rates. Wider points: eyewitness confidence (review of lab and police field studies, 2017); misinformation (30-year review, 2005); pairs recalling their own conversation a week later (2023); 8 studies that tried to plant childhood events, 423 people, re-coded together (2017).',
      limitation: 'Small student samples and word lists. Falsely recognising a related word is far easier than forming a false memory of a real event, so the 84% doesn’t mean memories of life events are this unreliable. The wider points come from separate studies of eyewitnesses, conversations and planted childhood memories. One list can’t measure your own memory.',
    },
  },
  {
    id: 'hm-deeptalk', kind: 'choice', short: 'Deep talk',
    question: 'Is small talk really more comfortable than deep conversation?',
    prompt: 'Researchers paired strangers for casual and meaningful conversations. Compared with their expectations, how did the deeper conversations actually feel?',
    options: [
      { id: 'more', label: 'More awkward than expected.' },
      { id: 'less', label: 'Less awkward than expected.' },
      { id: 'same', label: 'About as awkward as expected.' },
    ],
    answer: 'less',
    finding: 'We overestimate the awkwardness of connecting with strangers.',
    takeaway: 'Deep conversations felt far less awkward than people predicted, and left them feeling more connected and happier than they expected. People misjudged deep talk much more than small talk, because they expected strangers to care less about what they shared than strangers really did.',
    deeper: {
      title: 'Why it matters',
      points: [
        { lead: 'Before and after', text: 'People who had one conversation of each kind expected to prefer the small talk. Afterwards, they preferred the deep one.' },
        { lead: 'A barrier we build', text: 'Participants said they wanted more deep conversation with strangers than they usually have. Expecting awkwardness can stop us having the conversations we actually want.' },
        { lead: 'The lesson fades', text: 'A 2026 study found that people became more optimistic after a good conversation, but within one or two weeks their expectations slipped back.' },
      ],
    },
    visual: 'deeptalk',
    evidence: {
      citation: 'Kardas, Kumar & Epley (2022), Journal of Personality and Social Psychology',
      url: 'https://doi.org/10.1037/pspa0000281',
      more: [{ citation: 'Atir & Epley (2026), Journal of Personality and Social Psychology', url: 'https://doi.org/10.1037/pspa0000483' }],
      sample: 'A series of experiments with students, online participants and the public; for example 178 master’s students in pairs (Experiment 2) and 120 people who had both kinds of conversation (Experiment 6a).',
      method: 'People predicted, then reported, how awkward, connected and happy they felt. In Experiment 2, the overestimate of awkwardness was much larger for deep questions (standardized effect size d = 2.23) than for shallow ones (d = 0.55). In Experiment 6a, on a scale from −5 (prefer small talk) to +5 (prefer deep), the expected preference was 1.56 towards small talk; afterwards it was 0.88 towards deep talk.',
      limitation: 'Conversations followed question lists handed out by the researchers, mostly in the US. Feelings are self-reported.',
    },
  },
  {
    id: 'hm-liedetect', kind: 'choice', short: 'Lie detection',
    question: 'How good are you at detecting lies?',
    prompt: 'When people try to tell lies from truths without special training, how often do they get it right?',
    options: [
      { id: 'fifty', label: 'About 50%' },
      { id: 'sixtyfive', label: 'About 65%' },
      { id: 'eighty', label: 'About 80%' },
    ],
    answer: 'fifty',
    finding: 'Your intuition is a surprisingly unreliable lie detector.',
    takeaway: 'Across 206 studies, people were right 54% of the time, barely better than a coin flip. They recognised 61% of truths but only 47% of lies: we tend to assume that people are honest.',
    deeper: {
      title: 'Why it matters',
      points: [
        { lead: 'Evidence beats instinct', text: 'Lie detection fails mainly because behaviour offers few reliable clues. Checking facts tells you more than watching for nervous signs.' },
        { lead: 'No human lie detectors', text: 'Differences between people’s ability are tiny. A feeling that you’re good at it is not a reason to trust it.' },
        { lead: 'Still true', text: `A 2024 study with written statements found people were right ${LIES.human.toFixed(0)}% of the time.` },
      ],
    },
    visual: 'liedetect',
    evidence: {
      citation: 'Bond & DePaulo (2006), Personality and Social Psychology Review',
      url: 'https://doi.org/10.1207/s15327957pspr1003_2',
      more: [
        { citation: 'Bond & DePaulo (2008), Psychological Bulletin', url: 'https://doi.org/10.1037/0033-2909.134.4.477' },
        { citation: 'Hartwig & Bond (2011), Psychological Bulletin', url: 'https://doi.org/10.1037/a0023589' },
        { citation: 'von Schenk et al. (2024), iScience', url: 'https://doi.org/10.1016/j.isci.2024.110201' },
      ],
      sample: '24,483 people judging lies and truths, from 206 research documents.',
      method: 'A meta-analysis of studies where people judged strangers in real time, with no aids or training. Average accuracy 54%: 61% of truths and 47% of lies were classified correctly. The 2008 meta-analysis found that differences in ability between people are minute; the 2011 one found that the lack of valid cues limits accuracy.',
      limitation: 'Mostly laboratory studies of strangers. They say less about spotting lies from people you know well or with outside evidence.',
    },
  },
  {
    id: 'hm-spotlight', kind: 'choice', short: 'The spotlight effect',
    question: 'How much do people notice your embarrassing moments?',
    prompt: 'Researchers asked students to wear an embarrassing T-shirt into a room of other students. Compared with what the wearers expected, how many people actually remembered what was on it?',
    options: [
      { id: 'same', label: 'Roughly the same number.' },
      { id: 'half', label: 'About half as many.' },
      { id: 'twice', label: 'About twice as many.' },
    ],
    answer: 'half',
    finding: 'You’re not under as much scrutiny as you think.',
    takeaway: 'Students in a Barry Manilow T-shirt guessed that 46% of the room could say who was on it. Only 23% could: exactly half. We feel lit up by a spotlight that most people barely notice.',
    deeper: {
      title: 'Noticing isn’t judging',
      points: [
        { lead: 'Judged less harshly', text: 'In separate studies, people who suffered a public blunder or failure expected to be judged more harshly than onlookers actually judged them.' },
        { lead: 'Not just embarrassment', text: 'Students in a flattering T-shirt guessed 48% would notice it. Only 8% did.' },
        { lead: 'Small studies', text: 'Only 15 people wore the embarrassing shirt. The pattern is well known, but the exact numbers are uncertain.' },
      ],
    },
    visual: 'spotlight',
    evidence: {
      citation: 'Gilovich, Medvec & Savitsky (2000), Journal of Personality and Social Psychology',
      url: 'https://doi.org/10.1037/0022-3514.78.2.211',
      more: [{ citation: 'Savitsky, Epley & Gilovich (2001), Journal of Personality and Social Psychology', url: 'https://doi.org/10.1037/0022-3514.81.1.44' }],
      sample: '15 Cornell students wore the shirt in front of 64 observers (Study 1). Study 2 used flattering shirts.',
      method: 'Each wearer arrived late to a room of seated students, then left and estimated how many could name the person on the shirt. Average overestimate: 23 percentage points (95% CI 9–38). The 2001 studies compared how harshly people expected to be judged for blunders and failures with how onlookers rated them.',
      limitation: 'Very small samples from one university, and few direct replications. Remembering a shirt is not the same as judging the person wearing it.',
    },
  },
  {
    id: 'hm-halfstory', kind: 'choice', short: 'Half the story',
    question: 'Do we realize when we’re missing half the story?',
    prompt: 'Researchers gave people either a one-sided or a balanced account of the same situation. How well-informed did those who received only one side feel?',
    options: [
      { id: 'less', label: 'Much less informed.' },
      { id: 'bit', label: 'Slightly less informed.' },
      { id: 'same', label: 'About as well-informed.' },
    ],
    answer: 'same',
    finding: 'Feeling informed doesn’t mean you are informed.',
    takeaway: 'People who read only half the arguments felt just as well-informed, and just as able to decide, as people who read everything. The half they read steered their decision, and most assumed other people would agree with them.',
    deeper: {
      title: 'Why it matters',
      points: [
        { lead: 'Disagreements', text: 'When someone reaches a different conclusion, they may simply have seen different information. Asking “what might I be missing?” is often more useful than assuming they’re irrational.' },
        { lead: 'Rarely asked', text: 'The researchers argue the illusion lasts because people seldom stop to wonder what they haven’t been told.' },
      ],
    },
    visual: 'halfstory',
    evidence: {
      citation: 'Gehlbach, Robinson & Fletcher (2024), PLOS ONE',
      url: 'https://doi.org/10.1371/journal.pone.0310216',
      sample: '1,261 US adults recruited online in June 2023 (preregistered): 252 read all seven points about a school merger, 503 read only the pro-merger points and 506 only the anti-merger points.',
      method: 'Compared how adequate people rated their information and their competence to decide. The difference between one-sided and full readers was 0.00 on both (95% CI about ±0.02). Each group then guessed how many people would agree with their recommendation.',
      limitation: 'One fictional scenario with an online sample. The arguments shown here were written for this quiz in the same shape as the study’s article; they are not the study’s text.',
    },
  },
]

export const MIND_CHAPTER = {
  id: 'brain-fool',
  title: 'How easily can your brain fool you?',
  description: 'How well do you really understand yourself and the people around you? Put seven of your everyday assumptions to the test.',
  summary: 'How well do you really understand yourself and the people around you? Put seven of your everyday assumptions to the test.',
  minutes: 6,
  scoring: 'One point per prediction.',
} as const
