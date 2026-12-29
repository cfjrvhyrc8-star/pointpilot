import assert from 'node:assert/strict';
import {saveWalletCard} from '../lib/wallet-save.js';
const auth=async()=>({data:{user:{id:"a"}}});
async function run({card_name=" Test ",points="0",currency="",getUser=auth,single}={}){
 const state={writes:0};
 const client=()=>({auth:{getUser},from:()=>({
  insert(row){state.writes++;state.row=row;return this},
  select(){return this},abortSignal(s){state.signal=s;return this},
  single:single||(()=>({data:{...state.row,id:1},status:201,error:null}))
 })});
 await saveWalletCard({client,userId:"a",form:{card_name,points,currency,role:""},
 setSaving:v=>state.saving=v,setError:v=>state.error=v,onSuccess:v=>state.card=v},20);
 assert.ok(!state.saving);
 return state;
}
for(const currency of ["30000","30,000","३००००"]){
 const wrong=await run({points:"",currency});
 assert.equal(wrong.writes,0);
 assert.match(wrong.error,/balance/);
}
assert.equal((await run({currency:"Club Miles"})).card.currency,"Club Miles");
const ok=await run();
assert.equal(ok.card.currency,"Reward points");
assert.equal(ok.card.role,"Travel / rewards");
assert.equal(ok.card.points,0);assert.equal(ok.card.card_name,"Test");assert.equal(ok.writes,1);
assert.equal((await run({points:""})).card.points,0);
assert.equal((await run({points:"1250"})).card.points,1250);
for(const points of [" ","-1","1.1","NaN","Infinity"])assert.equal((await run({points})).writes,0);
let resume;
for(const getUser of [async()=>({data:{user:{id:"b"}}}),async()=>{throw Error()},()=>new Promise(r=>resume=r)]){
 const s=await run({getUser});assert.match(s.error,/verify/);
 if(resume){resume(await auth());await new Promise(r=>setTimeout(r,1))}
 assert.equal(s.writes,0);
}
for(const single of [()=>Promise.reject(Error()),()=>({data:{id:1,user_id:"b"},error:null,status:201}),()=>new Promise(()=>{})]){
 const s=await run({single});assert.equal(s.writes,1);assert.equal(s.card,undefined);assert.match(s.error,/Reload/);
}
console.log("Wallet save recovery passed");

assert.equal((await run({card_name:"0000 0000 0000 0000"})).writes,0);
