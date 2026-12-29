import {Journey} from "../Journey.js";
import {CardFace} from "./WalletVisuals.js";
import {expiryList} from "../../lib/rewards-report.js";
import {AIRLINE_PROGRAMS} from "../../lib/airline-programs.js";

const number=n=>Number(n||0).toLocaleString("en-IN");
const money=n=>"₹"+Math.round(n).toLocaleString("en-IN");
export default function Today({wallet,goal,insight,mileBalances,annual,redemption,goTo,add,greeting,name}){
 const reminders=expiryList(wallet,mileBalances);
 const coverage=insight.tripFunding?.coverage;
 const percent=Number.isFinite(coverage)?Math.min(100,Math.floor(coverage*100)):null;
 const actions=[
  ["Choose a card","Compare a purchase",".spendSmart","₹"],
  ["Plan spending","See your monthly plan",".monthlyPlan","↗"],
  ["Use points","Check redemption value",".bestUse","◇"],
  ["Track targets","Fees and milestones",".milestoneTracker","◎"]
 ];
 return <section className="atlasHeader todayView">
  <div className="welcomeLine"><div><small>OVERVIEW</small><h1>{greeting}, {name}.</h1></div>
   <button className="forestButton" onClick={add}>＋ Add card</button></div>
  <div className="travelPoster">
   <Journey/>
   <div className="posterWords">
    <small>{goal?"YOUR NEXT TRIP":"TRIP PLANNER"}</small>
    <h2>{goal?<>{goal.origin} → {goal.destination}</>:<>Where to<br/>next?</>}</h2>
    {goal&&percent!=null?<><p>{percent}% of your miles target covered</p><progress max="100" value={percent} aria-label="Trip funding"/></>:<p>{goal?"Check the miles you need for this route.":"Set a destination and see how far your rewards can take you."}</p>}
    <button onClick={()=>goTo(".tripGoal")}>{goal?"View trip":"Plan a trip"} <span>↗</span></button>
   </div>
  </div>
  <div className="quickGrid">{actions.map(([title,sub,target,icon])=><button key={target} onClick={()=>goTo(target)}><i aria-hidden="true">{icon}</i><span><b>{title}</b><small>{sub}</small></span></button>)}</div>
  {reminders.length>0&&<div className="watch"><b>Expiring within 90 days</b>{reminders.map((r,i)=><button key={i} onClick={()=>goTo(r.airline?".airMiles":".wallet")}>{AIRLINE_PROGRAMS.find(p=>p.code===r.name)?.name||r.name} · {r.days===0?"Today":r.days===1?"Tomorrow":r.days+" days"} ↗</button>)}</div>}
  <div className="todayColumns">
   <section className="paperPanel"><div className="panelHead"><h2>My wallet</h2><button onClick={()=>goTo(".wallet")}>View all ({wallet.length}) →</button></div>
    {wallet.length?wallet.slice(0,3).map(card=><button className="walletLine" key={card.id} onClick={()=>goTo(".wallet")}>
     <span className="miniCard" aria-hidden="true"><CardFace name={card.card_name} balance={card.points} currency={card.currency}/></span>
     <span><b>{card.card_name}</b><small>{card.currency}</small></span><strong>{number(card.points)}</strong>
    </button>):<><p>Start with your card name and optional points balance. No card number needed.</p><button className="forestButton" onClick={add}>Add your first card →</button></>}
   </section>
   <section className="paperPanel"><div className="panelHead"><h2>Rewards at a glance</h2></div>
    {[
     ["Airline miles",number(insight.totalMiles),".airMiles"],
     ["Estimated annual gain",annual==null?"Build plan":money(annual),".monthlyPlan"],
     ["Flight redemption",redemption?money(redemption.value):"Check value",".bestUse"]
    ].map(([label,value,target])=><button key={label} className="statLine" onClick={()=>goTo(target)}>{label}<b>{value} ↗</b></button>)}
    <p>Annual gain compares your plan with using one card. Flight value uses your quote.</p>
   </section>
  </div>
 </section>;
}
