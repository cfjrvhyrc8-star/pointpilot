import {TOP_CARDS} from "./card-catalog.js";
import {cardNamesMatch} from "./card-identity.js";

export function listedFee(name){
 const match=TOP_CARDS.filter(c=>cardNamesMatch(name,c.issuer+" "+c.name)||cardNamesMatch(name,c.name));
 return match.length===1?match[0].fee:null;
}
export function indiaDay(now=new Date()){
 return new Date(now.getTime()+330*60000).toISOString().slice(0,10);
}
export function cycleInfo(start,months=12,today=indiaDay()){
 if(!start)return null;
 const date=new Date(start+"T00:00:00Z");
 if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==start)return null;
 const day=date.getUTCDate();
 date.setUTCDate(1);
 date.setUTCMonth(date.getUTCMonth()+months);
 const last=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();
 date.setUTCDate(Math.min(day,last));
 const days=(+date-Date.parse(today+"T00:00:00Z"))/86400000;
 return {end:date.toISOString().slice(0,10),days,current:start<=today&&days>0};
}

export function thresholdStatus(rule,entry,today=indiaDay()){
 const annual=rule.progress_field==="annual_spend";
 const cycle=cycleInfo(annual?entry.cycle_start:entry.quarter_start,annual?12:3,today);
 const target=Number(rule.target_amount),amount=Number(entry[rule.progress_field]||0);
 const remaining=Math.max(0,target-amount),ratio=Math.min(1,amount/target);
 const current=Boolean(cycle?.current);
 const alert=current&&remaining>0&&(ratio>=0.9||cycle.days<=30);
 return {...rule,cycle,current,amount,target,remaining,ratio,alert};
}
