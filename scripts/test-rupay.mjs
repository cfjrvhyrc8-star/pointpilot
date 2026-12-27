import assert from "node:assert/strict";
import {RUPAY,filterRupay} from "../lib/rupay.js";
import {cardNamesMatch} from "../lib/card-identity.js";
assert.equal(RUPAY.length,20);
assert.equal(new Set(RUPAY.map(c=>c.label)).size,20);
for(const c of RUPAY){
 assert.equal(new URL(c.source).protocol,"https:");
 assert.equal(RUPAY.filter(x=>cardNamesMatch(c.label,x.label)).length,1);
 assert.deepEqual(filterRupay(c.label,c.category),[c]);
}
assert.equal(filterRupay("first earn","UPI").length,1);
assert.equal(filterRupay("ICICI","Fuel")[0].name,"HPCL Super Saver");
assert.equal(filterRupay("ixigo","Fuel").length,0);
assert.equal(cardNamesMatch("Tata Neu Infinity","HDFC Bank Tata Neu Infinity RuPay"),false);
console.log("RuPay shortlist, sources, search and variant isolation passed.");
