'use client';
export default function QuoteLines({value,onChange,disabled}){
 const rows=JSON.parse(value);
 const change=(index,key,text)=>onChange(JSON.stringify(rows.map((row,i)=>i===index?{...row,[key]:text}:row)));
 return <fieldset disabled={disabled} style={{minWidth:0,border:0,padding:0}}><legend>Points used in final redemptions</legend>
 <p>Leave empty for cash-only work. Enter reviewed rates explicitly; no billing rate is assumed. Use the same funding reference for linked transfers so they cannot be counted twice.</p>
 {rows.map((row,index)=><fieldset key={index} style={{minWidth:0,marginBottom:16,border:'1px solid #dddfea',borderRadius:12,padding:12}}><legend>Redemption {index+1}</legend>
 <label>Programme<input value={row.programme} maxLength={120} onChange={e=>change(index,'programme',e.target.value)}/></label>
 <label>Points used<input inputMode="numeric" value={row.points} onChange={e=>change(index,'points',e.target.value)}/></label>
 <label>INR per point<input inputMode="decimal" value={row.rate} onChange={e=>change(index,'rate',e.target.value)}/></label>
 <label>Reviewed rate version<input value={row.rateVersion} maxLength={120} onChange={e=>change(index,'rateVersion',e.target.value)}/></label>
 <label>Funding reference<input value={row.fundingChainId} maxLength={120} onChange={e=>change(index,'fundingChainId',e.target.value)}/></label>
 <button type="button" onClick={()=>onChange(JSON.stringify(rows.filter((_,i)=>i!==index)))}>Remove redemption {index+1}</button></fieldset>)}
 <button type="button" disabled={disabled||rows.length>=20} onClick={()=>onChange(JSON.stringify([...rows,{programme:'',points:'',rate:'',rateVersion:'',fundingChainId:''}]))}>Add redemption</button>
 </fieldset>;
}
