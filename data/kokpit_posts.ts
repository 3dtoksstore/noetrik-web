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
    slug: "wisconsin-card-sorting-vs-task-switching-cognitive-flexibility",
    title: "Is the Wisconsin Card Sorting Test the Same as Task Switching?",
    description: "Set-shifting and task switching both sound like cognitive flexibility. A 2026 BMC Psychology study examined flexibility and divergent thinking in 344 adolescents.",
    date: "Aralık 2026",
    keywords: ["Wisconsin Card Sorting Test", "task switching", "set-shifting", "cognitive flexibility", "divergent thinking", "Rule Shift", "cognitive puzzles"],
    intro: "Short answer: they are different kinds of task, even though both are filed under cognitive flexibility. A 2026 study in BMC Psychology examined cognitive flexibility and divergent thinking in a large sample of 344 adolescents. This article explains the difference between Wisconsin-style set-shifting and cued task switching in plain terms, and where Noetrik's Rule Shift fits. Noetrik is educational and recreational puzzle practice, not a medical tool.",
    sections: [
      {
        h: "Two tasks, one label",
        p: [
          "Researchers often group two kinds of tasks under the name cognitive flexibility. In a Wisconsin-style set-shifting task, you are not told the rule. You discover it from feedback, then notice when it has changed and look for a new one. In cued task switching, a cue announces the rule on every trial, and the challenge is to follow it quickly as it alternates.",
          "Both involve changing course, which is why they share a label. The mental demands as described here differ. One is mostly about discovering and updating a hidden rule. The other is mostly about following a visible instruction without delay.",
        ],
      },
      {
        h: "What the 2026 adolescent study examined",
        p: [
          "The BMC Psychology paper (2026, available through PubMed Central) states that the authors examined cognitive flexibility and divergent thinking in a large sample of adolescents (N = 344). Divergent thinking means producing many varied or original ideas.",
          "That is all we verified for this article. We do not report the study's specific results, effect sizes or limitations, so please read the full paper for those. Because the sample was adolescents, nothing here should be assumed to apply to other age groups.",
        ],
      },
      {
        h: "Why the distinction is worth keeping in mind",
        p: [
          "This section is our own interpretation, not a finding of the study. If flexibility were one single ability, one task could stand in for all the others. Describing the two task types separately is a reminder that finding a rule from feedback and obeying a cue ask for different things from a player.",
          "A separate synthesis in Behavioral and Brain Functions covered 85 articles comprising 118 experiments with 2,246 participants across young, middle-age and older adult groups. We cite it only for the scale of research in this area and draw no conclusions from it about the Wisconsin-versus-task-switching question.",
        ],
      },
      {
        h: "Where Rule Shift fits in Noetrik",
        p: [
          "Rule Shift is one of the eight mechanics in Noetrik's Focus & Impulse domain. It asks you to work out the current rule from feedback and adapt when it changes, which is closer to rule discovery than to following a cue. It is a puzzle inspired by this idea, not a replica or a measure of any research task.",
          "The other Focus & Impulse mechanics are Impulse Brake, Signal Filter, Split Focus, Inner Clock, Color Trap, Crowd Scan and Rhythm Gate. Each stresses a different part of attention and control.",
          "Noetrik offers 40 handcrafted mechanics across 3,000 stages, with an adaptive ELO corridor of 78% to 88%, no ads and no required account. The app is Coming Soon to the App Store and Google Play.",
        ],
      },
      {
        h: "How to read this as a puzzle player",
        p: [
          "Variety is a reasonable approach. If you only practice quick cue-following, you are exercising one kind of demand. Mixing in puzzles where you must infer a rule, such as Odd Rule in the Logic domain alongside Rule Shift, adds range.",
          "Keep expectations modest. Puzzle practice is enjoyable and can build familiarity with a task type. It is not a measure of, or a guaranteed change in, any broader ability.",
        ],
      },
    ],
    faq: [
      {
        q: "Is the Wisconsin Card Sorting Test the same as task switching?",
        a: "No. Wisconsin-style set-shifting asks you to discover a hidden rule from feedback and notice when it changes. Cued task switching announces the rule on each trial. The 2026 BMC Psychology study examined cognitive flexibility and divergent thinking in 344 adolescents.",
      },
      {
        q: "Does Rule Shift in Noetrik measure my cognitive flexibility?",
        a: "No. Noetrik is educational and recreational puzzle practice. It does not diagnose, treat or measure any condition, and it does not promise changes in IQ or other abilities.",
      },
      {
        q: "Can I play Noetrik now?",
        a: "Noetrik is Coming Soon to the App Store and Google Play. It has no ads and does not require an account.",
      },
    ],
  },
  {
    slug: "older-adults-fewer-go-no-go-errors-speed-accuracy",
    title: "Why Older Adults Make Fewer Go/No-Go Errors: Speed vs. Accuracy",
    description: "A 2025 Communications Medicine study found older adults made fewer Go/No-Go errors while responding more slowly. Here is what that means for calm, accurate play.",
    date: "Aralık 2026",
    keywords: ["Go/No-Go task", "speed-accuracy tradeoff", "commission errors", "response inhibition", "flanker task", "interference control", "cognitive control and age"],
    intro: "A 2025 study in Communications Medicine, covering 75 young adults and 231 older adults, found that older adults responded more slowly and more cautiously, and made fewer commission errors, which are errors of pressing when you should not. The authors summarize it this way: results show improved response inhibition and interference control in older compared to young adults. The takeaway is that in inhibition tasks, a calmer pace can buy accuracy. This article explains that tradeoff in plain terms and how it connects to the Focus & Impulse practice in Noetrik, a puzzle app that is educational and recreational, not a medical tool.",
    sections: [
      {
        h: "What the 2025 Communications Medicine study compared",
        p: [
          "The study compared 75 young adults with 231 older adults on tasks that tap cognitive control, including response inhibition (Go/No-Go style braking) and interference control (flanker style filtering). The published paper is available through PMC and Nature Communications Medicine.",
          "One line from the PMC version frames the whole finding: not all cognitive control subcomponents declined with age. Older adults did not simply look worse across the board. On the inhibition and interference measures, the reported pattern favored them.",
        ],
      },
      {
        h: "Fewer commission errors, slower and more cautious responding",
        p: [
          "In a Go/No-Go task you respond quickly to most signals and must hold back on a rare No-Go signal. A commission error is a press that should not have happened. According to the study, older adults showed slower, more cautious responding together with fewer of these errors.",
          "That is a classic speed-accuracy tradeoff. Responding more slowly gives more time to check the signal before acting, so fewer wrong presses slip through. The data describe a pattern of responding, not a verdict on anyone's ability, and this article does not go beyond what the study reports.",
        ],
      },
      {
        h: "A reminder that commission errors are not one thing",
        p: [
          "Commission errors can rise for very different reasons. A separate study in Addiction, available through PMC, reported that a smoking group showed significantly higher commission error rates than a control group (P < 0.001, medium effect, BF10 = 9.06).",
          "The point of citing it here is context only. Error counts depend on the group, the task and the pacing, so a single number should be read carefully rather than as a simple score of self-control.",
        ],
      },
      {
        h: "What this means for Impulse Brake and Signal Filter",
        p: [
          "Noetrik's Focus & Impulse domain (Gs / ACC) includes Impulse Brake, Signal Filter, Split Focus, Inner Clock, Color Trap, Crowd Scan, Rhythm Gate and Rule Shift. Impulse Brake is built around holding back on cue, and Signal Filter around ignoring distracting information, so both reward the same calm pacing the study describes.",
          "In practice, a useful habit is to take a half-beat longer before acting and watch how your errors change. Noetrik's adaptive ELO corridor of 78%–88% keeps stages challenging but achievable, and Rest Stones give you a natural place to pause. This is recreational puzzle practice, and it makes no claim about treating or preventing any condition.",
        ],
      },
    ],
    faq: [
      {
        q: "Why do older adults make fewer Go/No-Go errors than young adults?",
        a: "In the 2025 Communications Medicine study of 75 young and 231 older adults, older adults responded more slowly and cautiously and made fewer commission errors. A slower pace leaves more time to check the signal, which is a speed-accuracy tradeoff.",
      },
      {
        q: "Does this mean cognitive control improves with age?",
        a: "Not necessarily. The paper notes that not all cognitive control subcomponents declined with age, and it reports better response inhibition and interference control in the older group. It does not say every ability improves.",
      },
      {
        q: "Does Noetrik treat or prevent cognitive decline?",
        a: "No. Noetrik is educational and recreational puzzle practice. It does not diagnose, treat or prevent any medical condition, and it makes no promises about IQ.",
      },
    ],
  },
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
