# Watcher: project plan

_Version 4, 2026-12-31. Current milestone: 2, not started. This is a guide, not a spec. Change it when we learn something._

**For Claude Code:** this file is the source of truth for scope, milestones and decisions. Work on the current milestone only. When a milestone ends or a decision is made, update the line above, the milestone table, the open questions and the decision log in the same commit as the code.

## 1. Vision
A generic Watcher that follows any topic across several sources, removes the noise, and continuously maintains a small set of artifacts: trends, arguments for and against, camps, open questions. They help a person make informed decisions and **form their own opinion**. The Watcher prepares the ground; it does not decide what to think.

## 2. Goals, in priority order
1. **Learn** how to build and orchestrate agents with Mastra and, by comparison, similar frameworks.
2. **Build something generic** that works for an arbitrary topic.
3. **Be useful** beyond my existing scheduled Claude task. Welcome, but not required.

When goals conflict, the higher one wins. Example: we may build a step in Mastra even where a plain script would do, if it teaches us something.

## 3. How we got here
- Mastra is an open-source TypeScript framework that bundles agents, workflows, memory, evals and tracing. Main alternatives: Vercel AI SDK (lighter, assemble it yourself), LangGraph (explicit graph control), and Koog or Embabel on the JVM.
- A watcher suits Mastra because it needs workflows, a human approval step, stored state and evals.
- The first idea was a watcher for Jev / System One models only. It is now a **generic Watcher**, with that topic, now called **Decision Models**, as the first test case.
- "System One" is borrowed from Daniel Kahneman's *Thinking, Fast and Slow*: these models are the fast, intuitive counterpart to LLMs. Jev made its debut in September 2026. Other vendors have since released similar models under the name "decision models".
- Reddit was the original source. It ended RSS in November 2026, stopped taking new API requests, and closes its public API in March 2027. Hacker News replaces it.

## 4. Scope of the first version

| | v1 | Later |
|---|---|---|
| Topics | Decision Models (Jev, System One and similar models from other vendors) | Any topic, defined in configuration |
| Sources | Hacker News, stories **and comments** | Blog feeds, GitHub, papers, newsletters |
| Artifacts | One: a digest, first as a snapshot, later with trends | Pros and cons, camps, open questions, timeline |
| Trigger | Started by hand | Schedule |
| Output | Markdown files | Web UI, notifications |
| Runs on | My own laptop | Always-on machine, if needed |

**Not in v1:** web UI, multi-agent setups, vector search, more sources, hosting.

**First topic: Decision Models** (based on the [milestone 0 findings](milestone-0-findings.md))
- **Definition:** models or APIs that choose from given options, or score them, and return probabilities instead of generated text, starting with Jev in September 2026.
- **Counts:** Jev (TypeSafe AI), comparable models and APIs from other vendors and open projects, and discussion of the approach compared with LLMs and classic classifiers. The findings list the current names. That list changes quickly, so it lives in configuration.
- **Search terms that work alone:** "Jev", "TypeSafe AI", "decision model(s)", "Decisions API", from September 2026 onwards.
- **Product names** are needed too, because some large threads use none of the general terms. The current list is in `src/topics/decision-models.ts`.
- **Not used:** "System One", "System 1" and "S1", which are noisy alone.
- **Noise:** Kahneman's book, System 1 / System 2 reasoning in LLMs, business-rule decision models, and general AI debate inside matching threads.

## 5. Guiding principles
1. **Generic in the data model, concrete in the code.** Topic and source are data from day one. We add plugin systems and abstractions only when a second real case needs them.
2. **Every statement links to its evidence.** No trend, argument or camp without links to the original items.
3. **The human has the last word.** My own view is stored separately and is never overwritten by the Watcher.
4. **Show disagreement and gaps.** Thin evidence is reported as thin. One source is never presented as "the community".
5. **Plain code first, model second.** Fetching, deduplication and storage need no AI.
6. **Fetched content is untrusted.** Agents that read it get no tools that can write, send or run anything.
7. **One milestone at a time.** New ideas go to the parking lot in section 10.

## 6. How it works

```
Ingest -> Normalise -> Triage -> Analyse -> Review -> Publish
 code       code       agent     agent      human      code
```

