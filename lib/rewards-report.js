import {indiaDay} from "./renewals.js";

export function daysUntil(value,today=indiaDay()){
 if(!/^\d{4}-\d\d-\d\d$/.test(value))return null;
 const date=Date.parse(value);
 return Number.isFinite(date)&&new Date(date).toISOString().slice(0,10)===value?(date-Date.parse(today))/86400000:null;
}
export function expiryList(wallet,airlines,today){
 return [
  ...wallet.filter(c=>c.points>0).map(c=>({name:c.card_name,date:c.points_expiry_date})),
  ...airlines.filter(c=>c.miles>0).map(c=>({name:c.program_code,date:c.expiry_date,airline:true}))
 ].map(c=>({...c,days:daysUntil(c.date,today)}))
 .filter(c=>c.days!==null&&c.days<=90&&c.days>=0).sort((a,b)=>a.days-b.days);
}
export function calendarText(date,now=new Date()){
 const days=daysUntil(date,indiaDay(now));
 if(days===null||days<0)return null;
 const stamp=now.toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
 const when=new Date(Date.parse(date)-Math.min(7,Math.max(0,days-1))*86400000).toISOString().slice(0,10).replaceAll("-","");
 return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//PointPilot//Expiry//EN","BEGIN:VEVENT",
 "UID:reward-"+date+"@pointpilot.in","DTSTAMP:"+stamp,"DTSTART;VALUE=DATE:"+when,
 "SUMMARY:Review rewards in PointPilot","DESCRIPTION:Check rewards expiring on "+date+" with your issuer.",
 "END:VEVENT","END:VCALENDAR",""].join("\r\n");
}
export function reportRows(model){
 const groups=new Map();
 for(const row of model.plans){
  if(!row.winner||!row.amount)continue;
  const {card,value}=row.winner;
  const key=card.id||card.card_name;
  const group=groups.get(key)||{name:card.card_name,value:0,labels:[]};
  group.value+=value;
  group.labels.push(row.label);
  groups.set(key,group);
 }
 return [...groups.values()].sort((a,b)=>b.value-a.value);
}
