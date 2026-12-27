"use client";
import {useState} from 'react';
import {compareDiscoveryProfile} from '../../lib/discovery-profile.js';
const money=value=>value.toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
const messages={
 'needs-spend':'Enter your normal monthly spending above to compare an additional card.',
 'catalogue-pending':'Personalised comparisons will open after the card rules and fees have been reviewed. No recommendation is available yet.',
 'review-required':'Some cards in your wallet need reviewed comparison rules. We cannot yet calculate the value an additional card would add.',
 'no-additional-card':'No reviewed additional card adds positive estimated annual value for this spending profile.',
 'fee-limit':'The additional cards with positive estimated value exceed your annual fee limit.'
};
export default function CardDiscovery({wallet,spend,categories}){
 const[limit,setLimit]=useState('5000');
 let result,error;
 try{if(limit.trim()==='')throw new Error('Enter an annual fee limit, including 0 for no annual fee.');result=compareDiscoveryProfile({wallet,spend,annualFeeLimit:Number(limit),asOf:new Date().toISOString()});}catch(err){error=err.message;}
 return <div className="categoryRouting" aria-labelledby="discovery-title">
  <div className="planInputsTop"><div><small>04 / AN ADDITIONAL CARD</small><h3 id="discovery-title">Discover cards you don’t own</h3></div></div>
  <p>Compare your current wallet with one additional card using the monthly amounts above, including unsaved edits.</p>
  <label>Maximum annual fee, including taxes (₹) <input type="number" inputMode="numeric" min="0" step="100" value={limit} onChange={event=>setLimit(event.target.value)} aria-describedby="discovery-assumptions"/></label>
  <p role="status">{error||messages[result?.status]}</p>
  {result?.recommendations.map(card=><article key={card.id}>
   <h4>{card.name}</h4><dl><dt>Estimated additional annual rewards</dt><dd>{money(card.annualGain)}</dd><dt>Annual fee including taxes</dt><dd>{money(card.annualFeeTotal)}</dd><dt>Estimated annual value after fee</dt><dd>{money(card.annualNetGain)}</dd></dl>
   <details><summary>Why this card adds value</summary>{card.categories.filter(row=>row.gain>0).map(row=><p key={row.key}>{categories.find(category=>category.key===row.key)?.label||row.key}: {money(row.gain)} additional rewards per month; {money(row.combinedAllocations.find(line=>line.cardId===card.id)?.spend||0)} spending allocated to this card.</p>)}</details>
   <a href={card.sourceUrl} target="_blank" rel="noreferrer">Review issuer terms ↗</a>
   <p>Applications through PointPilot are not available yet.</p>
  </article>)}
  <p id="discovery-assumptions">Estimates repeat this month 12 times and subtract the additional card’s recurring fee. Welcome offers, milestones and non-cash perks are excluded. Existing card fees remain unchanged. Rankings do not use referral commission. Approval is the issuer’s decision.</p>
 </div>;
}