- **Ingest:** a source adapter fetches new items for a topic. For Hacker News: find matching stories first, then fetch their whole comment threads, because many comments never name the topic.
- **Normalise:** convert to one common format, remove duplicates, store.
- **Triage:** score the relevance of each story and comment, drop noise, and record the reason. Hacker News points do not decide relevance.
- **Analyse:** group items, extract claims, compare with the existing artifacts (from milestone 5).
- **Review:** the workflow pauses; I approve, reject or comment, and can record or update my stance.
- **Publish:** update the artifacts and keep the previous version.

**Core concepts**

| Concept | What it is |
|---|---|
| Topic | Name, description, search terms, what counts as noise |
| Source | Adapter plus settings, e.g. Hacker News |
| Item | One post or comment: text, link, date, source |
| Claim | A statement found in one or more items, with links to them |
| Artifact | A living document of a given type, built from claims, with versions |
| Stance | My own current view on the topic, and why |

**Candidate artifact types**
- **Trends:** what is new, growing or fading since the last run
- **Pros and cons:** the strongest arguments on each side
- **Camps:** e.g. sceptics, early adopters, pragmatists. Describes positions, not individual people
- **Open questions:** what is disputed or unknown, and what would settle it
- **What would change my mind:** new evidence that contradicts my stance

## 7. Milestones

| # | Build | Learn | Done when |
|---|---|---|---|
| 0 (done: go) | Search Hacker News by hand for the topic | Whether the data is there | We know if there is enough material (go / no-go) |
| 1 (done) | Fetch, normalise and store items; no AI. Start small: about five threads or one month | Mastra project, tools, workflow, storage | Running it twice creates no duplicates |
| 2 | Triage agent | Agents, structured output, tracing | I agree with most of its keep/drop decisions on about 50 items I labelled myself |
| 3 | Snapshot digest of what is being discussed now, with a review step that also records my stance | Suspend and resume | A paused run survives a restart, every theme has links, and my stance is stored separately from the digest |
| 4 | Rebuild one small slice in another framework | Real framework differences | Short written comparison, possibly a tech talk |
| 5 | Trends: comparison with earlier runs, plus evals | State over time, evals | The digest separates new from known, and a prompt change can be measured |
| 6 | **Second topic, very different from the first** | Whether the design is really generic | It works by changing configuration only |
| 7 | Second source and second artifact type | Where abstractions pay off | Both added without touching the other steps |

**After milestones 0, 3 and 6** we stop and ask: continue, change direction, or stop? Milestone 3 is the first usable version.

