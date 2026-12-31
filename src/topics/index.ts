import type { Topic } from '../topic.ts'
import { decisionModels } from './decision-models.ts'

/** All topics. The key is stored with each item, so don't rename it. */
export const topics = {
  'decision-models': decisionModels,
} satisfies Record<string, Topic>

export type TopicId = keyof typeof topics

export const topicIds = Object.keys(topics) as TopicId[]
