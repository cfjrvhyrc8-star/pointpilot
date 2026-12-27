// Eligible single purchases only. No conversion to cash or generic spend rules.
const sources = {
  "neu": "https://www.hdfc.bank.in/hindi/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/tata-neu-infinity-credit-card/pdf/tata_neu_infinity_card_tnc.pdf#page=1",
  "sbi": "https://www.sbicard.com/sbi-card-en/assets/media/images/personal/credit-cards/rewards/phonepe/tnc/RP-tnc.pdf#page=1",
  "pur": "https://www.sbicard.com/sbi-card-en/assets/media/images/personal/credit-cards/rewards/phonepe/tnc/PhonePe-SBI-Card-PURPLE-Reward-Program-TnC.pdf#page=1",
  "plus2": "https://www.hdfc.bank.in/hindi/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/tata-neu-plus-hdfc-bank-credit-card/pdfs/tata_neu_plus_card_tnc.pdf#page=1",
  "id": "https://www.idfcfirstbank.com/content/dam/idfcfirstbank/pdf/news-media/press-release/Press-Release-IDFC-FIRST-Bank-Launches-all-new-FIRST-EARN-RuPay-Credit-Card.pdf#page=2",
  "ix": "https://www.au.bank.in/pa/pa/pdf/credit-card/credit-card-member-agreement.pdf#page=29",
  "mmt": "https://www.icici.bank.in/about-us/article/icici-bank-and-makemytrip-launch-a-co-branded-credit-card-for-travel-enthusiasts",
  "first": "https://www.idfcfirstbank.com/content/dam/idfcfirstbank/pdf/FIRST-Private-Credit-Card-Reward-Points-Terms-and-Conditions.pdf#page=1",
  "pix": "https://www.hdfc.bank.in/kannada/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/pixel-play-credit-card/pixel-rupay-credit-card-faqs.pdf#page=2",
  "upi": "https://www.hdfc.bank.in/credit-cards/hdfc-bank-upi-rupay-credit-card",
  "ib": "https://www.indusind.bank.in/in/en/personal/cards/credit-card/platinum-rupay-credit-card.html",
  "hp": "https://www.icici.bank.in/personal-banking/cards/credit-card/hpcl-super-saver",
  "rail": "https://www.sbicard.com/sbi-card-en/assets/docs/pdf/irctc-rupay-handshak-booklet-combined.pdf#page=72",
  "bom": "https://www.sbicard.com/sbi-card-en/assets/media/images/personal/credit-cards/banking-partnership/bom-cards/bom-save-tnc.pdf#page=28",
  "ic": "https://www.icici.bank.in/about-us/news-room/2022/news-icici-bank-partners-with-npci-to-launch-rupay-credit-cards",
  "rub": "https://www.icici.bank.in/personal-banking/cards/credit-card/rubyx-credit-card",
  "sap": "https://www.icici.bank.in/personal-banking/cards/credit-card/sapphiro-card",
  "pnb": "https://pnbcard.in/rewards.html"
};
const points=(use,rate,block=100,cap=null)=>({use,rate,block,cap,unit:"reward points"});
const percent=(use,rate,unit,cap=null,min=0)=>({use,rate,unit,cap,min});
const neu=(base,bonus)=>[
 percent("Other UPI ID",base,"NeuCoins",500),
 percent("Tata Neu UPI ID",bonus,"NeuCoins",500)
];
const phone=(app,online,cap)=>[
 points("Merchant Scan & Pay",1,100,cap),
 points("Eligible PhonePe recharge or bill payment",app,100,cap),
 points("Eligible online retail outside PhonePe",online,100,cap)
];
const base=points("Standard domestic retail excluding fuel, insurance and utilities",2);
const gemstone=[base,points("Eligible utility or insurance",1),points("International retail, amount in INR",4)];
const pnb=points("Eligible retail purchase",2,150);
const rules={
 "HDFC Bank Tata Neu Infinity RuPay":["neu",neu(0.5,1.5)],
 "HDFC Bank Tata Neu Plus RuPay":["plus2",neu(0.25,1)],
 "SBI Card PhonePe SELECT BLACK RuPay":["sbi",phone(10,5,2000)],
 "SBI Card PhonePe PURPLE RuPay":["pur",phone(3,2,1000)],
 "IDFC FIRST Bank FIRST EA₹N RuPay":["id",[
  percent("Standard UPI via another app",0.5,"INR cashback"),
  percent("Standard UPI via IDFC FIRST Bank app",1,"INR cashback")]],
 "HDFC Bank PIXEL Play RuPay":["pix",[percent("Merchant UPI",1,"CashPoints",500)]],
 "AU Small Finance Bank ixigo RuPay":["ix",[points("Standard retail or UPI",5,200),points("Eligible ixigo train booking",20,200)]],
 "ICICI Bank MakeMyTrip RuPay":["mmt",[
  percent("Other eligible retail",1,"myCash"),percent("MakeMyTrip hotel",6,"myCash"),
  percent("MakeMyTrip flight, holiday, cab or bus",3,"myCash")]],
 "ICICI Bank HPCL Super Saver RuPay":["hp",[points("Grocery, department store or utility",20,100,400)]],
 "SBI Card IRCTC RuPay":["rail",[points("Non-fuel retail, base points only",1,125)]],
 "HDFC Bank UPI RuPay":["upi",[
  percent("Other eligible spend",1,"CashPoints",500,100),
  percent("Utility outside PayZapp",2,"CashPoints",500,100),
  percent("Grocery, supermarket, dining or PayZapp",3,"CashPoints",500,100)]],
 "ICICI Bank Coral RuPay":["ic",[base]],
 "IDFC FIRST Bank FIRST Digital RuPay":["first",[
  {...points("UPI linked to FIRST Private only",1,150),above2000:3}]],
 "IndusInd Bank Platinum RuPay":["ib",[points("Standard UPI outside special categories",2),points("Standard non-UPI retail",1)]],
 "SBI Card Bank of Maharashtra SimplySAVE RuPay":["bom",[
  points("Other eligible retail",1,150),points("Dining, movies, grocery or department store",10,150,5000)]],
 "ICICI Bank Rubyx RuPay":["rub",gemstone],
 "ICICI Bank Sapphiro RuPay":["sap",gemstone],
 "Punjab National Bank Platinum RuPay":["pnb",[points("Eligible retail purchase",1)]],
 "Punjab National Bank Select RuPay":["pnb",[pnb]],
 "Punjab National Bank Millennial RuPay":["pnb",[pnb]]
};
export function rewardOptions(label){
 if(!Object.hasOwn(rules,label))return [];
 const [key,list]=rules[label];
 return list.map(rule=>({...rule,source:sources[key]}));
}
const valid=x=>/^\d{1,9}(\.\d{1,2})?$/.test(String(x));
export function estimateRupay(label,index,amount,used=0){
 const rule=rewardOptions(label)[index];
 if(!Number.isInteger(index)||!rule||!valid(amount)||Number(amount)<=0||!valid(used))return null;
 const paise=Math.round(Number(amount)*100);
 const rate=rule.above2000&&paise>200000?rule.above2000:rule.rate;
 const gross=rule.block?Math.floor(paise/(100*rule.block))*rate:
   paise<rule.min*100?0:paise*Math.round(rate*100)/1000000;
 const remaining=rule.cap==null?Infinity:Math.max(0,rule.cap-Number(used));
 const value=Math.min(gross,remaining);
 return {value,gross,rate,capped:gross>remaining,unit:rule.unit};
}
