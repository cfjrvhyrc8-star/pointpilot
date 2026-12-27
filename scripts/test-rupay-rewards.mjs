import assert from "node:assert/strict";
import {RUPAY} from "../lib/rupay.js";
import {estimateRupay,rewardOptions} from "../lib/rupay-rewards.js";
const expected=[[5,15],[10,100,50],[5,10],[10],[25,100],[10,60,30],[2.5,10],[10,30,20],[200],[8],[10,20,30],[20],[6],[20,10],[6,60],[20,10,40],[20,10,40],[10],[12],[12]];
let n=0;
for(const [i,{label}] of RUPAY.entries()){
 const opts=rewardOptions(label);
 assert.equal(opts.length,expected[i].length,label);
 for(const [j,r] of opts.entries()){
  n++;
  assert.equal(new URL(r.source).protocol,"https:");
  assert.equal(estimateRupay(label,j,1000).value,expected[i][j],label);
  if(r.cap){
   assert.equal(estimateRupay(label,j,1000,r.cap-1).value,1);
   assert.equal(estimateRupay(label,j,1000,r.cap).value,0);
  }
  if(r.block)assert.equal(estimateRupay(label,j,r.block-0.01).value,0);
 }
 assert.equal(estimateRupay(label,opts.length,100),null);
}
const calc=(rank,amt)=>estimateRupay(RUPAY[rank-1].label,0,amt)?.value;
assert.equal(calc(13,2000),13);
assert.equal(calc(13,2001),39);
assert.equal(calc(11,99.99),0);
assert.equal(calc(11,100),1);
for(const amt of ["",-1,NaN,Infinity,1.234,0])assert.equal(calc(1,amt),undefined);
assert.equal(estimateRupay("Tata Neu Plus",0,1000),null);
console.log(n,"scenarios passed across 20 RuPay cards");
