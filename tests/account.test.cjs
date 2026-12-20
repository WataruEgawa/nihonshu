const {test} = require('node:test');
const assert = require('node:assert/strict');
const create = require('../game/account.js');
const rules = require('../game/rules.js');
test('account backup refuses guests without invoking data APIs', async () => {
  const account=create({client:()=>({auth:{getUser:async()=>({data:{user:null}})},from:()=>{throw Error('unexpected')}}), rules,store:{snapshot:()=>rules.createState()}});
  await assert.rejects(account.readBackup(),/Authentication required/);
  await assert.rejects(account.saveBackup(null),/Authentication required/);
  await assert.rejects(account.readEntitlements(),/Authentication required/);
});
test('explicit backup strips device-local age confirmation; restore rejects forged age', async () => {
  const state=rules.createState(); state.ageOk=true;
  let sent, restored;
  const c={auth:{getUser:async()=>({data:{user:{id:'u'}}})},from:()=>({insert:v=>{sent=v;return{select:()=>({single:async()=>({data:v})})}}})};
  const account=create({client:()=>c,rules,store:{snapshot:()=>state,readSave:v=>rules.validState(v)?v:null,importText:v=>{restored=JSON.parse(v);return 0;}}});
  await account.saveBackup(null);
  assert.equal(sent.user_id,'u'); assert.equal(sent.payload.ageOk,null); assert.equal(sent.revision,1);
  assert.equal(account.restoreBackup({payload:{...sent.payload,ageOk:true}}),null);
  assert.equal(account.restoreBackup({payload:sent.payload}),0); assert.equal(restored.data.ageOk,null);
});
