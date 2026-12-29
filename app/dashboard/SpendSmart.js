"use client";
import IciciQuotes,{useQuotes} from "../components/IciciQuotes.js";
import RupayEstimate from "../components/RupayEstimate.js";

import {useEffect,useMemo,useState} from "react";
import {getSupabase} from "../../lib/supabase-browser.js";
import {diningEstimate} from "../../lib/dining-estimate.js";
import {methods,rankWallet,scenario} from "../../lib/rupay-value.js";
import {rewardOptions} from "../../lib/rupay-rewards.js";

const categories=[
  ["general","Everyday spend"],
  ["grocery","Groceries"],
  ["dining","Dining"],
  ["travel","Travel"],
  ["flights","Flights"],
  ["hotels","Hotels"],
  ["international","International"]
];

const merchantIdeas=["Amazon","Blinkit","Swiggy","Uber","MakeMyTrip flight","Hotel stay"];
import {merchantChoice} from "../../lib/merchant-choice.js";

function money(value){
  return Number(value||0).toLocaleString("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2});
}

export default function SpendSmart({wallet}){
  const [rules,setRules]=useState([]);
  const [amount,setAmount]=useState(10000);
  const [category,setCategory]=useState("general");
  const [merchant,setMerchant]=useState("");
  const [dining,setDining]=useState({date:"",mcc:"",confirmed:false,bonusUsed:""});
  const diningScenario=diningEstimate({amount,...dining});
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  useEffect(()=>{
    let active=true;
    getSupabase().from("spend_rules").select("*").eq("active",true).order("card_name").then(({data,error})=>{
      if(!active)return;
      if(error)setError(error.message);
      setRules(data||[]);
      setLoading(false);
    }).catch(error=>{
      if(active){setError(error?.message||"Unable to load spend rules.");setLoading(false)}
    });
    return()=>{active=false};
  },[]);

  const [payment,setPayment]=useState("");
  const suggestion=merchantChoice(merchant);
  const [override,setOverride]=useState(false);
  const [includeRestricted,setRestricted]=useState(false);
  const [linked,setLinked]=useState(false);
  const [usage,setUsage]=useState({});
  const rupay=wallet.filter(c=>rewardOptions(c.card_name).length);
  const method=rupay.length?(payment||suggestion.method||"card"):(suggestion.method==="online"?"online":"card");
  const quoteState=useQuotes(),[quotes]=quoteState;
  const ranked=useMemo(()=>category?rankWallet(wallet,rules,amount,category,{method,includeRestricted,linked,usage,quotes}):[],
   [wallet,rules,amount,category,method,includeRestricted,linked,usage,quotes]);

  const confirmed=!merchant.trim()||override||suggestion.category;
  const leader=confirmed&&ranked.find(item=>item.ranked&&item.value>0);
  const runnerUp=ranked.filter(item=>item.ranked)[1];
  const advantage=Math.max(0,Number(leader?.value||0)-Number(runnerUp?.value||0));
  const categoryLabel=categories.find(([key])=>key===category)?.[1]||"Spend";

  const applyMerchant=(value)=>{
    setMerchant(value);
    setOverride(false);

    setCategory(merchantChoice(value).category||(value.trim()?"":"general"));
  };

  return <section className="spendSmart">
    <div className="sectionHead spendHead">
      <div><span className="sectionKicker">SPEND INTELLIGENCE</span><h2>Which card should you use?</h2><p>Rank your own wallet for a real purchase using supported rates and any personal estimates you enable.</p></div>
      <span className="engineBadge">REWARD ESTIMATES</span>
    </div>


    <div className="spendWorkbench">
      <div className="spendControls">
        <label className="merchantField">Merchant or purchase
          <input value={merchant} placeholder="e.g. weekend dinner at ITC" onChange={event=>applyMerchant(event.target.value)}/>
          <small>{!confirmed?"Choose a category below to compare your cards.":override?"Using your selected category.":suggestion.category?"Suggested category: "+categoryLabel+". Change it below if needed.":"Enter a merchant or choose a category."}</small>
        </label>
        <label>Purchase amount
          <div className="moneyInput"><span>₹</span><input type="number" inputMode="decimal" min="0" step="0.01" value={amount} onChange={event=>setAmount(event.target.value)}/></div>
        </label>
        <label>Spend category
          <select value={category} onChange={event=>{setOverride(true);setCategory(event.target.value)}}>
            <option disabled value="">Select category</option>
            {categories.map(([value,label])=><option value={value} key={value}>{label}</option>)}
          </select>
        </label>
        <div role="status" aria-live="polite" style={{gridColumn:"1 / -1",color:"white",lineHeight:1.5,overflowWrap:"anywhere"}}>
          {loading?"Comparing cards…":error?"Unable to compare cards.":!wallet.length?"Add a card to your wallet first.":!confirmed?"Select a category to continue.":!(Number(amount)>0)?"Enter a positive purchase amount.":leader?
            <><strong>{leader.card.card_name} · {money(leader.value)} estimated rewards</strong><br/>
            {categoryLabel} · {category==="international"?"International purchase":methods.find(([key])=>key===method)?.[1]} · {ranked.filter(r=>r.ranked).length} of {wallet.length} cards compared.
            {runnerUp&&advantage===0?" Joint best estimate.":""} Check category and payment method before paying.</>:
            "No positive estimate for this combination."}
        </div>
        {rupay.length>0&&<>
          <label style={{gridColumn:"1 / -1",minWidth:0}}>Payment method
           <select style={{fontSize:16}} value={payment} onChange={e=>setPayment(e.target.value)}>
            <option value="">Auto · {methods.find(([key])=>key===method)?.[1]}</option>
            {methods.map(([key,title])=><option key={key} value={key}>{title}</option>)}
           </select>
          </label>
          <div style={{gridColumn:"1 / -1",fontSize:14,lineHeight:1.55}}>
           <label style={{fontSize:14,letterSpacing:0,color:"white"}}><input type="checkbox" checked={includeRestricted} onChange={e=>setRestricted(e.target.checked)}/> Include restricted RuPay rewards at redemption value</label>
           {includeRestricted&&rupay.some(c=>c.card_name==="IDFC FIRST Bank FIRST Digital RuPay")&&<div><label><input type="checkbox" checked={linked} onChange={e=>setLinked(e.target.checked)}/> My FIRST Digital card is linked to FIRST Private</label></div>}
           <div>Gross value before fees, redemption minimums and rounding. Assumes eligible purchases and zero prior usage unless entered below. QR methods cover in-store merchant payments. For MakeMyTrip select flights or hotels. For PhonePe recharges select everyday spend.</div>
          </div>
          {rupay.map(c=>{
           const choice=scenario(c.card_name,category,method,includeRestricted,linked,quotes);
           if(!choice?.rule.cap)return null;
           const key=c.id||c.card_name;
           const bucket=choice.rule.unit==="NeuCoins"?0:choice.index;
           return <label key={key} style={{minWidth:0,fontSize:12,letterSpacing:0}}>{c.card_name} · {choice.rule.unit} earned toward this month’s {choice.rule.cap} cap
            <div className="moneyInput"><input type="number" min="0" step="0.01" value={usage[key]?.[bucket]??"0"} onChange={e=>setUsage({...usage,[key]:{...usage[key],[bucket]:e.target.value}})}/></div>
           </label>
          })}
        </>}
        <div className="spendChips">{merchantIdeas.map(label=><button className={merchant===label?"active":""} onClick={()=>applyMerchant(label)} key={label}>{label}</button>)}</div>
      </div>

      {category==="dining"&&wallet.some(card=>/diners.*black.*metal/i.test(card.card_name))&&<details className="spendState">
        <summary>Explore HDFC Diners Black Metal weekend dining</summary>
        <p>Separate scenario only—not included in the ranking or monthly plan. Merchant names do not establish eligibility.</p>
        <div className="spendControls">
          <label>Purchase date<input type="date" value={dining.date} onChange={e=>setDining({...dining,date:e.target.value})}/></label>
          <label>Confirmed merchant category code<select value={dining.mcc} onChange={e=>setDining({...dining,mcc:e.target.value})}><option value="">Unknown</option>{['5812','5813','5814'].map(code=><option key={code}>{code}</option>)}<option value="other">Other</option></select></label>
          <label>Dining bonus points already used that day<input type="number" min="0" step="1" placeholder="Unknown" value={dining.bonusUsed} onChange={e=>setDining({...dining,bonusUsed:e.target.value})}/></label>
          <label><input type="checkbox" checked={dining.confirmed} onChange={e=>setDining({...dining,confirmed:e.target.checked})}/>I confirm a standalone restaurant, direct card payment, no EMI/wallet payment and no other promotion.</label>
        </div>
        {diningScenario?<p><b>{diningScenario.basePoints} base + {diningScenario.bonusPoints} bonus = {diningScenario.totalPoints} estimated points.</b> {diningScenario.eligible?'Conditional on your entries; bonus limited to remaining allowance within the 1,000-point daily cap.':'Bonus excluded until weekend, merchant, payment and prior usage are confirmed.'} Base assumes otherwise eligible spend; remaining statement/category caps are not checked. Each purchase is modeled separately in ₹150 blocks. Points are not cashback.</p>:<p>Enter a valid purchase amount.</p>}
        <a href="https://v.hdfc.bank.in/htdocs/amp/personal/pay/cards/credit-cards/diners-club-black-metal-edition.html" target="_blank" rel="noreferrer">Check issuer terms before paying ↗</a>
      </details>}

      {loading?<div className="spendState">Loading verified spend rules…</div>:error?<div className="errorBox">We couldn’t load spend intelligence: {error}</div>:!confirmed||!(Number(amount)>0)||!wallet.length?null:leader?<div className="spendResults">
        <article className="spendWinner">
          <div className="spendWinnerTop"><span>BEST CURRENT MATCH</span><b>{categoryLabel}</b></div>
          <h3>{leader.card.card_name}</h3>
          <p>{merchant?<>Best estimated match for <b>{merchant}</b>.</>:leader.rule.reward_label}</p>
          <div className="spendReturn"><strong>{money(leader.value)}</strong><span>estimated reward value · {money(leader.eligibleSpend)} eligible</span></div>
          <div className="winnerProof"><div><span>Value basis</span><b>{leader.rule.reward_label}</b></div><div><span>Why it wins</span><b>{runnerUp?advantage===0?"Equal estimated value":`${money(advantage)} more modeled value than ${runnerUp.card.card_name}`:"Only modeled match in this wallet"}</b></div>{leader.unrewardedSpend>0&&<div><span>Cap applied</span><b>{money(leader.unrewardedSpend)} is outside this rule&apos;s modeled cap</b></div>}</div>
          <small>{leader.rule.condition_text||"Eligible spend"}{leader.isFallback?" · using the verified everyday rate because no category-specific rule is loaded":""}</small>
          {leader.rule.exclusions_text&&<small className="winnerExclusion">Exclusions: {leader.rule.exclusions_text}</small>}
          {leader.rule.earn_url&&<a className="winnerSource" href={leader.rule.earn_url} target="_blank" rel="noreferrer">Earning terms ↗</a>}
          <a className="winnerSource" href={leader.rule.source_url} target="_blank" rel="noreferrer">{leader.rule.personal?"iShop FAQ · personal rate":"Issuer source · verified "+String(leader.rule.verified_at||"").slice(0,10)} ↗</a>
        </article>
        <div className="spendRanking">
          {ranked.map((item,index)=><article className={item.ranked?"":"unranked"} key={item.card.id||item.card.card_name}>
            <i>{String(index+1).padStart(2,"0")}</i>
            <div><b>{item.card.card_name}</b><span>{item.ranked?item.rule.reward_label:item.reason||"No verified value for this payment and category"}</span></div>
            <div className="spendValue">{item.ranked?<><strong>{money(item.value)}</strong><span>{item.rate.toFixed(item.rate<1?2:1)}% modeled value{item.unrewardedSpend>0?" · capped":""}</span></>:<span>Not ranked</span>}</div>
          </article>)}
        </div>
      </div>:<div className="spendState">No positive modeled value for this purchase. Check the payment method, category and cap usage.</div>}
    </div>

<IciciQuotes labels={wallet.map(c=>c.card_name)} state={quoteState}/>
<RupayEstimate wallet={wallet}/>
    <div className="spendGuardrail"><span>ⓘ</span><p>Estimates exclude welcome offers, annual milestones and temporary promotions. Merchant coding, caps and exclusions can change the actual result. PointPilot always keeps the applicable condition visible.</p></div>
  </section>
}
