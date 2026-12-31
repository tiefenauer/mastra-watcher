import type { Topic } from '../topic.ts'

export const decisionModels: Topic = {
  name: 'Decision Models',
  description:
    'Models or APIs that choose from given options, or score them, and return probabilities ' +
    'instead of generated text, starting with Jev (TypeSafe AI) in September 2026. Includes ' +
    'comparable models from other vendors and open projects, and discussion of the approach ' +
    'compared with LLMs and classic classifiers.',
  noise: [
    "Daniel Kahneman's book Thinking, Fast and Slow",
    'System 1 / System 2 reasoning in LLMs',
    'Decision models in the sense of business rules',
    'General AI debate inside matching threads',
  ],
  // "System One", "System 1" and "S1" are left out: too noisy alone.
  searchTerms: [
    'Jev', 'TypeSafe AI', 'decision model', 'decision models', 'Decisions API', 'System One models',
    // Product names, for threads that use none of the general terms. Each one
    // found extra threads when tried. Add new products here.
    'Gemini Decision', 'Microsoft-Decision-1', 'Nemotron 3.5 Decision', 'Strands Decider',
    'OpenJev', 'Clef', 'Laya',
  ],
  since: '2026-09-01',
}
