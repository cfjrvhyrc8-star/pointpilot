import {routeMonth} from './monthly-rupay.js';
export const safeSpend=value=>Number.isFinite(Number(value))?Math.max(0,Number(value)):0;
export function buildMonthlyPlan({wallet,rules,spend,categories,preferences,quotes}){
 const amounts=Object.fromEntries(categories.map(c=>[c.key,safeSpend(spend[c.key])]));
 const {plans,baseline,preferences:settings}=routeMonth({wallet,rules,spend:amounts,categories,preferences,quotes});
 const optimized=plans.reduce((sum,row)=>sum+(row.winner?.value||0),0);
 const monthlySpend=plans.reduce((sum,row)=>sum+row.amount,0);
 const coveredSpend=plans.reduce((sum,row)=>sum+(row.winner?.eligibleSpend||0),0);
 const incremental=baseline?Math.max(0,optimized-baseline.value):null;
 return {plans,preferences:settings,optimized,baseline,monthlySpend,coveredSpend,unmodeledSpend:Math.max(0,monthlySpend-coveredSpend),incremental,annualIncremental:incremental==null?null:incremental*12,annualOptimized:optimized*12};
}
