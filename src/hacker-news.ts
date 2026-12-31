import { z } from 'zod'
import type { Item } from './item.ts'

/** The fields we use from https://hn.algolia.com/api/v1/items/:id */
export const hnNodeSchema = z.object({
  id: z.number(),
  type: z.string(),
  parent_id: z.number().nullable(),
  story_id: z.number().nullable(),
  author: z.string().nullable(),
  title: z.string().nullable(),
  text: z.string().nullable(),
  url: z.string().nullable(),
  created_at: z.string(),
})

export type HnNode = z.infer<typeof hnNodeSchema>

/** Fetches a story and all its comments in one request, as a flat list. */
export async function fetchThread(storyId: number, signal?: AbortSignal): Promise<HnNode[]> {
  const timeout = AbortSignal.timeout(20_000)
  const response = await fetch(`https://hn.algolia.com/api/v1/items/${storyId}`, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
  if (!response.ok) throw new Error(`Hacker News returned ${response.status} for item ${storyId}`)
  return flatten(await response.json())
}

/** The API nests replies in `children`; parent_id keeps the structure once flat. */
export function flatten(root: unknown): HnNode[] {
  const nodes: HnNode[] = []
  const queue = [root]
  for (const node of queue) {
    nodes.push(hnNodeSchema.parse(node))
    queue.push(...((node as { children?: unknown[] }).children ?? []))
  }
  return nodes
}

/** Converts to the common format. Returns null for deleted nodes, which have no author. */
export function toItem(node: HnNode): Item | null {
  if (!node.author || (node.type !== 'story' && node.type !== 'comment')) return null
  return {
    id: `hn:${node.id}`,
    source: 'hacker-news',
    kind: node.type,
    threadId: `hn:${node.story_id ?? node.id}`,
    parentId: node.parent_id === null ? null : `hn:${node.parent_id}`,
    author: node.author,
    title: node.title,
    text: htmlToText(node.text ?? ''),
    url: `https://news.ycombinator.com/item?id=${node.id}`,
    linkedUrl: node.url,
    publishedAt: new Date(node.created_at).toISOString(),
  }
}

/** Covers the few tags Hacker News allows: p, a, i, pre and code. */
export function htmlToText(html: string): string {
  return html
    // Link texts are shortened with "...", so keep the full address instead.
    .replace(/<a\s[^>]*href="([^"]*)"[^>]*>.*?<\/a>/gs, '$1')
    .replace(/<p>/g, '\n\n')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    // Last, so that "&amp;lt;" becomes "&lt;" and not "<".
    .replace(/&amp;/g, '&')
    .trim()
}
