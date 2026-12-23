// node --test tools/vault.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';
const plain = new Map(), secret = new Map(); let broken = false; globalThis.box = { plain, secret, bad: () => broken };
const fake = { '@react-native-async-storage/async-storage': 'const m=box.plain;export default{getItem:async k=>m.get(k)??null,setItem:async(k,v)=>{m.set(k,v)},removeItem:async k=>{m.delete(k)}}',
  'expo-secure-store': 'const m=box.secret,ok=k=>{if(!/^[\\w.-]+$/.test(k))throw Error("bad key "+k);if(box.bad())throw Error("locked")};export const getItemAsync=async k=>{ok(k);return m.get(k)??null},setItemAsync=async(k,v)=>{ok(k);m.set(k,v)},deleteItemAsync=async k=>{ok(k);m.delete(k)}' };
registerHooks({ resolve: (id, at, next) => (fake[id] ? { url: `data:text/javascript,${encodeURIComponent(fake[id])}`, shortCircuit: true } : next(id, at)) });
const { load, save, wipe } = await import('../src/data/vault.ts'), key = 'smartbuy:member:ann+1@home.na', me = { first: 'Ann', card: 'SB-1111-2222', mobile: '0811234567' }, all = { me: { ...me, photo: 'data:abc' }, hearts: ['rice'] };
const open = () => [...plain.values()].join(' ');
test('personal details stay out of ordinary storage and come back whole', async () => {
  await save(key, all); assert.ok(!/Ann|1111|0811/.test(open())); assert.ok([...secret.values()].every((v) => v.length < 2048)); assert.deepEqual(await load(key), all);
  await save(key, { ...all, me }); assert.deepEqual(await load(key), { me, hearts: ['rice'] });
});
test('an older account moves over at its next save', async () => { const old = 'smartbuy:member:old'; plain.set(old, JSON.stringify(all)); assert.deepEqual(await load(old), all); await save(old, all); assert.ok(!plain.get(old).includes('Ann')); assert.deepEqual(await load(old), all); });
test('quick saves end with the last one', async () => { for (let i = 0; i < 9; i++) save(key, { me: { ...me, first: `N${i}` }, hearts: [i] }); assert.deepEqual(await load(key), { me: { ...me, first: 'N8' }, hearts: [8] }); });
test('nothing is lost when protected storage fails', async () => { broken = true; await save(key, { me: { ...me, first: 'Bea' }, hearts: [] }); assert.equal((await load(key)).me.first, 'Bea'); broken = false; await save(key, { me: { ...me, first: 'Bea' }, hearts: [] }); assert.ok(!open().includes('Bea')); assert.equal((await load(key)).me.first, 'Bea'); });
test('the rest survives without the protected part', async () => { secret.clear(); assert.deepEqual(await load(key), { hearts: [] }); assert.equal(await load('none'), null); });
test('deleting leaves nothing behind', async () => { await save(key, all); await wipe(key); assert.equal(await load(key), null); assert.ok(![...plain.keys(), ...secret.values()].some((x) => x.includes('ann+1') || x.includes('Ann'))); });
