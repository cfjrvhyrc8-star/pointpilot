import {methods,scenario} from './rupay-value.js';
import {estimateRupay,rewardOptions} from './rupay-rewards.js';
import {selectSpendRule,spendValue} from './spend-estimate.js';

export const hasRupay=wallet=>wallet.some(c=>rewardOptions(c.card_name).length);
export function monthlyMethods(key){
 if(key==='international')return [];
 return methods.filter(([m])=>m==='mmt'?['hotels','flights'].includes(key):
   m==='phonepe'?key==='general':true);
}
export function cleanPreferences(categories,input){
 const rows={};
 for(const {key} of categories){
  const row=input?.rows?.[key];
  const method=monthlyMethods(key).some(([m])=>m===row?.method)?row.method:'card';
  const count=Number(row?.count);
  rows[key]={method,count:Number.isInteger(count)&&count>=1&&count<=1000?count:1};
 }
 return {rows,includeRestricted:input?.includeRestricted===true,linked:input?.linked===true,grocery:input?.grocery===true};
}

// Split integer paise over two adjacent transaction sizes, without iterating over purchases.
function candidate(card,row,rules,prefs,quotes){
 const name=card.card_name,{amount,key,method,count}=row;
 if(!amount)return null;
 if(!rewardOptions(name).length){
  if(!['card','online'].includes(method))return null;
  const rule=selectSpendRule(name,key,rules,amount);
  const result=spendValue(rule,amount);
  return result?{card,rule,...result}:null;
 }
 const category=key==='general'&&method!=='phonepe'&&prefs.grocery?'grocery':key;
 const choice=scenario(name,category,method,prefs.includeRestricted,prefs.linked,quotes);
 if(!choice)return null;
 const {index,rule,route}=choice;
 const total=Math.round(amount*100),small=Math.floor(total/count),extra=total%count;
 if(small<1)return null;
 const earn=size=>estimateRupay(name,index,size/100)?.gross||0;
 const units=earn(small)*(count-extra)+(extra?earn(small+1)*extra:0);
 if(!units)return null;
 const bucket=rule.unit==='NeuCoins'?0:index;
 const blockSpend=size=>rule.block?Math.floor(size/(100*rule.block))*rule.block:size>=rule.min*100?size/100:0;
 const earningSpend=blockSpend(small)*(count-extra)+(extra?blockSpend(small+1)*extra:0);
 return {card,units,amount,bucket,route,rule,earningSpend};
}
function allocate(item,used){
 if(!item.units)return item;
 const {card,bucket,units,amount,rule,route}=item;
 const prior=used[bucket]||0;
 const earned=Math.min(units,Math.max(0,(rule.cap??Infinity)-prior));
 used[bucket]=prior+earned;
 const value=(Math.round(used[bucket]*route.paise)-Math.round(prior*route.paise))/100;
 const rate=value/amount*100;
 const limit=rule.cap==null?'':' · '+Number(used[bucket].toFixed(4))+' of '+rule.cap+' monthly '+rule.unit;
 const eligibleSpend=Math.min(amount,Math.round(item.earningSpend*earned/units*100)/100);
 return {card,value,rate,eligibleSpend,unrewardedSpend:amount-eligibleSpend,rule:{
  reward_label:route.description+(earned<units?' · capped':''),
  condition_text:rule.use+' · '+Number(earned.toFixed(4))+' '+rule.unit+' × ₹'+(route.paise/100).toLocaleString("en-IN",{maximumSignificantDigits:5})+limit,
  value_rate_percent:rate,source_url:route.source,earn_url:rule.source,personal:!!route.personal,verified_at:route.personal?null:"2026-12-27"
 }};
}

// Six categories: enumerate subsets per card, then combine only disjoint subsets.
// Each category goes to at most one card. A fresh ledger is used for each subset.
export function routeMonth({wallet,rules,categories,spend,preferences,quotes}){
 const prefs=cleanPreferences(categories,hasRupay(wallet)?preferences:null);
 const rows=categories.map(c=>{
  const {method,count}=prefs.rows[c.key];
  const payment=c.key==='international'?'International':methods.find(([m])=>m===method)[1];
  return {...c,amount:spend[c.key],method,count,payment,ranked:[],winner:null};
 });
 const active=rows.filter(r=>r.amount>0);
 if(active.length>10)throw Error('Too many monthly categories');
 const states=new Map([[0,{value:0,items:[]}]]);
 const singles=[];
 const seen=new Set();
 for(const card of wallet){
  if(rewardOptions(card.card_name).length){
   if(seen.has(card.card_name))continue;
   seen.add(card.card_name);
  }
  const options=active.map((row,i)=>{
   const item=candidate(card,row,rules,prefs,quotes);
   if(item)row.ranked.push(allocate(item,{}));
   return item;
  });
  const mask=options.reduce((m,x,i)=>x?m|(1<<i):m,0);
  const before=[...states];
  for(let bits=mask;bits;bits=(bits-1)&mask){
   const used={},items=[];
   let value=0;
   for(let i=0;i<active.length;i++)if(bits&(1<<i)){
    items[i]=allocate(options[i],used);
    value+=items[i].value;
   }
   if(bits===mask)singles.push({card,value,mask});
   for(const [old,prev] of before){
    if(old&bits)continue;
    const next=old|bits,score=prev.value+value;
    if((states.get(next)?.value??-1)>=score)continue;
    states.set(next,{value:score,items:active.map((_,i)=>items[i]||prev.items[i])});
   }
  }
 }
 const full=singles.reduce((m,s)=>m|s.mask,0);
 const best=states.get(full);
 active.forEach((row,i)=>{
  row.ranked.sort((a,b)=>b.value-a.value);
  row.winner=best.items[i]||null;
  if(row.winner?.rule.earn_url){
   const w=row.winner;
   const solo=row.ranked.find(x=>x.card===w.card);
   if(solo.value>w.value)w.rule.reward_label+=' · shared cap';
  }
 });
 const baseline=singles.filter(x=>x.mask===full).sort((a,b)=>b.value-a.value)[0]||null;
 return {plans:rows,baseline,preferences:prefs};
}
