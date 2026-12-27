"use client";
import RupayEstimate from "../../components/RupayEstimate.js";
import Link from "next/link";
import {useState} from "react";
import {RUPAY,filterRupay} from "../../../lib/rupay.js";

export default function RupayCards(){
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState("");
 const results=filterRupay(query,category);
 return <main className="catalogPage">
  <nav className="nav publicNav"><Link href="/cards">← India 30</Link><Link className="navCta" href="/dashboard">Open dashboard</Link></nav>
  <header className="catalogHero">
   <div className="eyebrow">POINTPILOT INDIA · 27 DEC 2026</div>
   <h1>Top 20 RuPay cards</h1>
   <p>Our editorial picks prioritise everyday UPI use, followed by shopping, travel and specialised needs. Check the RuPay variant, availability, fees and exclusions with the issuer.</p>
   <p>Already have a card? Choose it in Wallet when adding a card. Only verified rules count toward reward estimates.</p>
  </header>
<RupayEstimate/>
  <section className="catalogTools">
   <input type="search" style={{minWidth:0}} aria-label="Search RuPay cards" placeholder="Search cards or banks" value={query} onChange={e=>setQuery(e.target.value)}/>
   <select aria-label="Filter by use" value={category} onChange={e=>setCategory(e.target.value)}>
    <option value="">All uses</option>{[...new Set(RUPAY.map(c=>c.category))].map(x=><option key={x}>{x}</option>)}
   </select>
  </section>
  <section className="catalogList">
   <p role="status">{results.length} of 20 cards {results.length===0&&<button className="linkBtn" onClick={()=>{setQuery("");setCategory("")}}>Clear filters</button>}</p>
   {results.map(c=><article key={c.label}>
    <div className="catalogRank">{String(c.rank).padStart(2,"0")}</div>
    <div className="catalogIdentity"><small>{c.issuer}</small><h2>{c.name}</h2><div><span>{c.category}</span></div></div>
    <div className="catalogEarn"><small>WHAT TO CHECK</small><p>{c.note}</p></div>
    <div className="catalogFacts"><span>RuPay</span></div>
    <div className="catalogScore"><a href={c.source} target="_blank" rel="noreferrer" aria-label={c.label+" issuer source"}>Issuer source ↗</a></div>
   </article>)}
  </section>
 </main>
}
