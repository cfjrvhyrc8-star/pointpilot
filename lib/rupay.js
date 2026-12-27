const sources = {
  "neu": "https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/tata-neu-infinity-credit-card/pdf/tata_neu_infinity_card_tnc.pdf#page=1",
  "upi": "https://www.hdfc.bank.in/credit-cards/hdfc-bank-upi-rupay-credit-card",
  "phone": "https://www.sbicard.com/sbi-card-en/assets/docs/pdf/who-we-are/notices/SEFilingPressReleaseJuly2025.pdf#page=2",
  "icici": "https://www.icici.bank.in/personal-banking/cards/credit-card/rupay-credit-card",
  "pnb": "https://www.pnbcard.in/Documents/FAQ.pdf#page=1",
  "earn": "https://www.idfcfirstbank.com/content/dam/idfcfirstbank/pdf/news-media/press-release/Press-Release-IDFC-FIRST-Bank-Launches-all-new-FIRST-EARN-RuPay-Credit-Card.pdf#page=2",
  "digital": "https://www.idfcfirstbank.com/content/dam/idfcfirstbank/pdf/credit-card/MITC-Document-Customer.pdf#page=4",
  "au": "https://www.au.bank.in/pdfs/press-release/2024/ixigo-and-au-small-finance-bank-launch-rupay-variant-of-their-co-branded-travel-credit-card---july-12-2024.pdf#page=1",
  "pixel": "https://www.hdfc.bank.in/credit-cards/pixel-play-credit-card",
  "plus": "https://www.hdfc.bank.in/credit-cards/rupay-credit-card",
  "indus": "https://indie.indusind.bank.in/in/en/personal/cards/credit-card/platinum-rupay-credit-card.html",
  "rail": "https://www.sbicard.com/en/who-we-are.page.page",
  "bom": "https://www.sbicard.com/lscs/v1/rsvnlt/nodeid/8459094116718712140#page=13"
};
const h="HDFC Bank", i="ICICI Bank", s="SBI Card", p="Punjab National Bank", f="IDFC FIRST Bank";
export const RUPAY = [
 [h,"Tata Neu Infinity","Shopping","Compare NeuCoin limits for Tata purchases and UPI.","neu"],
 [s,"PhonePe SELECT BLACK","UPI","Check which PhonePe bill payments qualify for rewards.","phone"],
 [f,"FIRST EA₹N","UPI","Check deposit requirements and cashback limits.","earn"],
 [h,"PIXEL Play","Shopping","Compare the available shopping and dining packs.","pixel"],
 ["AU Small Finance Bank","ixigo","Travel","Review ixigo booking discounts and exclusions.","au"],
 [i,"MakeMyTrip","Travel","Compare hotel and flight booking benefits.","icici"],
 [h,"Tata Neu Plus","Shopping","Check monthly limits on UPI NeuCoins.","plus"],
 [s,"PhonePe PURPLE","UPI","Compare recharge and everyday payment rewards.","phone"],
 [i,"HPCL Super Saver","Fuel","Check eligible pumps and fuel surcharge limits.","icici"],
 [s,"IRCTC","Travel","Review eligible train classes and booking channels.","rail"],
 [h,"UPI","UPI","Check CashPoint redemption conditions.","upi"],
 [i,"Coral","Everyday","Check the reward rules for merchant payments.","icici"],
 [f,"FIRST Digital","UPI","Review the link to your primary credit card.","digital"],
 ["IndusInd Bank","Platinum","UPI","Check eligible QR payments and reward limits.","indus"],
 [s,"Bank of Maharashtra SimplySAVE","Everyday","Review the co-branded card’s spending categories.","bom"],
 [i,"Rubyx","Everyday","Compare annual fees and spending thresholds.","icici"],
 [i,"Sapphiro","Travel","Check lounge access requirements before travel.","icici"],
 [p,"Platinum","Everyday","Compare fees and eligibility with Select.","pnb"],
 [p,"Select","Everyday","Check current benefits for the Select variant.","pnb"],
 [p,"Millennial","Everyday","Review eligibility and spending requirements.","pnb"]
].map(([issuer,name,category,note,key],index)=>({
 issuer,name,category,note,source:sources[key],rank:index+1,label:issuer+" "+name+" RuPay"
}));

export function filterRupay(query,category){
 const clean=s=>s.toLowerCase().replaceAll("₹","r").trim();
 return RUPAY.filter(c=>(!category||c.category===category)&&
 clean(query).split(/\s+/).every(word=>clean(c.label+" "+c.category).includes(word)));
}
