"use client";
import {useState} from "react";
import {RUPAY} from "../../lib/rupay.js";
import {estimateRupay,rewardOptions} from "../../lib/rupay-rewards.js";
import {conversion} from "../../lib/rupay-value.js";
import IciciQuotes,{useQuotes} from "./IciciQuotes.js";
import styles from "./RupayEstimate.module.css";

export default function RupayEstimate({wallet=[]}){
 const state=useQuotes();
 const owned=RUPAY.filter(c=>wallet.some(w=>w.card_name===c.label));
 const [selected,select]=useState("");
 const label=selected||owned[0]?.label||RUPAY[0].label;
 const [amount,change]=useState("1000");
 return <section className={styles.box} aria-label="RuPay reward estimator">
  <h2>Estimate RuPay rewards</h2>
  <p>Check one eligible purchase. Choose the exact card and payment method.</p>
  <div className={styles.fields}>
   <label>RuPay card<select value={label} onChange={e=>select(e.target.value)}>
    {RUPAY.map(c=><option key={c.label} value={c.label}>{c.label}{owned.includes(c)?" · In wallet":""}</option>)}
   </select></label>
   <label>Purchase amount (₹)<input type="number" inputMode="decimal" min="0.01" step="0.01" value={amount} onChange={e=>change(e.target.value)}/></label>
  </div>
  {!owned.some(c=>c.label===label)&&<IciciQuotes labels={[label]} state={state} preview/>}
  <Scenario key={label} label={label} amount={amount} quotes={state[0]}/>
 </section>
}
function Scenario({label,amount,quotes}){
 const [index,setIndex]=useState(0),[used,setUsed]=useState("0");
 const options=rewardOptions(label),rule=options[index];
 const route=conversion(label,quotes);
 const result=estimateRupay(label,index,amount,used);
 return <>
  <div className={styles.fields}>
   <label>Eligible purchase<select value={index} onChange={e=>{setIndex(Number(e.target.value));setUsed("0")}}>
    {options.map((r,i)=><option key={r.use} value={i}>{r.use}</option>)}
   </select></label>
   {rule.cap!=null&&<label>{rule.unit} already earned toward this month’s cap
    <input type="number" min="0" step="0.01" inputMode="decimal" value={used} onChange={e=>setUsed(e.target.value)}/>
   </label>}
  </div>
  <output>{result?<>{result.value.toLocaleString("en-IN",{maximumFractionDigits:4})} {result.unit}{result.capped?" · cap applied":""}</>:"Enter a positive purchase and valid prior rewards."}</output>
  {result&&(route?<p><strong>₹{(Math.round(result.value*route.paise)/100).toLocaleString("en-IN",{maximumFractionDigits:2})} gross value</strong> · {route.description} · ₹{(route.paise/100).toLocaleString("en-IN",{maximumSignificantDigits:5})} per unit before fees and minimums. {route.restricted&&"Optional in Spend rankings. "}<a href={route.source} target="_blank" rel="noreferrer">{route.personal?"iShop FAQ":"Conversion terms"} ↗</a></p>:<p>No fixed rupee rate verified. Enter an iShop quote for this card to estimate its value.</p>)}
  <p>{rule.use} · {rule.block?(rule.above2000?"1 point per full ₹150, rising to 3 per full ₹150 for purchases above ₹2,000":rule.rate+" per full ₹"+rule.block):rule.rate+"% of eligible spend"}
   {rule.min>0?" · ₹"+rule.min+" minimum":""}{rule.cap!=null?" · "+rule.cap+" "+rule.unit+" monthly cap":""}
   {rule.unit==="NeuCoins"?" shared across UPI IDs":""}</p>
  <small>Estimate before issuer rounding. Only the conditions shown are modelled. Other limits, exclusions and merchant codes may affect posting. <a href={rule.source} target="_blank" rel="noreferrer">Issuer terms ↗</a></small>
 </>
}
