/** What to follow. A topic is data: no code should mention a specific one. */
export type Topic = {
  name: string
  /** What belongs to the topic. */
  description: string
  /** What the search may find that does not belong to it. */
  noise: string[]
  /** Matched as exact words or phrases. A story needs to match only one. */
  searchTerms: string[]
  /** First day of interest, e.g. "2026-09-01". Older stories are ignored. */
  since: string
}
