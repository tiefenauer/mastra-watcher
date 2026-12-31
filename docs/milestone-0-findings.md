# Milestone 0: Hacker News check for decision models

_2026-12-31. Decision taken the same day: **go**._

## Result
Hacker News has more than enough material for the first topic. Eight opened threads show about 1,490 comments between them, and activity runs from the Jev launch in September to late December 2026. The harder problem will be filtering and repetition, not scarcity.

## What was checked
Web searches restricted to Hacker News, then eight threads opened. Dates are approximate, worked out from the age shown on each page.

| Thread | Date (2026) | Points | Comments |
|---|---|---|---|
| [Introducing System One Models and Jev](https://news.ycombinator.com/item?id=49717558) | Mid-September | 1,989 | 520 |
| [Clef: open-weight decision models (Cloudflare)](https://news.ycombinator.com/item?id=49923692) | Early October | 642 | 218 |
| [Decision models like Jev don't beat LLM-as-a-judge or traditional classifiers](https://news.ycombinator.com/item?id=49933476) | Early October | 168 | 75 |
| [Decisions API is in public beta (OpenAI)](https://news.ycombinator.com/item?id=49984025) | Early October | 393 | 233 |
| [Ask HN: Anyone using Jev / other decision models?](https://news.ycombinator.com/item?id=50072702) | Mid-October | 6 | 8 |
| [Gemini Decisions API](https://news.ycombinator.com/item?id=50456791) | Mid-November | 571 | 161 |
| [Gemini Decision 2](https://news.ycombinator.com/item?id=50911482) | Mid-December | 618 | 184 |
| [Jev 1.16](https://news.ycombinator.com/item?id=51052794) | Late December | 187 | 91 |

The searches also returned more than 20 other threads on the topic that were not opened, such as [How accurately calibrated is Jev?](https://news.ycombinator.com/item?id=49934399) and [You probably want to train your own decision model](https://news.ycombinator.com/item?id=51009503).

**Limits of this check.** There is no total count and no monthly volume, because the Hacker News search service was blocked in the environment used. The threads were read through a summarising tool, and the longest ones were cut off before the end. Point and comment counts come from stored copies between late November and late December.

## Is there real disagreement?
Yes, and it is specific enough to build claims from.

- **Is it new?** Some call decision models rebranded zero-shot classifiers ([example](https://news.ycombinator.com/item?id=51053775)). Others credit Jev with the interface and product rather than the technique ([example](https://news.ycombinator.com/item?id=49924159)).
- **Can the confidence scores be trusted?** One side sees calibrated probabilities as the main benefit ([example](https://news.ycombinator.com/item?id=49963029)). The other says they are ordinary token probabilities ([example](https://news.ycombinator.com/item?id=49964960)) or measurably off ([example](https://news.ycombinator.com/item?id=49966511)).
- **Are the benchmarks meaningful?** Commenters suspect overfitting ([example](https://news.ycombinator.com/item?id=50917896)), and some report results in their own use that differ from vendor claims ([example](https://news.ycombinator.com/item?id=49929048)).
- **What is it good for?** Reported uses include tool selection for agents ([example](https://news.ycombinator.com/item?id=50098023)), filtering retrieved results ([example](https://news.ycombinator.com/item?id=50078250)) and document triage ([example](https://news.ycombinator.com/item?id=51053310)).

## What belongs to the topic
**Definition:** models or APIs that choose from given options, or score them, and return probabilities instead of generated text, starting with Jev in September 2026. "Decision models" is the better name. The press uses it, and [one guide to the field](https://systemonemodels.org/guides/jev-alternatives/) uses it as the general term, with "System One" as the class name.

| Group | Examples |
|---|---|
| Origin | Jev (TypeSafe AI) |
| Large vendors | OpenAI Decisions API, Gemini Decisions API and Gemini Decision 2, Microsoft-Decision-1, Nvidia Nemotron 3.5 Decision, AWS Strands Decider |
| Other vendors | Cloudflare Clef, Perplexity pplx-decider, Liquid AI d1, Together AI Tev1, Fastino GLiNER2.5-Decide |
| Open projects | Kev, Laya, OpenJev, SemIf, Von |

Sources: [TechCrunch, October](https://techcrunch.com/2026/10/22/openai-makes-its-jev-competitor-widely-available-as-decision-model-competition-heats-up/), [TechCrunch, December](https://techcrunch.com/2026/12/15/nvidia-is-latest-to-challenge-jev-with-its-first-open-weight-decision-model/), [MarkTechPost](https://www.marktechpost.com/2026/10/17/20-jev-alternatives-the-decision-models-taking-on-typesafe-in-2026/) and the guide above. The list changes quickly, so it should be configuration and not code.

## Search terms and false matches

| Term | Verdict |
|---|---|
| Jev, TypeSafe AI | Good. The matches seen were almost all on topic. |
| decision model(s), Decisions API | Good, but also finds older material on [business rules](https://news.ycombinator.com/item?id=28009218). A start date of September 2026 removes much of it. |
| System One, System 1, S1 | Poor alone. It finds [Kahneman's book](https://news.ycombinator.com/item?id=9101094) and [System 1 / System 2 reasoning in LLMs](https://news.ycombinator.com/item?id=50118662). Require a second term. |
| Clef, Kev, Von, Laya | Likely ambiguous, since they are also ordinary words or names. Not tested. Require a second term. |

## What this means for the next milestones
1. **Collect whole threads.** Many comments never name the topic, so a keyword search over comments would miss them. Find stories first, then fetch their comments.
2. **Triage comments, not only stories.** Large threads drift into general AI debate.
3. **Expect launch bias.** Most big threads are vendor announcements. Smaller threads such as the Ask HN one hold more first-hand experience, so points should not decide relevance.
4. **Start with a small slice.** One month, or about five threads, is enough for milestone 1 and for the 50 hand-labelled items in milestone 2.