## 8. Technical starting point
- Node.js 22.13 or later (the minimum that `create-mastra` 1.44.1 states). Studio is the local UI.
- `create-mastra` only creates a **new** folder; it can't scaffold into this existing repository. Run it inside the repository with a temporary project name, then move the generated files, including the hidden ones, to the root. It skips its own Git setup inside a repository.
- The `--empty` option gives a scaffold without example agents or a model provider. That fits milestone 1, which uses no AI.
- The scaffold brings an `AGENTS.md` and a Mastra skill for coding agents. Keep both: they point to the docs of the installed version.
- LibSQL (a SQLite file) for storage. Configure it first; don't rely on the scaffold to persist data.
- Begin with a cloud model through an API key, so that model weakness isn't mistaken for a workflow bug. Later, run the same evals on a local model through Ollama or LM Studio.
- Pin package versions and commit the lockfile. Mastra's npm packages were compromised for a few hours in June 2026.
- Telemetry: a third-party review says it is on by default. Setting `MASTRA_TELEMETRY_DISABLED=1` turns it off for the `create-mastra` command; check the docs for the running app.
- Hacker News has two public APIs. The search API (https://hn.algolia.com/api) finds stories by term and date. The official API (https://github.com/HackerNews/API) reads single items by id. We use only the search API: it also returns a whole thread in one request (see the decision log).
- Mastra's built-in schedule fires only while its process is running.
- Mastra changes quickly, so check the current docs before writing code.

## 9. Open questions
1. Which framework and which slice do we use for the comparison? _(before milestone 4)_
2. Which second topic would test the design best? _(before milestone 6)_

## 10. Risks and parking lot

| Risk | Response |
|---|---|
| Building a platform before anything works | Principle 1; milestone 6 is the real test of "generic" |
| Invented consensus or camps | Evidence links; report the number of items behind each statement |
| Hacker News is one audience with its own bias | Name the source in every artifact; add a contrasting source in milestone 7 |
| Most big threads are vendor launches | Keep small threads with first-hand experience; don't rank by points |
| Reading digests replaces thinking | Review step asks for my view, not just a yes |
| Losing interest halfway | Milestone 3 is usable on its own |

**Parking lot** (ideas for later, not now)
- Compare the triage agent with Mastra's built-in classifier, which uses decision models such as Jev. It returns probabilities, not a written reason.

## 11. How we work
- Claude is a sparring partner: challenge weak ideas, propose alternatives.
- Ask before assuming; if fairly certain, state the assumption.
- Project docs are in English and short. Keep a brief decision log.
- Start each session with: which milestone are we in, and what is the next step?

**Decision log**
- 2026-12-31: Generic Watcher instead of a single-topic one. First topic: Jev / System One models. First source: Hacker News. Framework: Mastra. Runs locally.
- 2026-12-31: First digest is a snapshot; trends come with run comparison in milestone 5.
- 2026-12-31: Framework comparison moved from last to milestone 4, so it still happens if we stop early. Later milestones renumbered: run comparison 4 to 5, second topic 5 to 6, second source 6 to 7.
- 2026-12-31: A simple stance is recorded in the milestone 3 review step.
- 2026-12-31: Working name for the first topic is "Decision Models", with Jev and System One as search terms.
- 2026-12-31: TypeScript is not an obstacle.
- 2026-12-31: Milestone 0 is done, decision: **go**. Eight Hacker News threads showed about 1,490 comments from September to December 2026, with real disagreement. Total and monthly volume were not measured. [Findings](milestone-0-findings.md).
- 2026-12-31: The code lives in this GitHub repository.
- 2026-12-31: Topic definition and search terms aligned with the findings.
- 2026-12-31: All work happens in one place: this repository, in IntelliJ with Claude Code. Plan, findings, decisions and code live here.
- 2026-12-31: Only the Hacker News search API is used. On two test threads it returned the whole thread in one request. The official API needs one request per comment, and the only extra items it returned were dead or deleted (16 of 101).
- 2026-12-31: The database path is absolute and set by the npm scripts, because `mastra dev` resolves relative paths in another folder.
- 2026-12-31: An item edited at the source is overwritten. We record when it was first and last seen, but keep no earlier versions.
- 2026-12-31: Collected items live in `watcher.db`, apart from Mastra's own `mastra.db`, so run history can be deleted without losing items.
- 2026-12-31: Search matches exact words, because "Jev" also found "Jevons". One run covers one month and skips stories without comments. A later run picks up those that got comments since.
- 2026-12-31: Product names added as search terms. Without them, "Gemini Decision 2", "OpenJev" and a Strands Decider thread were missed (742 comments together).
- 2026-12-31: Milestone 1 is done. Ingesting December twice stored 287 items and no duplicates.
- 2026-12-31: Model calls go to OpenAI models through my company's LiteLLM proxy, with a virtual key for this project only. Limit: $10 a month. The proxy doesn't allow that as a key budget, so the key has $1 an hour, which only stops runaway bugs. We watch the monthly total ourselves.
- 2026-12-31: Triage starts with `gpt-6.1-sol` on the 50 labelled items, then `gpt-6-luna` runs on the same ones. Both returned structured output through the proxy. Only `gpt-6-luna` fits the budget for all four months (roughly $2 instead of $42).
- 2026-12-31: Triage rule: keep an item if it would help someone form an opinion about decision models. Keep experiences, arguments, comparisons, facts, and replies that add something in their thread. Drop jokes, thanks, general AI debate, and remarks about the website or title.
- 2026-12-31: I label the 50 items before seeing any model answers, so they don't influence me.

## Sources
- create-mastra options: https://mastra.ai/reference/cli/create-mastra
- Mastra docs: https://mastra.ai/docs
- Scheduled workflows: https://mastra.ai/docs/workflows/scheduled-workflows
- Framework comparison: https://langfuse.com/blog/2025-03-19-ai-agent-comparison
- Reddit changes: https://techcrunch.com/2026/09/30/reddit-is-killing-rss-feeds-ending-public-api-access-because-of-ai-bots/
- npm incident: https://snyk.io/blog/a-forgotten-contributor-account-compromised-the-entire-mastra-npm-package-scope/
- Telemetry and setup review: https://www.promptquorum.com/power-local-llm/mastra-review
