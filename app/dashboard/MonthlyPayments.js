import {monthlyMethods} from "../../lib/monthly-rupay.js";
import styles from "../components/RupayEstimate.module.css";

export default function MonthlyPayments({categories,wallet,spend,prefs,update}){
 const rows=categories.filter(c=>c.key!=="international"&&spend[c.key]>0);
 function edit(key,patch){
  update({rows:{...prefs.rows,[key]:{...prefs.rows[key],...patch}}});
 }
 return <div className={styles.box}>
  <h3>RuPay payment preferences</h3>
  <p>Choose one method per category. RuPay estimates split the amount into equal purchases and share each monthly allowance across eligible categories.</p>
  {!rows.length&&<small>Enter domestic spending above to choose payment methods.</small>}
  {rows.map(({key,label})=><div key={key} className={styles.fields}>
   <label>{label} · payment
    <select value={prefs.rows[key].method} onChange={e=>edit(key,{method:e.target.value})}>
     {monthlyMethods(key).map(([value,text])=><option key={value} value={value}>{text}</option>)}
    </select>
   </label>
   <label>{label} · purchases
    <input type="number" inputMode="numeric" min="1" max="1000" step="1" value={prefs.rows[key].count}
     onChange={e=>edit(key,{count:e.target.value===""?"":Math.min(1000,Math.max(1,Math.floor(Number(e.target.value))))})}
     onBlur={e=>{if(!e.target.value)edit(key,{count:1})}}/>
   </label>
  </div>)}
  {spend.general>0&&prefs.rows.general.method!=="phonepe"&&<p><label><input type="checkbox" checked={prefs.grocery} onChange={e=>update({grocery:e.target.checked})}/> All everyday spending is eligible grocery shopping</label></p>}
  <p><label><input type="checkbox" checked={prefs.includeRestricted} onChange={e=>update({includeRestricted:e.target.checked})}/> Include restricted RuPay rewards at redemption value</label></p>
  {prefs.includeRestricted&&wallet.some(c=>c.card_name==="IDFC FIRST Bank FIRST Digital RuPay")&&<p><label><input type="checkbox" checked={prefs.linked} onChange={e=>update({linked:e.target.checked})}/> FIRST Digital is linked to FIRST Private</label></p>}
  <small>QR means in-store merchant payments. Only supported RuPay cards compete on QR and special app routes. Amounts are gross estimates before fees and redemption minimums.</small>
 </div>
}
