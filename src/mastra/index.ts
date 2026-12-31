import { Mastra } from '@mastra/core/mastra'
import { LibSQLStore } from '@mastra/libsql'
import { mastraDbUrl } from '../databases.ts'
import { fetchHnThread } from './tools/fetch-hn-thread.ts'
import { ingest } from './workflows/ingest.ts'
import { ingestTopic } from './workflows/ingest-topic.ts'

export const mastra = new Mastra({
  tools: { fetchHnThread },
  workflows: { ingestTopic, ingest },
  storage: new LibSQLStore({ id: 'mastra-storage', url: mastraDbUrl }),
})
