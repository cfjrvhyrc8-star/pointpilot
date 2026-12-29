// Exact product aliases only. Keep networks and variants distinct.
const hdfc=new Map([
 ["regalia gold","regalia-gold"],["regalia gold mastercard","regalia-gold"],
 ["infinia metal","infinia"],["infinia metal edition","infinia"],
 ["diners club black metal","diners-metal"],["diners black metal","diners-metal"],
 ["diners club black metal edition","diners-metal"],
 ["swiggy","swiggy"],["millennia","millennia"],["moneyback+","moneyback-plus"],
 ["moneyback plus","moneyback-plus"],["marriott bonvoy","marriott"],["upi rupay","upi-rupay"]
]);
export function cardArt(name){
 const key=name.toLowerCase().replace(/\b(credit card|card|bank)\b/g," ").replace(/\s+/g," ").trim();
 if(/^(axis )?atlas( visa)?$/.test(key))return "atlas";
 const product=key.replace(/^hdfc | hdfc$/g,"");
 if(product==="upi rupay"&&!key.includes("hdfc"))return null;
 return hdfc.get(product)||null;
}
