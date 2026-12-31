import assert from 'node:assert/strict'
import { test } from 'node:test'
import { flatten, htmlToText, toItem } from './hacker-news.ts'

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
