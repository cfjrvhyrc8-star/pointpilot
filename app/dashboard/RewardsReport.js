"use client";
import {useState} from "react";
import {calendarText,daysUntil,reportRows} from "../../lib/rewards-report.js";
import {getSupabase} from "../../lib/supabase-browser.js";
import {saveWithRecovery} from "../../lib/save-recovery.js";

export function ExpiryEditor({card,userId,setWallet}){
 const initial=card.points_expiry_date||"";
 const [date,setDate]=useState(initial),[saving,setSaving]=useState(false),[saved,setSaved]=useState(false),[error,setError]=useState("");
 const days=daysUntil(initial);
 const calendar=calendarText(initial);
 function save(){
  if(saving||!userId||date===initial)return;
  saveWithRecovery({setSaving,setSaved,setError,request:async signal=>{
   const result=await getSupabase().from("wallet_cards").update({points_expiry_date:date||null}).eq("user_id",userId).eq("id",card.id).select("id,points_expiry_date").abortSignal(signal).single();
   if(result.error||result.data?.id!==card.id||result.data.points_expiry_date!==(date||null))throw Error("Could not confirm expiry. Reload and check your wallet.");
   return result;
  },onSuccess:row=>setWallet(previous=>previous.map(c=>c.id===row.id?{...c,...row}:c))});
 }
 return <details className="ppExpiry">
  <summary>{days===null?"Add points expiry":days<0?"Expiry date passed · review":days===0?"Points expiry today":"Next points expiry · "+initial}</summary>
  <label>Next points expiry, per statement<input type="date" value={date} disabled={saving} onChange={e=>{setDate(e.target.value);setSaved(false);setError("")}}/></label>
  <button type="button" className="btn primary" disabled={saving||date===initial} onClick={save}>{saving?"Saving…":!date&&initial?"Remove expiry":"Save expiry"}</button>
  {saved&&<span role="status">Saved</span>}{error&&<span role="alert">{error}</span>}
  {calendar&&date===initial&&<a download="PointPilot-reminder.ics" href={"data:text/calendar;charset=utf-8,"+encodeURIComponent(calendar)}>Add review to calendar</a>}
 </details>;
}
const money=n=>n.toLocaleString("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2});
export function RewardsReport({model}){
 if(!model.monthlySpend)return null;
 const rows=reportRows(model);
 return <section className="categoryRouting ppReport">
  <small>MY PLAN · {new Date().toLocaleDateString("en-IN",{month:"long",year:"numeric",timeZone:"Asia/Kolkata"})}</small>
  <h3>Monthly rewards report</h3>
  <p>Estimates from your current plan, including unsaved changes. Actual earnings depend on posted purchases.</p>
  <dl>{[["Planned spend",model.monthlySpend],["Spend outside estimates",model.unmodeledSpend],["Estimated rewards",rows.length?model.optimized:null],["Best single card",model.baseline?.value],["Extra value from splitting spend",model.incremental]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value==null?"Unavailable":money(value)}</dd></div>)}</dl>
  {rows.map((row,i)=><div key={i}><b>{row.name} · {money(row.value)}</b><progress aria-label={row.name+" share of estimated rewards"} max={model.optimized||1} value={row.value}/><small>{row.labels.join(" · ")}</small></div>)}
 </section>;
}
