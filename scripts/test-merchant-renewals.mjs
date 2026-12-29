import assert from "node:assert/strict";
import {merchantChoice} from "../lib/merchant-choice.js";
import {rankWallet} from "../lib/rupay-value.js";
import {thresholdStatus,cycleInfo,indiaDay,listedFee} from "../lib/renewals.js";
for(const [merchant,key] of Object.entries({
 "Swiggy Instamart":"grocery","Swiggy":"dining","Dinner at ITC":"dining",
 "Amazon Fresh":"grocery","MakeMyTrip hotel":"hotels","MakeMyTrip flight":"flights",
 "Uber":"travel","flipkart":"general","Kitchenware":undefined,"Ola":"travel",
 "International restaurant":"international","Unknown store":undefined
}))assert.equal(merchantChoice(merchant).category,key,merchant);
const wallet=[{card_name:"A"},{card_name:"B"}];
const rules=[
 {card_name:"A",category:"grocery",channel:"domestic",value_rate_percent:5,cap_amount:500},
 {card_name:"B",category:"general",channel:"any",value_rate_percent:2}
];
const best=(name,n)=>rankWallet(wallet,rules,n,merchantChoice(name).category)[0];
assert.equal(best("Blinkit",500).card.card_name,"A");
assert.equal(best("Blinkit",2000).card.card_name,"B");
assert.equal(best("Blinkit",0).ranked,false);
assert.equal(indiaDay(new Date("2026-12-31T18:30Z")),"2027-01-01");
assert.equal(cycleInfo("2024-02-29").end,"2025-02-28");
assert.equal(cycleInfo("2026-01-31",3).end,"2026-04-30");
assert.equal(cycleInfo("2026-02-30"),null);
assert.equal(listedFee("HDFC Regalia Gold"),2500);
assert.equal(listedFee("Random card"),null);
const rule={target_amount:100000,progress_field:"annual_spend"};
const entry={annual_spend:91000,cycle_start:"2026-01-01"};
const near=thresholdStatus(rule,entry,"2026-07-02");
assert.equal(near.remaining,9000);
assert.equal(near.alert,true);
assert.equal(thresholdStatus(rule,entry,"2027-01-01").current,false);
assert.equal(thresholdStatus(rule,{...entry,annual_spend:100000},"2026-12-29").alert,false);
assert.equal(thresholdStatus(rule,{annual_spend:100000},"2026-12-29").current,false);
console.log("Merchant categories, caps and renewal cycles passed");
