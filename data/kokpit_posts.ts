export interface KokpitSection {
  h: string;
  p: string[];
}

export interface KokpitFaq {
  q: string;
  a: string;
}

export interface KokpitPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  keywords: string[];
  intro: string;
  sections: KokpitSection[];
  faq?: KokpitFaq[];
}

// Anchored array for tok.kokpit git_file target (new posts prepend right after this line)
export const NOETRIK_POSTS: KokpitPost[] = [
  {
    slug: "why-reaction-time-slows-when-you-sleep-too-little",
    title: "Why Your Reaction Time Slows When You Sleep Too Little",
    description: "Sleep loss is linked to attentional lapses and slower reaction time in recent research. Here is what that means for short, rested puzzle practice.",
    date: "Aralık 2026",
    keywords: ["sleep and reaction time", "sleep deprivation attention lapses", "slower reaction time", "short sleep", "reaction speed puzzles", "Impulse Brake", "Rhythm Gate"],
    intro: "Two 2025 papers point the same way: too little sleep is tied to attentional lapses and to slower reaction time. The practical takeaway for puzzle practice is modest. If you are tired, a short session when rested tells you more, and feels better, than a long one pushed through fatigue. This article summarizes what the two papers report, by their published titles, and what it means for reaction-style games such as Noetrik's Impulse Brake and Rhythm Gate. It is educational and recreational, not medical advice.",
    sections: [
      {
        h: "What the Nature Neuroscience 2025 paper reports",
        p: [
          "A 2025 paper in Nature Neuroscience is titled \"Attentional failures after sleep deprivation are locked to joint neurovascular, pupil and cerebrospinal fluid flow dynamics.\" In plain terms, the title says that moments when attention fails after sleep deprivation line up with changes in several body signals measured at the same time: blood-related brain activity, pupil behavior and the flow of cerebrospinal fluid.",
          "This article relies only on that published title. We do not quote sample sizes or effect sizes here, because they were not part of the verified material. For the full methods and limitations, read the paper itself.",
        ],
      },
      {
        h: "What the Journal of Sleep Research 2025 paper reports",
        p: [
          "A 2025 paper in the Journal of Sleep Research carries the title \"Chronic short sleep duration lengthens reaction time, but the deficit is not associated with motor preparation.\" The headline finding is that habitually short sleep goes with longer reaction times.",
          "The second half of the title is a useful detail. It suggests the slowing is not explained by how the body prepares to move. That leaves room for other explanations, such as attention, but the title alone does not say which. Treat it as a pointer, not a full answer.",
        ],
      },
      {
        h: "Putting the two together without overreaching",
        p: [
          "Read side by side, the papers describe two related ideas: sleep loss can produce short attentional lapses, and short sleep can lengthen reaction time. They study different situations, one after deprivation and one with chronic short sleep, so they should not be merged into a single claim.",
          "Neither paper is about puzzle apps, and neither tells us that a game can change how sleep affects you. The sensible reading is narrower: your reaction speed on a given day partly reflects your state, including how much you slept.",
        ],
      },
      {
        h: "What this means for reaction-style puzzles",
        p: [
          "Noetrik's Focus & Impulse domain includes Impulse Brake and Rhythm Gate, along with Signal Filter, Split Focus, Inner Clock, Color Trap, Crowd Scan and Rule Shift. These games ask for quick, well-timed responses and for holding back at the right moment, so a tired day can show up in how they feel.",
          "If a session feels unusually sloppy, the cause may be your state rather than your skill. Playing when rested and keeping the session short is a calm way to make practice more comparable from day to day. Noetrik's adaptive difficulty aims to keep play challenging but manageable, and Rest Stones and Bio-Context tags are there so you can note how you felt. Noetrik is Coming Soon to the App Store and Google Play.",
        ],
      },
      {
        h: "A simple routine for low-energy days",
        p: [
          "On a day after poor sleep, choose one short round of a single game instead of a long block. Stop when mistakes start to feel careless. Note your state with a Bio-Context tag so a weak session is not read as a lasting trend.",
          "This is a habit suggestion for recreational practice. It is not a way to offset sleep loss, and it does not replace sleep.",
        ],
      },
    ],
    faq: [
      {
        q: "Does playing Noetrik fix the effects of poor sleep on reaction time?",
        a: "No. Noetrik is educational and recreational puzzle practice. It makes no medical claims, and it cannot replace sleep. The research discussed here only suggests that reaction speed varies with sleep, which is why short, rested sessions are a sensible choice.",
      },
      {
        q: "Which Noetrik games are most affected by tiredness?",
        a: "Reaction-style games in the Focus & Impulse domain, such as Impulse Brake and Rhythm Gate, are likely to make a tired day noticeable. This is a practical observation, not a finding from the two papers cited.",
      },
      {
        q: "Is Noetrik available to download now?",
        a: "Not yet. Noetrik is Coming Soon to the App Store and Google Play.",
      },
    ],
  },
  {
    slug: "mental-rotation-practice-lasting-spatial-gains",
    title: "Does Mental Rotation Practice Last? What a 90-Day Follow-Up Study Found",
    description: "A 2025 npj Science of Learning study found mental rotation practice improved accuracy and speed, with benefits lasting up to 90 days. Here is how to read it.",
    date: "Aralık 2026",
    keywords: ["mental rotation training", "spatial ability", "does mental rotation practice last", "spatial reasoning puzzles", "npj Science of Learning", "Mirror Spin", "Cube Stack"],
    intro: "Mental rotation is the skill of turning a shape in your mind and judging how it would look from another angle. A 2025 study by Dong and colleagues in npj Science of Learning asked whether practicing it leaves a lasting mark. In a randomized design with 34 participants and 10 days of training, accuracy and response speed improved, and the benefits were still present up to 90 days later. This article explains what the study reports, what it does not, and how it relates to short, repeated spatial puzzle practice.",
    sections: [
      {
        h: "What the study reports",
        p: [
          "The paper, published in npj Science of Learning in 2025 (Dong et al.), opens with a simple premise: mental rotation, a crucial aspect of spatial cognition, can be improved through repeated practice. The authors tested this with a 10-day training program, randomized participants (N=34), and follow-up testing up to 90 days afterwards.",
          "According to the abstract, training led to improved accuracy, faster response times, and enhanced task-evoked EEG responses, with benefits lasting up to 90 days. In other words, people got both more correct and quicker on the trained skill, and the brain-activity measure moved in the same direction.",
        ],
      },
      {
        h: "The brain stimulation part is separate",
        p: [
          "The study also tested HD-tDCS, a form of brain stimulation, alongside training. The authors report that HD-tDCS showed no significant effect. The improvements came with the training itself.",
          "This matters for readers of a puzzle app. Noetrik does not include any stimulation element, and nothing in the study suggests you need one. The finding that is relevant to everyday practice is about repeated mental rotation work, not about equipment.",
        ],
      },
      {
        h: "How to read the result with care",
        p: [
          "A sample of 34 people is small, and the results describe performance on the trained type of task. The abstract does not tell us how far the gains carry into other skills or into daily life, so it would be a stretch to claim that. A single study is a useful signal, not a final answer.",
          "It is also worth being clear about scope. Noetrik is educational and recreational puzzle practice. It is not a medical tool, and this study does not show that any app can address a health condition or guarantee a change in IQ.",
        ],
      },
      {
        h: "Where this connects to Noetrik's spatial games",
        p: [
          "Noetrik's Visual & Spatial domain (Gv) includes Cube Stack, Mirror Spin, Snap Tile, Top-Down Plan, Cube Net, Folded Paper, Shadow Cast, and Orbit Track. Mirror Spin and Cube Net-style tasks ask you to transform shapes mentally, which is the same family of skill the study trained, though Noetrik's games are not the study's task and were not tested in it.",
          "What the study does echo is the shape of the practice: short sessions repeated across days. Noetrik offers a 40-game catalog of short puzzles, so a few minutes of spatial play fits easily into a routine. Noetrik is Coming Soon to the App Store and Google Play.",
        ],
      },
      {
        h: "A practical way to use the idea",
        p: [
          "If you want to try repeated spatial practice, consistency matters more than session length. Pick one or two spatial puzzles, play a short block on consecutive days, and notice whether the same puzzle type feels quicker and cleaner after a week or so.",
          "Mixing in other domains, such as Memory or Focus & Impulse, keeps the routine varied. Treat any change you notice as a personal observation about puzzle skill, not as a measurement of general ability.",
        ],
      },
    ],
    faq: [
      {
        q: "Did the study find that mental rotation gains last?",
        a: "Dong et al. (2025, npj Science of Learning) report that training led to improved accuracy and faster response times, with benefits lasting up to 90 days. The study had 34 participants and a 10-day training period, so it is a promising but small result.",
      },
      {
        q: "Is brain stimulation needed for these gains?",
        a: "No. The authors report that HD-tDCS showed no significant effect, while training itself was associated with improvement. Noetrik includes no stimulation element.",
      },
      {
        q: "Is Noetrik a medical tool?",
        a: "No. Noetrik offers educational and recreational puzzle practice. It makes no medical claims and does not guarantee IQ gains. The study discussed here did not test Noetrik.",
      },
      {
        q: "Which Noetrik games involve spatial thinking?",
        a: "The Visual & Spatial domain includes Cube Stack, Mirror Spin, Snap Tile, Top-Down Plan, Cube Net, Folded Paper, Shadow Cast, and Orbit Track.",
      },
    ],
  },
];
