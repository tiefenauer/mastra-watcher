import { createClient } from '@libsql/client'
import { createStep, createWorkflow } from '@mastra/core/workflows'
import { z } from 'zod'
import { watcherDbUrl } from '../../databases.ts'
import { hnNodeSchema, toItem } from '../../hacker-news.ts'
import { itemSchema } from '../../item.ts'
import { saveItems } from '../../item-store.ts'
import { topicIds } from '../../topics/index.ts'
import { fetchHnThread } from '../tools/fetch-hn-thread.ts'

export const threadSchema = z.object({
  storyId: z.number().int().positive(),
  topicId: z.enum(topicIds),
})

const normalise = createStep({
  id: 'normalise',
  inputSchema: z.object({ nodes: z.array(hnNodeSchema) }),
  outputSchema: z.object({ items: z.array(itemSchema), skipped: z.number() }),
  execute: async ({ inputData }) => {
    const items = inputData.nodes.map(toItem).filter(item => item !== null)
    return { items, skipped: inputData.nodes.length - items.length }
  },
})

export const countsSchema = z.object({
  new: z.number(),
  changed: z.number(),
  unchanged: z.number(),
  skipped: z.number(),
})

const db = createClient({ url: watcherDbUrl })

// Safe to repeat: Mastra may run a step again after a restart.
const store = createStep({
  id: 'store',
  inputSchema: normalise.outputSchema,
  outputSchema: countsSchema,
  execute: async ({ inputData, getInitData }) => ({
    ...(await saveItems(db, inputData.items, threadSchema.parse(getInitData()).topicId)),
    skipped: inputData.skipped,
  }),
})

/** Ingests one thread for a topic. */
export const ingest = createWorkflow({
  id: 'ingest',
  inputSchema: threadSchema,
  outputSchema: countsSchema,
})
  .tool(fetchHnThread, { retries: 2 })
  .then(normalise)
  .then(store)
  .commit()
