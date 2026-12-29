import {additions} from "./india-additions.js";
export const CARD_CATALOG_REVIEWED_AT="2026-09-24";

// PointPilot's India shortlist is editorial, not an issuer or affiliate ranking.
// Product terms change frequently: each row links to the issuer and deliberately
// keeps variable benefits qualitative unless a calculation rule is verified.
export const TOP_CARDS=[
 {rank:1,issuer:"HDFC Bank",name:"Infinia Metal",tier:"Super-premium",bestFor:["Travel","SmartBuy"],fee:12500,forex:2,score:94,earn:"Premium base rewards with SmartBuy acceleration",source:"https://www.hdfc.bank.in/credit-cards/infinia-credit-card"},
 {rank:2,issuer:"HDFC Bank",name:"Diners Club Black Metal",tier:"Super-premium",bestFor:["Travel","Dining"],fee:10000,forex:2,score:92,earn:"5 RP/₹150 base; accelerated SmartBuy routes",source:"https://www.hdfc.bank.in/credit-cards/diners-club-black-metal-edition-credit-card"},
 {rank:3,issuer:"Axis Bank",name:"Atlas",tier:"Premium",bestFor:["Air miles","Travel"],fee:5000,forex:3.5,score:90,earn:"EDGE Miles-led travel rewards",source:"https://www.axisbank.com/retail/cards/credit-card/axis-bank-atlas-credit-card"},
 {rank:4,issuer:"American Express",name:"Platinum Travel",tier:"Premium",bestFor:["Milestones","Travel"],fee:5000,forex:3.5,score:89,earn:"Membership Rewards with spend milestones",source:"https://www.americanexpress.com/in/credit-cards/platinum-travel-credit-card/"},
 {rank:5,issuer:"HSBC",name:"Premier Metal",tier:"Super-premium",bestFor:["International","Travel"],fee:20000,forex:0.99,score:88,earn:"Premium travel and accelerated reward routes",source:"https://www.hsbc.co.in/credit-cards/products/premier/"},
 {rank:6,issuer:"ICICI Bank",name:"Emeralde Private Metal",tier:"Super-premium",bestFor:["Lifestyle","Golf"],fee:12500,forex:2,score:87,earn:"Premium ICICI rewards and lifestyle access",source:"https://www.icici.bank.in/personal-banking/cards/credit-card/emeralde-private-metal-credit-card"},
 {rank:7,issuer:"Axis Bank",name:"Magnus for Burgundy",tier:"Super-premium",bestFor:["Premium travel","Transfers"],fee:30000,forex:2,score:86,earn:"EDGE Rewards with Burgundy-linked benefits",source:"https://www.axisbank.com/retail/cards/credit-card/magnus-credit-card"},
 {rank:8,issuer:"American Express",name:"Platinum Charge",tier:"Super-premium",bestFor:["Hotels","Lifestyle"],fee:66000,forex:3.5,score:85,earn:"Membership Rewards and premium travel benefits",source:"https://www.americanexpress.com/in/charge-cards/platinum-card/"},
 {rank:9,issuer:"ICICI Bank",name:"Times Black",tier:"Super-premium",bestFor:["Luxury","Air India"],fee:20000,forex:1.49,score:84,earn:"ICICI Reward Points with premium travel routes",source:"https://www.icici.bank.in/personal-banking/cards/credit-card/times-black-icici-credit-card"},
 {rank:10,issuer:"IDFC FIRST Bank",name:"FIRST Mayura",tier:"Premium",bestFor:["Zero forex","Travel"],fee:5999,forex:0,score:83,earn:"Progressive earn rate with travel redemption",source:"https://www.idfcfirstbank.com/credit-card/mayura"},
 {rank:11,issuer:"HDFC Bank",name:"Marriott Bonvoy",tier:"Premium",bestFor:["Hotels","Marriott"],fee:3000,forex:3.5,score:82,earn:"Marriott Bonvoy points on eligible spends",source:"https://www.hdfc.bank.in/credit-cards/marriott-bonvoy-hdfc-bank-credit-card"},
 {rank:12,issuer:"SBI Card",name:"AURUM",tier:"Super-premium",bestFor:["Lifestyle","Travel"],fee:9999,forex:1.99,score:81,earn:"AURUM Reward Points and premium privileges",source:"https://www.sbicard.com/en/personal/credit-cards/premium/aurum.page"},
 {rank:13,issuer:"Standard Chartered",name:"Ultimate",tier:"Premium",bestFor:["General spend","Rewards"],fee:5000,forex:2,score:80,earn:"High-value reward points on eligible retail spend",source:"https://www.sc.com/in/credit-cards/ultimate-card/"},
 {rank:14,issuer:"HDFC Bank",name:"Regalia Gold",tier:"Premium",bestFor:["Travel","Milestones"],fee:2500,forex:2,score:79,earn:"Reward Points with milestone travel vouchers",source:"https://www.hdfc.bank.in/credit-cards/regalia-gold-credit-card"},
 {rank:15,issuer:"AU Small Finance Bank",name:"Zenith+",tier:"Premium",bestFor:["Travel","Dining"],fee:4999,forex:0.99,score:78,earn:"Accelerated rewards across selected categories",source:"https://www.au.bank.in/personal-banking/credit-cards/zenith-plus-credit-card"},
 {rank:16,issuer:"IndusInd Bank",name:"Pinnacle",tier:"Premium",bestFor:["Lifestyle","Rewards"],fee:15000,forex:3.5,score:77,earn:"Accelerated rewards on selected online spends",source:"https://www.indusind.com/in/en/personal/cards/credit-card/pinnacle-world-credit-card.html"},
 {rank:17,issuer:"IndusInd Bank",name:"EazyDiner Platinum",tier:"Dining",bestFor:["Dining","Restaurants"],fee:2000,forex:3.5,score:76,earn:"Dining-led discounts and EazyDiner benefits",source:"https://www.indusind.com/in/en/personal/cards/credit-card/eazydiner-platinum-credit-card.html"},
 {rank:18,issuer:"YES BANK",name:"Marquee",tier:"Premium",bestFor:["Online spend","Travel"],fee:4999,forex:1,score:75,earn:"Accelerated YES Rewardz on selected spends",source:"https://www.yesbank.in/personal-banking/yes-individual/cards/credit-cards/marquee-credit-card"},
 {rank:19,issuer:"RBL Bank",name:"World Safari",tier:"Travel",bestFor:["Zero forex","Travel"],fee:3000,forex:0,score:74,earn:"Travel benefits with zero foreign-currency markup",source:"https://www.rblbank.com/personal-banking/cards/credit-cards/world-safari-credit-card"},
 {rank:20,issuer:"IDFC FIRST Bank",name:"FIRST Wealth",tier:"Premium LTF",bestFor:["Lifetime free","Travel"],fee:0,forex:1.5,score:73,earn:"Reward Points with no-expiry positioning",source:"https://www.idfcfirstbank.com/credit-card/wealth"},
 {rank:21,issuer:"HDFC Bank",name:"Tata Neu Infinity",tier:"Co-brand",bestFor:["Tata Neu","UPI"],fee:1499,forex:3.5,score:72,earn:"NeuCoins across Tata Neu and eligible spends",source:"https://www.hdfc.bank.in/credit-cards/tata-neu-infinity-hdfc-bank-credit-card"},
 {rank:22,issuer:"SBI Card",name:"Cashback",tier:"Cashback",bestFor:["Online spend","Cashback"],fee:999,forex:3.5,score:71,earn:"Cashback-led value on eligible online and offline spend",source:"https://www.sbicard.com/en/personal/credit-cards/rewards/cashback-sbi-card.page"},
 {rank:23,issuer:"Axis Bank",name:"Airtel Axis",tier:"Cashback",bestFor:["Utilities","Airtel"],fee:500,forex:3.5,score:70,earn:"Cashback on eligible Airtel, utility and partner spends",source:"https://www.axisbank.com/retail/cards/credit-card/airtel-axis-bank-credit-card"},
 {rank:24,issuer:"HDFC Bank",name:"Swiggy",tier:"Cashback",bestFor:["Dining","Online spend"],fee:500,forex:3.5,score:69,earn:"Cashback on eligible Swiggy and online spends",source:"https://www.hdfc.bank.in/credit-cards/swiggy-hdfc-bank-credit-card"},
 {rank:25,issuer:"ICICI Bank",name:"Amazon Pay",tier:"Cashback LTF",bestFor:["Amazon","Cashback"],fee:0,forex:3.5,score:68,earn:"Amazon Pay cashback on eligible transactions",source:"https://www.icici.bank.in/personal-banking/cards/credit-card/amazon-pay-credit-card"},
 {rank:26,issuer:"Axis Bank",name:"ACE",tier:"Cashback",bestFor:["Utilities","Everyday"],fee:499,forex:3.5,score:67,earn:"Cashback on eligible utility and everyday spends",source:"https://www.axisbank.com/retail/cards/credit-card/axis-bank-ace-credit-card"},
 {rank:27,issuer:"Axis Bank",name:"Flipkart",tier:"Cashback",bestFor:["Flipkart","Online spend"],fee:500,forex:3.5,score:66,earn:"Cashback across eligible Flipkart and partner spends",source:"https://www.axisbank.com/retail/cards/credit-card/flipkart-axisbank-credit-card"},
 {rank:28,issuer:"Scapia Federal",name:"Scapia",tier:"Travel LTF",bestFor:["Zero forex","Travel"],fee:0,forex:0,score:65,earn:"Scapia Coins for eligible travel and retail spend",source:"https://www.scapia.cards/"},
 {rank:29,issuer:"OneCard",name:"One Credit Card",tier:"LTF",bestFor:["Offers","Everyday"],fee:0,forex:null,score:64,earn:"OneRewards with location and category offers",source:"https://www.getonecard.app/"},
 {rank:30,issuer:"Federal Bank",name:"Celesta",tier:"Premium LTF",bestFor:["Lifestyle","Lounge"],fee:0,forex:3.5,score:63,earn:"Reward Points with lifestyle benefits",source:"https://www.federalbank.co.in/credit-cards"},
 ...additions
];

