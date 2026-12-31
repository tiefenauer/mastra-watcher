import { z } from 'zod'

/** One post or comment, in the same shape whatever source it came from. */
export const itemSchema = z.object({
  /** Unique across sources, e.g. "hn:49933476". Deduplication relies on it. */
  id: z.string(),
  source: z.string(),
  kind: z.enum(['story', 'comment']),
  /** Id of the story the item belongs to. A story points to itself. */
  threadId: z.string(),
  parentId: z.string().nullable(),
  author: z.string(),
  title: z.string().nullable(),
  /** Plain text. Untrusted: anyone can write anything here. */
  text: z.string(),
  /** Link to the item itself, used as evidence. */
  url: z.string(),
  /** The page a story points to, if any. */
  linkedUrl: z.string().nullable(),
  publishedAt: z.string(),
})

export type Item = z.infer<typeof itemSchema>
