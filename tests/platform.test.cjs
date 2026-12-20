const {test} = require('node:test');
const assert = require('node:assert/strict');
const create = require('../game/platform.js');
function memory() {
  const map = new Map();
  return {getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k,v), removeItem: k => map.delete(k)};
}
function device(name = 'ios', local = memory()) {
  let stored = null, reject = false;
  const Preferences = {get: async () => ({value:stored}), set: async ({value}) => { if (reject) throw Error('unavailable'); stored=value; }};
  const root = {localStorage:local, Capacitor:{isNativePlatform:()=>true,getPlatform:()=>name,Plugins:{Preferences}}};
  return { root, local, get value(){return stored}, fail: () => {reject=true}, recover:()=>{reject=false} };
}
test('web does not use Capacitor or migrate browser storage', async () => {
  const localStorage=memory(), p=create({localStorage});
  await p.prepare(); assert.equal(p.storage(),localStorage); assert.equal(p.billing,'stripe');
});
test('native preferences preserve legacy values, serialize changes and permanently remove old keys', async () => {
  const d=device('android'); d.local.setItem('kamoshi-save','old');
  const p=create(d.root); await p.prepare();
  assert.equal(p.billing,'google_play'); assert.equal(p.storage().getItem('kamoshi-save'),'old');
  assert.equal(d.local.getItem('kamoshi-save'),null);
  p.storage().setItem('kamoshi-save','new'); p.storage().setItem('kamoshi-backup-1','backup');
  p.storage().removeItem('kamoshi-backup-1');
  assert.equal(await p.flush(),true);
  const again=create(d.root); await again.prepare();
  assert.equal(again.storage().getItem('kamoshi-save'),'new');
  assert.equal(again.storage().getItem('kamoshi-backup-1'),null);
});
test('native reload recovers a newer local write-ahead snapshot after preference failure', async () => {
  const d=device(); const p=create(d.root); await p.prepare(); d.fail();
  p.storage().setItem('kamoshi-save','latest'); assert.equal(await p.flush(),false);
  d.recover(); const again=create(d.root); await again.prepare();
  assert.equal(again.storage().getItem('kamoshi-save'),'latest');
  assert.equal(JSON.parse(d.value).data['kamoshi-save'],'latest');
});
test('native startup rejects unreadable preference data instead of overwriting it', async () => {
  const d=device(); await d.root.Capacitor.Plugins.Preferences.set({value:'invalid'});
  const p=create(d.root); await assert.rejects(p.prepare(),/Invalid native storage/);
  assert.equal(d.value,'invalid');
});
test('Android back forwards the WebView navigation state to the app', () => {
  const d = device('android');
  const handlers = {};
  d.root.Capacitor.Plugins.App = { addListener: async (id, handler) => { handlers[id] = handler; } };
  let history;
  create(d.root).onLifecycle({back: event => { history = event.canGoBack; }});
  handlers.backButton({ canGoBack: true });
  assert.equal(history, true);
});
