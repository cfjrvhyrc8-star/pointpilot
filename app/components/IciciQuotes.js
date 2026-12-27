"use client";
import {createContext,useContext,useState} from "react";
import {iciciCards,iciciSource,conversion} from "../../lib/rupay-value.js";
import styles from "./RupayEstimate.module.css";

const Quotes=createContext(null);
export function QuoteProvider({children}){
 const state=useState({});
 return <Quotes.Provider value={state}>{children}</Quotes.Provider>;
}
export function useQuotes(){
 const shared=useContext(Quotes);
 const local=useState({});
 return shared||local;
}
export default function IciciQuotes({labels,state,preview=false}){
 const cards=iciciCards.filter(name=>labels.includes(name));
 if(!cards.length)return null;
 const [quotes,set]=state;
 return <div className={styles.box}>
  <h3>ICICI iShop redemption estimate</h3>
  <p>Enter the points and the discount they buy at <a href={iciciSource} target="_blank" rel="noreferrer">ICICI iShop ↗</a>. Exclude coupons and other discounts. You can stop before payment.</p>
  <small>Personal estimate for this page only. Refresh to clear. This is a shopping value before fees, not a guaranteed cash rate.</small>
  {cards.map(name=>{
   const q=quotes[name]||{},route=conversion(name,quotes);
   const edit=patch=>set(old=>({...old,[name]:{...old[name],enabled:false,...patch}}));
   return <div key={name}>
    <h4>{name}</h4>
    <div className={styles.fields}>
     <label>Points used<input aria-label={name+" points used"} inputMode="numeric" type="number" min="1" step="1" value={q.points||""} onChange={e=>edit({points:e.target.value})}/></label>
     <label>Discount (₹)<input aria-label={name+" discount in rupees"} inputMode="decimal" type="number" min="0.01" step="0.01" value={q.discount||""} onChange={e=>edit({discount:e.target.value})}/></label>
    </div>
    {route?<><p>₹{(route.paise/100).toLocaleString("en-IN",{maximumSignificantDigits:5})} per point · {q.points} points for ₹{q.discount}</p>
     {!preview&&<label><input type="checkbox" checked={!!q.enabled} onChange={e=>edit({enabled:e.target.checked})}/> Use this estimate in Spend and My Plan for eligible direct or online card purchases</label>}</>:<small>Enter whole points and a positive discount to see the value.</small>}
   </div>;
  })}
 </div>
}
