import {TOP_CARDS} from "./card-catalog.js";
import {cardNamesMatch} from "./card-identity.js";

const tags={
 general:["Everyday","General spend","Shopping","Online spend","Cashback"],
 dining:["Dining","Restaurants"],travel:["Travel"],
 flights:["Air miles","Air India","Premium travel","Travel"],
 hotels:["Hotels","Marriott"],international:["International","Zero forex"]
};
const clean=name=>String(name||"").toLowerCase().replace(/\b(rupay|visa|mastercard|credit|card|bank|edition)\b/g,"").replace(/[^a-z0-9]/g,"");
export function alreadyOwned(card,wallet){
 const full=card.issuer+" "+card.name;
 return wallet.some(row=>{
  const value=typeof row==="string"?row:row.card_name||row.name;
  const key=clean(value),product=clean(card.name);
  return cardNamesMatch(value,full)||cardNamesMatch(value,card.name)||
   (!!key&&(key===clean(full)||key===product||product.length>=5&&key.endsWith(product)));
 });
}

export function spendShortlist(wallet,spend){
 const amounts=Object.keys(tags).map(key=>[key,Number(spend[key])]);
 if(amounts.some(([,n])=>!Number.isFinite(n)||n<0))return [];
 const matches=TOP_CARDS.filter(card=>!alreadyOwned(card,wallet)).map(card=>{
  const reasons=amounts.filter(([key,n])=>n>0&&card.bestFor.some(tag=>tags[key].includes(tag)));
  return {card,reasons,total:reasons.reduce((sum,[,n])=>sum+n,0)};
 }).filter(m=>m.total>0).sort((a,b)=>b.total-a.total||a.card.rank-b.card.rank);
 // Cover different spending categories before repeating a single one.
 const covered=new Set(),first=[],rest=[];
 for(const match of matches){
  (match.reasons.some(([key])=>!covered.has(key))?first:rest).push(match);
  match.reasons.forEach(([key])=>covered.add(key));
 }
 return first.concat(rest).slice(0,3);
}
