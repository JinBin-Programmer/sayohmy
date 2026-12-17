import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const ctx = { structuredClone };
vm.createContext(ctx);
vm.runInContext(await readFile(new URL('../../editor/local-drafts.js', import.meta.url), 'utf8'), ctx);
const { createStore, copy } = ctx.SOMLocalDrafts;

// Controllable IndexedDB double: a request may succeed before the transaction
// commits, and any failure must roll back all writes in the transaction.
function fakeIDB() {
  const rows = new Map();
  let failKey, failCommit = false, commits = 0;
  const db = {
    objectStoreNames: { contains: () => true },
    transaction() {
      const pending = new Map();
      let aborted = false;
      const tx = {
        objectStore: () => ({
          get: key => ({ result: structuredClone(rows.get(key)) }),
          getAllKeys: () => ({ result: [...rows.keys()] }),
          put(value, key) {
            if (key === failKey) throw Error('quota');
            pending.set(key, structuredClone(value));
            return { result: key };
          }
        }),
        abort() { aborted = true; tx.onabort?.(); },
      };
      setTimeout(() => {
        if (aborted) return;
        if (failCommit) { tx.abort(); return; }
        for (const [k, v] of pending) rows.set(k, v);
        commits++;
        tx.oncomplete?.();
      }, 5);
      return tx;
    }
  };
  return {
    open() { const req = { result: db }; queueMicrotask(() => req.onsuccess()); return req; },
    failOn(key) { failKey = key; },
    failAfterRequests(value) { failCommit = value; },
    commits: () => commits,
    rows
  };
}

const idb = fakeIDB(), store = createStore(idb);
const draft = { template: 'chat', fields: { text: 'original', photo: 'data:image/png;base64,AAAA' } };
const next = { template: 'chat', fields: { text: 'new' } };
const writing = store.save('chat', draft);
draft.fields.text = 'mutated after save';
assert.equal(idb.commits(), 0);
assert.equal(await writing, true);
assert.equal(idb.rows.get('draft:chat').fields.text, 'original');
assert.equal(idb.rows.get('last'), 'chat');
assert.deepEqual((await store.keys()).sort(), ['draft:chat', 'last']);
const original = await store.get('draft:chat');
assert.equal(await store.replace('chat', original, next), true);
assert.deepEqual(await store.get('backup:chat'), original);
assert.deepEqual(await store.get('draft:chat'), next);

idb.failOn('draft:chat');
assert.equal(await store.replace('chat', next, original), false);
assert.deepEqual(await store.get('backup:chat'), original);
assert.deepEqual(await store.get('draft:chat'), next);
idb.failOn(undefined);
idb.failAfterRequests(true);
assert.equal(await store.save('chat', original), false);
idb.failAfterRequests(false);
assert.deepEqual(await store.get('draft:chat'), next);
assert.equal(await createStore({ open() { throw Error('storage disabled'); } }).save('chat', next), false);
assert.equal(await createStore({ open() { throw Error('storage disabled'); } }).get('draft:chat'), null);

const keys = ['title','idle','saving','saved','failed','save','download','restore','confirm','jump','recovered'];
for (const lang of ['zh','zh-Hant','en','es','pt','fr','de','id','ms','ja','ko']) {
  for (const key of keys) assert.ok(copy(lang, key) && copy(lang, key) !== key, lang + ':' + key);
}
console.log('PASS: transaction completion, snapshot isolation, full-media checkpoint, atomic rollback, unavailable storage, 11-language copy coverage');
