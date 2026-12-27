import assert from 'node:assert/strict';
import {conversion,rankWallet,iciciCards} from '../lib/rupay-value.js';
import {buildMonthlyPlan} from '../lib/monthly-plan.js';
import {monthlyPlanCsv} from '../lib/plan-export.js';
const wallet=iciciCards.map(card_name=>({card_name}));
for(const name of iciciCards){
 const quotes={[name]:{points:"2000",discount:"360"}};
 const rank=(method="card")=>rankWallet(wallet,[],1000,"general",{quotes,method}).filter(c=>c.ranked);
 const plan=()=>buildMonthlyPlan({wallet,quotes,rules:[],spend:{general:1000},categories:[{key:"general"}]});
 assert.equal(conversion(name),undefined);
 assert.equal(conversion(name,quotes).paise,18);
 assert.equal(rank().length,0);
 assert.equal(plan().optimized,0);
 quotes[name].enabled=true;
 assert.equal(rank().length,1);
 assert.equal(rank()[0].card.card_name,name);
 assert.equal(rank("online")[0].value,3.6);
 assert.equal(rank()[0].rule.verified_at,null);
 assert.equal(rank("qr").length,0);
 assert.equal(plan().optimized,3.6);
 assert.ok(monthlyPlanCsv(plan()).includes("Personal iShop estimate"));
 assert.ok(!JSON.stringify(plan().preferences).includes("360"));
 for(const bad of ["0","-1","1e3","",Infinity,"0.001","abc"]){
  quotes[name].points=bad;
  assert.equal(rank().length,0);
  quotes[name].points="2000";quotes[name].discount=bad;
  assert.equal(plan().optimized,0);
  quotes[name].discount="360";
 }
}
console.log('All 3 ICICI personal quotes passed including opt-in, no cross-card fallback, invalid inputs, export and channel checks');
