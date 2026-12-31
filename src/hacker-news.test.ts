import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { findStories, flatten, htmlToText, toItem } from './hacker-news.ts'

const node = (id: number, parent: number | null, extra = {}) => ({
  id, type: parent ? 'comment' : 'story', parent_id: parent, story_id: 1, author: 'someone',
  title: null, text: 'hi', url: null, created_at: '2026-10-13T14:54:11.000Z', children: [], ...extra,
})

test('flatten keeps every nested reply', () => {
  const tree = node(1, null, { children: [node(2, 1, { children: [node(3, 2)] }), node(4, 1)] })
  assert.deepEqual(flatten(tree).map(n => n.id).sort(), [1, 2, 3, 4])
})

test('toItem links a reply to its parent, thread and evidence', () => {
  const item = toItem(flatten(node(3, 2))[0]!)
  assert.equal(item?.id, 'hn:3')
  assert.equal(item?.parentId, 'hn:2')
  assert.equal(item?.threadId, 'hn:1')
  assert.equal(item?.url, 'https://news.ycombinator.com/item?id=3')
})

test('toItem skips deleted nodes', () => {
  assert.equal(toItem(flatten(node(3, 2, { author: null, text: null }))[0]!), null)
})

test('htmlToText decodes entities, keeps paragraphs and full links', () => {
  assert.equal(
    htmlToText('It&#x27;s <i>ok</i><p>See <a href="https:&#x2F;&#x2F;a.b&#x2F;long" rel="nofollow">https:&#x2F;&#x2F;a.b&#x2F;lo...</a>'),
    "It's ok\n\nSee https://a.b/long",
  )
  assert.equal(htmlToText('use &amp;lt; and a &lt; b'), 'use &lt; and a < b')
})

const topic = { name: 'Test', description: '', noise: [], searchTerms: ['a', 'b'], since: '2026-09-15' }

function mockSearch(t: TestContext, reply: (query: string) => object) {
  const urls: URL[] = []
  t.mock.method(globalThis, 'fetch', async (input: string) => {
    const url = new URL(input)
    urls.push(url)
    return Response.json(reply(url.searchParams.get('query')!))
  })
  return urls
}

test('findStories returns a story matching two terms once', async t => {
  const urls = mockSearch(t, q => q === '"a"'
    ? { nbHits: 2, hits: [{ objectID: '1' }, { objectID: '2' }] }
    : { nbHits: 1, hits: [{ objectID: '2' }] })
  assert.deepEqual(await findStories(topic, '2026-12'), [1, 2])
  const from = Date.UTC(2026, 11, 1) / 1000, to = Date.UTC(2027, 0, 1) / 1000
  assert.equal(urls[0]?.searchParams.get('numericFilters'), `created_at_i>=${from},created_at_i<${to},num_comments>0`)
})

test('findStories respects the start of the topic', async t => {
  const urls = mockSearch(t, () => ({ nbHits: 0, hits: [] }))
  await findStories(topic, '2026-09')
  assert.match(urls[0]!.searchParams.get('numericFilters')!, new RegExp(`>=${Date.UTC(2026, 8, 15) / 1000},`))
  await assert.rejects(findStories(topic, '2026-08'), /before the topic starts/)
})

test('findStories fails rather than dropping stories', async t => {
  mockSearch(t, () => ({ nbHits: 5, hits: [{ objectID: '1' }] }))
  await assert.rejects(findStories(topic, '2026-12'), /matches 5 stories/)
})