export const SPEND_SCENARIOS={
 travel:{label:"Flights & travel",keywords:["Travel","Air miles","Premium travel"],explain:"Prioritises travel earn, transfer flexibility and foreign-currency cost."},
 dining:{label:"Dining",keywords:["Dining","Restaurants"],explain:"Prioritises dining-led cards and then overall reward strength."},
 online:{label:"Online shopping",keywords:["Online spend","Amazon","Flipkart"],explain:"Prioritises online cashback or accelerated e-commerce rewards."},
 utilities:{label:"Utilities & bills",keywords:["Utilities","Everyday"],explain:"Prioritises cards designed for recurring household payments."},
 international:{label:"International spend",keywords:["Zero forex","International"],explain:"Prioritises lower forex markup before headline rewards."},
 general:{label:"Everyday spend",keywords:["Everyday","General spend","Cashback"],explain:"Balances reward strength, annual fee and broad usefulness."}
};

export function rankForSpend({category="general",amount=0,ownedNames=[]}={}){
 const scenario=SPEND_SCENARIOS[category]||SPEND_SCENARIOS.general;
 const owned=ownedNames.map(x=>String(x).toLowerCase());
 return TOP_CARDS.filter(card=>card.score!=null).map(card=>{
   const match=card.bestFor.filter(tag=>scenario.keywords.includes(tag)).length;
   const isOwned=owned.some(name=>name.includes(card.name.toLowerCase())||card.name.toLowerCase().includes(name));
   const feePenalty=card.fee===0?0:Math.min(6,card.fee/10000);
   const forexBonus=category==="international"?(card.forex===0?14:Math.max(0,5-Number(card.forex||5))):0;
   const fit=Math.round(card.score*.55+match*12+forexBonus-feePenalty+(isOwned?8:0));
   return {...card,isOwned,fit,amount:Number(amount||0),reason:match?`Strong fit for ${scenario.label.toLowerCase()}`:(isOwned?"Already in your wallet":"Broad secondary option")};
 }).sort((a,b)=>b.fit-a.fit||a.rank-b.rank);
}
