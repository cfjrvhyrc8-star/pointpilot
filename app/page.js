import Link from "next/link";
import {Journey,Mark} from "./Journey.js";

export default function Home(){
 return <main className="landing">
  <header><Link href="/"><Mark/></Link><nav><Link href="/cards">Explore cards</Link><Link href="/pricing">Pricing</Link><Link className="forestButton" href="/login">Sign in ↗</Link></nav></header>
  <section className="travelPoster"><Journey/><div className="posterWords">
   <small>REWARDS PLANNER FOR INDIA</small>
   <h1>Everyday spending.<br/>Extraordinary trips.</h1>
   <p>Choose a card for each purchase, keep track of your points and plan your next trip.</p>
   <Link className="forestButton" href="/login">Open my wallet ↗</Link>
  </div></section>
  <section id="decisions"><small>HOW IT WORKS</small><h2>From your wallet to your next flight</h2>
   <div className="landingGrid">{[
    ["Choose a card","Enter a merchant and amount. Compare estimated rewards across the cards you already own.","Explore 75 cards","/cards"],
    ["Make a monthly plan","See where to put your regular spending and how close you are to a fee waiver.","Plan my spending","/login"],
    ["Set a travel goal","Compare cash fares with a points quote and see how many more miles you need.","Plan my trip","/login"]
   ].map(([title,text,label,href],i)=><article key={title}><small>0{i+1}</small><h3>{title}</h3><p>{text}</p><Link href={href}>{label} →</Link></article>)}</div>
  </section>
  <footer>PointPilot · Estimates depend on issuer terms and eligibility. Confirm award availability with the airline.</footer>
 </main>
}
