import {rewardOptions,estimateRupay} from "./rupay-rewards.js";
import {selectSpendRule,spendValue} from "./spend-estimate.js";

const source={
  "neu": "https://www.hdfc.bank.in/hindi/content/dam/hdfcbankpws/in/en/pdfs/TataNeuCC_neucoins_Claim.pdf#page=2",
  "pixel": "https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/pixel-play-credit-card/terms-and-conditions-pixel-play-credit-card-1122025.pdf#page=9",
  "upi": "https://www.hdfc.bank.in/credit-cards/hdfc-bank-upi-rupay-credit-card",
  "phone": "https://www.sbicard.com/en/personal/credit-cards/phonepe-sbi-card-select-black.html",
  "phone:1": "https://www.sbicard.com/en/personal/credit-cards/phonepe-sbi-card-purple.html",
  "mmt:2": "https://www.icici.bank.in/about-us/article/icici-bank-and-makemytrip-launch-a-co-branded-credit-card-for-travel-enthusiasts",
  "hp2": "https://www.icici.bank.in/personal-banking/cards/credit-card/hpcl-super-saver",
  "rail": "https://www.sbicard.com/sbi-card-en/assets/docs/pdf/IRCTC-Rupay-HandShak-TnC.pdf#page=50",
  "bom": "https://www.sbicard.com/en/personal/credit-cards/bom-simplysave-sbi-card.html",
  "ind": "https://www.indusind.bank.in/content/dam/indusind-corporate/Other/welcomekit/credit-card-benefits/Platinum-RuPay-Benefit-Guide-revised.pdf#page=3",
  "id": "https://www.idfcfirstbank.com/content/dam/idfcfirstbank/pdf/FIRST-Private-Credit-Card-Reward-Points-Terms-and-Conditions.pdf#page=1",
  "ear": "https://www.idfcfirstbank.com/content/dam/idfcfirstbank/pdf/news-media/press-release/Press-Release-IDFC-FIRST-Bank-Launches-all-new-FIRST-EARN-RuPay-Credit-Card.pdf#page=2",
  "pn4": "https://pnbcard.in/rewards.html",
  "au4": "https://www.ixigo.com/support/faqs/au-credit-card"
};
// Each route is keyed by the exact picker label. No cross-network fallback.
const route=(key,paise,description,restricted,channels)=>({
 source:source[key],paise,description,restricted,channels
});
const neu=route("neu",100,"Tata Neu purchases",true,{qr:0,neu:1,idfc:0});
const phone=key=>route(key,100,"Cash redemption",false,{qr:0,neu:0,idfc:0,phonepe:1,online:2});
const pnb=route("pn4",50,"PNB cashback · 1,000 points minimum",false,{card:0,online:0});
const routes=new Map(Object.entries({
 "HDFC Bank Tata Neu Infinity RuPay":neu,
 "HDFC Bank Tata Neu Plus RuPay":neu,
 "HDFC Bank PIXEL Play RuPay":route("pixel",100,"PayZapp · 1,000 CashPoints minimum",true,{qr:0,neu:0,idfc:0}),
 "HDFC Bank UPI RuPay":route("upi",25,"Statement credit",false,{qr:0,idfc:0,neu:0}),
 "SBI Card PhonePe SELECT BLACK RuPay":phone("phone"),
 "SBI Card PhonePe PURPLE RuPay":phone("phone:1"),
 "SBI Card Bank of Maharashtra SimplySAVE RuPay":route("bom",25,"SBI reward value",true,{card:0,online:0}),
 "SBI Card IRCTC RuPay":route("rail",100,"Eligible IRCTC rail tickets",true,{card:0,online:0}),
 "ICICI Bank MakeMyTrip RuPay":route("mmt:2",100,"MakeMyTrip myCash",true,{card:0,online:0,mmt:1}),
 "ICICI Bank HPCL Super Saver RuPay":route("hp2",25,"Essentials only · implied by 5% for 20 points per ₹100",true,{card:0,online:0}),
 "IDFC FIRST Bank FIRST EA₹N RuPay":route("ear",100,"Cashback",false,{qr:0,neu:0,idfc:1}),
 "IDFC FIRST Bank FIRST Digital RuPay":route("id",25,"FIRST Private only · standard redemption",true,{private:0}),
 "IndusInd Bank Platinum RuPay":route("ind",35,"Cash credit · redeem up to 2,500 points/month",false,{card:1,online:1,qr:0,neu:0,idfc:0}),
 "AU Small Finance Bank ixigo RuPay":route("au4",50,"ixigo money",true,{qr:0,neu:0,idfc:0}),
 "Punjab National Bank Platinum RuPay":pnb,
 "Punjab National Bank Select RuPay":pnb,
 "Punjab National Bank Millennial RuPay":pnb
}));
export const iciciCards=["Coral","Rubyx","Sapphiro"].map(n=>"ICICI Bank "+n+" RuPay");
export const iciciSource="https://www.icici.bank.in/ishop/faqs";
export function conversion(label,quotes={}){
 if(!iciciCards.includes(label))return routes.get(label);
 const q=quotes[label];
 if(!q||!/^\d{1,9}$/.test(q.points)||!/^\d{1,9}(\.\d{1,2})?$/.test(q.discount)||!(Number(q.points)>0&&Number(q.discount)>0))return;
 const paise=Math.round(Number(q.discount)*100)/Number(q.points);
 return {paise,source:iciciSource,personal:true,restricted:false,channels:{card:0,online:0},
  description:"Personal iShop estimate · "+q.points+" points for ₹"+q.discount};
}
export const methods=[
 ["card","Direct domestic card payment"],["online","Online retail outside PhonePe"],
 ["qr","Merchant QR · other UPI app"],["neu","Merchant QR · Tata Neu UPI ID"],
 ["idfc","Merchant QR · IDFC FIRST Bank app"],["phonepe","Eligible PhonePe recharge"],
 ["mmt","MakeMyTrip booking"]
];
export function scenario(name,category,method,includeRestricted=false,linked=false,quotes={}){
 const r=conversion(name,quotes);
 if(r?.personal&&quotes[name]?.enabled!==true)return null;
 if(!r||r.restricted&&!includeRestricted||!["general","dining","grocery","travel","flights","hotels"].includes(category))return null;
 const qr=["qr","neu","idfc"].includes(method);
 let index=r.channels[method];
 if(linked&&qr&&r.channels.private===0)index=0;
 if(!Number.isInteger(index))return null;
 if(method==="phonepe"&&category!=="general")return null;
 if(method==="mmt"){
  if(!["flights","hotels"].includes(category))return null;
  index=category==="hotels"?1:2;
 }
 if(r.source===source.hp2&&category!=="grocery")return null;
 if(["grocery","dining"].includes(category)){
  if(r.source===source.bom)index=1;
  if(r.source===source.upi)index=2;
 }
 return {index,rule:rewardOptions(name)[index],route:r};
}
export function rankWallet(wallet,rules,amount,category,{method="card",includeRestricted=false,linked=false,usage={},quotes={}}={}){
 const spend=Number(amount);
 const items=wallet.map(card=>{
  const name=card.card_name,skip={card,ranked:false};
  if(!(spend>0)||!Number.isFinite(spend))return skip;
  if(!rewardOptions(name).length){
   if(!["card","online"].includes(method))return skip;
   const best=selectSpendRule(name,category,rules,spend);
   if(!best)return skip;
   return {card,ranked:true,rule:best,...spendValue(best,spend),isFallback:best.category!==category};
  }
  const choice=scenario(name,category,method,includeRestricted,linked,quotes);
  if(!choice)return skip;
  const {index,rule,route}=choice;
  const bucket=rule.unit==="NeuCoins"?0:index;
  const prior=rule.cap==null?0:usage[card.id||name]?.[bucket]??0;
  const result=estimateRupay(name,index,amount,prior);
  if(!result)return skip;
  const value=Math.round(result.value*route.paise)/100;
  if(value<=0)return {...skip,reason:result.capped?"Monthly cap exhausted":"Below earning threshold"};
  const label=route.description+" · ₹"+(route.paise/100).toLocaleString("en-IN",{maximumSignificantDigits:5})+" per unit"+(result.capped?" · capped":"");
  return {card,ranked:true,value,rate:value/spend*100,eligibleSpend:spend,unrewardedSpend:0,
   rule:{reward_label:label,source_url:route.source,earn_url:rule.source,personal:!!route.personal,verified_at:route.personal?null:"2026-12-27",
    condition_text:rule.use+" · "+result.value.toLocaleString("en-IN",{maximumFractionDigits:4})+" "+result.unit+
     (rule.cap==null?"":" · "+prior+" of "+rule.cap+" already earned this month")}};
 });
 return items.sort((a,b)=>Number(b.ranked)-Number(a.ranked)||(b.value||0)-(a.value||0));
}
