import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import { fetchThread, hnNodeSchema } from '../../hacker-news.ts'

export const fetchHnThread = createTool({
  id: 'fetch-hn-thread',
  description: 'Fetches a Hacker News story and all its comments',
  inputSchema: z.object({ storyId: z.number().int().positive() }),
  outputSchema: z.object({ nodes: z.array(hnNodeSchema) }),
  execute: async ({ storyId }, context) => ({
    nodes: await fetchThread(storyId, context?.abortSignal),
  }),
})
