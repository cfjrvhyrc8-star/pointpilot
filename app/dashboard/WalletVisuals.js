"use client";
import {Mark} from "../Journey.js";
import {cardArt,cardArtFile} from "../../lib/card-art.js";
import {createContext,useContext,useRef,useState} from "react";

export const CardHolder=createContext(null);
const themes=[
 [/regalia|gold|aurum/i,"#33231e","#966839","#f6d899"],
 [/infinia|black|metal|magnus/i,"#080e1c","#35435c","#ccddec"],
 [/hdfc|amex|american express/i,"#061845","#1754a4","#77e2ff"],
 [/axis|idfc|rubyx/i,"#410d35","#922357","#ffc0a1"],
 [/icici|amazon|swiggy/i,"#521332","#ae421f","#ffd28b"],
 [/sbi|indusind|atlas/i,"#082746","#106369","#97f5db"],
 [/rupay|neu/i,"#173147","#145755","#f9ca85"],
 [/.*/,"#19163d","#493aa0","#c4baff"]
];

export function CardFace({name,balance,currency}){
 const [failed,setFailed]=useState(null);
 const title=name.trim();
 const art=cardArt(title);
 const profile=useContext(CardHolder);
 const holder=typeof profile==="string"&&!profile.includes("@")&&profile.trim().replace(/\s+/g," ")||"My card";
 const personalized=art==="amex-platinum-travel"||art==="amex-platinum-charge";
 if(art&&art!==failed)return <div className="issuerFrame">
   <div className={"issuerPicture art-"+art}>
     <img loading="lazy" decoding="async" src={"/card-art/"+cardArtFile(art)} alt={title+" · issuer example"} onError={()=>setFailed(art)}/>
     {personalized&&<span className="amexHolder" dir="auto" title={holder}>{holder}</span>}
   </div>
   <div className="issuerCaption">
    <b>{title}</b>
    <div>{Number(balance||0).toLocaleString("en-IN")} {currency}</div>
    <div className="issuerNote">{personalized?"Personalised preview · sample details":"Issuer example"} <b>✦ PointPilot</b></div>
   </div>
 </div>;
 if(!title)return null;
 const [,a,b,c]=themes.find(([pattern])=>pattern.test(title));
 const seed=Array.from(title.toLowerCase()).reduce((sum,ch)=>sum+ch.codePointAt(0),0);
 return <div className="ppFace" style={{"--ink":a,"--mid":b,"--foil":c}}>
   <svg aria-hidden="true" viewBox="0 0 360 210" preserveAspectRatio="xMidYMid slice">
     <g transform={`rotate(${seed%55-27} 275 105)`} stroke="currentColor" fill="none" strokeWidth=".8">
      {Array.from({length:23},(_,i)=><ellipse key={i} cx={330-i*3} cy={70+i*3} rx={73+i*3} ry={50+i*4} transform={`rotate(${i*3} 300 105)`}/>)}
     </g>
   </svg>
   <div className="ppBrand">PointPilot <span aria-hidden="true">✦</span></div>
   <div className="ppChip" aria-hidden="true"/>
   <div className="ppName">{title}</div>
   <div className="ppBalance">{Number(balance||0).toLocaleString("en-IN")} {currency}</div>
 </div>;
}

export const tabs=[
 ["Today",".atlasHeader","M3 10 12 3l9 7v11h-6v-7H9v7H3Z"],
 ["Spend",".spendSmart","M5 4h14M5 9h14M6 4h5a5 5 0 010 10H6l8 7"],
 ["Plan",".monthlyPlan","M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z"],
 ["Trip",".tripGoal","M3 12l8-3V4c0-3 2-3 2 0v5l8 3v2l-8-1v5l3 2v1l-4-1-4 1v-1l3-2v-5l-8 1z"],
 ["Wallet",".wallet","M3 6h17v14H3V6l14-3v3M21 11h-6v4h6z"],
 ["Targets",".milestoneTracker","M21 12a9 9 0 11-18 0 9 9 0 0118 0M16 12a4 4 0 11-8 0 4 4 0 018 0"],
 ["Points",".bestUse","M12 2 2 12l10 10 10-10z"],
 ["Search",".toolArea","M17 10a7 7 0 11-14 0 7 7 0 0114 0m-2 5 6 6"],
 ["Miles",".airMiles","M3 19 10 5l4 11 7-11"]
];
function Icon({path}){
 return <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" fill="none"><path d={path}/></svg>;
}
export function DashboardNav({goTo,planTrip,view}){
 const more=useRef(null);
 const button=([title,selector,path],index)=><button key={title} aria-current={view===selector?"page":undefined} className={index>=5?"secondaryTab":""} onClick={()=>{
   if(more.current.open)more.current.close();
   if(title==="Search")planTrip();else goTo(selector);
 }}><Icon path={path}/><span>{title}</span></button>;
 return <>
  <nav className="dashboardRail" aria-label="Dashboard navigation">
   <a href="/" className="railBrand"><Mark/></a>
   {tabs.map(button)}
   <div className="extraLinks"><a href="/cards">Explore cards ↗</a><a href="/pricing">Pricing ↗</a></div>
   <button className="ppMore" aria-current={tabs.slice(5).some(t=>t[1]===view)?"page":undefined} aria-haspopup="dialog" onClick={()=>more.current.showModal()}><Icon path="M4 12h1m6.5 0h1m6.5 0h1"/><span>More</span></button>
  </nav>
  <dialog className="ppSheet" ref={more} aria-label="More tools" onClick={e=>{if(e.target===more.current)more.current.close()}}>
   <div><b>More tools</b>{tabs.slice(5).map(button)}<a href="/cards">Explore cards ↗</a><a href="/pricing">Pricing ↗</a><button onClick={()=>more.current.close()}>Close</button></div>
  </dialog>
 </>;
}
