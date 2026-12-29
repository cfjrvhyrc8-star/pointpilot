import assert from "node:assert/strict";
import {TOP_CARDS} from "../lib/card-catalog.js";
import {spendShortlist,alreadyOwned} from "../lib/spend-shortlist.js";
const spend={general:0,dining:9000,travel:0,hotels:500,international:0,flights:0};
assert.equal(TOP_CARDS.length,75);
for(const card of TOP_CARDS){
 assert.ok(card.source.startsWith("https://"));
 assert.ok(alreadyOwned(card,[{card_name:card.issuer+" "+card.name}]));
}
assert.ok(alreadyOwned(TOP_CARDS[13],["HDFC Regalia Gold"]));
const list=spendShortlist([],spend);
assert.equal(list[0].total,9000);
assert.ok(list.some(m=>m.total===500));
assert.equal(spendShortlist([],{...spend,hotels:20000})[0].total,20000);
assert.deepEqual(spendShortlist([],{...spend,dining:0,hotels:0}),[]);
assert.deepEqual(spendShortlist(TOP_CARDS.map(c=>c.name),spend),[]);
assert.ok(!spendShortlist([list[0].card.name],spend).some(m=>m.card===list[0].card));
console.log("75 products, spend changes and owned exclusions passed");
