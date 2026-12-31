import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { createClient, type Client } from '@libsql/client'
import type { Item } from './item.ts'
import { saveItems } from './item-store.ts'

const item = (id: string, text = 'hi'): Item => ({
  id, source: 'hacker-news', kind: 'comment', threadId: 'hn:1', parentId: 'hn:1', author: 'someone',
  title: null, text, url: 'https://example.com', linkedUrl: null, publishedAt: '2026-10-13T14:54:11.000Z',
})

async function withDb(run: (db: Client) => Promise<void>) {
  const dir = mkdtempSync(join(tmpdir(), 'watcher-'))
  const db = createClient({ url: `file:${join(dir, 'test.db')}` })
  try { await run(db) } finally { db.close(); rmSync(dir, { recursive: true }) }
}

test('saving twice creates no duplicates', () => withDb(async db => {
  const items = [item('hn:2'), item('hn:3')]
  assert.deepEqual(await saveItems(db, items, 'a'), { new: 2, changed: 0, unchanged: 0 })
  assert.deepEqual(await saveItems(db, items, 'a'), { new: 0, changed: 0, unchanged: 2 })
  assert.equal((await db.execute('SELECT * FROM items')).rows.length, 2)
}))

test('an edited item is overwritten but keeps firstSeenAt', () => withDb(async db => {
  await saveItems(db, [item('hn:2')], 'a', new Date('2026-01-01'))
  assert.deepEqual(await saveItems(db, [item('hn:2', 'edited')], 'a', new Date('2026-01-02')), { new: 0, changed: 1, unchanged: 0 })
  const row = (await db.execute('SELECT * FROM items')).rows[0]!
  assert.equal(row.text, 'edited')
  assert.equal(row.firstSeenAt, '2026-01-01T00:00:00.000Z')
  assert.equal(row.lastSeenAt, '2026-01-02T00:00:00.000Z')
}))

test('a failure part-way saves nothing', () => withDb(async db => {
  const broken = { ...item('hn:3'), author: null } as unknown as Item
  await assert.rejects(saveItems(db, [item('hn:2'), broken], 'a'))
  assert.equal((await db.execute('SELECT * FROM items')).rows.length, 0)
}))

test('an item found for two topics is stored once and linked to both', () => withDb(async db => {
  await saveItems(db, [item('hn:2')], 'a')
  assert.deepEqual(await saveItems(db, [item('hn:2')], 'b'), { new: 0, changed: 0, unchanged: 1 })
  await saveItems(db, [item('hn:2')], 'b')
  assert.equal((await db.execute('SELECT * FROM items')).rows.length, 1)
  const links = await db.execute('SELECT topicId FROM item_topics ORDER BY topicId')
  assert.deepEqual(links.rows.map(row => row.topicId), ['a', 'b'])
}))
