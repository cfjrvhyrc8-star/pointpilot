import {RUPAY} from "./rupay.js";

const sbi="https://www.sbicard.com/en/personal/credit-cards/";
const axis="https://www.axis.bank.in/cards/credit-card/";
const schedule="https://www.axis.bank.in/docs/default-source/default-document-library/credit-card/sosc-credit-cards.pdf";
const hdfc="https://www.hdfc.bank.in/credit-cards/";
const adani="https://www.icici.bank.in/personal-banking/cards/credit-card/adani-icici-credit-card/";

// Directory entries only. Product order is not a return estimate.
const entries=[
 ...RUPAY.filter(c=>c.name!=="Tata Neu Infinity").map(c=>[c.issuer,c.name+" RuPay",c.category,c.source,c.note]),
 ...[
  ["SimplySAVE","Everyday","simplysave-sbi-card"],
  ["SimplyCLICK","Online spend","simplyclick-sbi-card"],
  ["BPCL OCTANE","Fuel","bpcl-sbi-card-octane"],
  ["Titan","Shopping","titan-sbi-card"],
  ["PRIME","Dining","sbi-card-prime"],
  ["PULSE","Health","sbi-card-pulse"],
  ["ELITE","Lifestyle","sbi-card-elite"]
 ].map(([name,tag,path])=>["SBI Card",name,tag,sbi+path+".html"]),
 ["HDFC Bank","Millennia","Online spend",hdfc+"millennia-credit-card"],
 ["HDFC Bank","MoneyBack+","Shopping",hdfc+"moneyback-plus-credit-card"],
 ["ICICI Bank","Adani One Platinum","Travel",adani+"platinum-card"],
 ["ICICI Bank","Adani One Signature","Travel",adani+"signature-credit-card"],
 ...[
  ["Horizon","Air miles","axis-horizon-credit-card"],
  ["Magnus","Premium travel","axis-bank-magnus-credit-card"],
  ["IndianOil","Fuel","indianoil-axis-bank-credit-card"],
  ["Select","Lifestyle","axis-bank-select-credit-card"],
  ["NEO","Offers"],["MY ZONE","Lifestyle"],["AURA","Health"],
  ["Cashback","Cashback"],["Rewards","Rewards"],["Privilege","Lifestyle"],
  ["Samsung Signature","Samsung"],["Samsung Infinite","Samsung"],
  ["Shoppers Stop","Shopping"],["IKEA Family","IKEA"],["IndianOil Premium","Fuel"]
 ].map(([name,tag,path])=>["Axis Bank",name,tag,path?axis+path:schedule])
];

export const additions=entries.map(([issuer,name,tag,source,note],index)=>({
 issuer,name,rank:31+index,tier:name.endsWith(" RuPay")?"RuPay":"Directory",
 bestFor:[tag],source,fee:null,forex:null,score:null,
 earn:note||"Check eligible purchases, exclusions and reward limits with the issuer."
}));
