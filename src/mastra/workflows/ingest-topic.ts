import { createStep, createWorkflow } from '@mastra/core/workflows'
import { z } from 'zod'
import { findStories } from '../../hacker-news.ts'
import { topicIds, topics } from '../../topics/index.ts'
import { countsSchema, ingest, threadSchema } from './ingest.ts'

const inputSchema = z.object({
  topicId: z.enum(topicIds),
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).describe('Month to ingest, e.g. 2026-12'),
})

const findStoriesStep = createStep({
  id: 'find-stories',
  inputSchema,
  outputSchema: z.array(threadSchema),
  retries: 2,
  execute: async ({ inputData: { topicId, month } }) =>
    (await findStories(topics[topicId], month)).map(storyId => ({ storyId, topicId })),
})

const summarise = createStep({
  id: 'summarise',
  inputSchema: z.array(countsSchema),
  outputSchema: countsSchema.extend({ stories: z.number() }),
  execute: async ({ inputData }) => {
    const total = { stories: inputData.length, new: 0, changed: 0, unchanged: 0, skipped: 0 }
    for (const counts of inputData) {
      total.new += counts.new
      total.changed += counts.changed
      total.unchanged += counts.unchanged
      total.skipped += counts.skipped
    }
    return total
  },
})

/** Finds a topic's stories of one month and ingests each thread. */
export const ingestTopic = createWorkflow({
  id: 'ingest-topic',
  inputSchema,
  outputSchema: summarise.outputSchema,
})
  .then(findStoriesStep)
  .foreach(ingest, { concurrency: 3 }) // Few at a time, to go easy on a free API.
  .then(summarise)
  .commit()
