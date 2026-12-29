import {issuerImages} from "./issuer-images.js";
function normalize(name){
 return name.toLowerCase().replace(/₹/g,"r").replace(/\bamerican express\b/g,"amex")
  .replace(/\b(credit card|card|bank)\b/g," ").replace(/\s+/g," ").trim()
  .replace(/^idfc first first /,"idfc first ").replace(/^axis airtel axis$/,"axis airtel");
}
const files=new Map(),aliases=new Map();
for(const [label,file] of issuerImages){
 const slug=file.split(".")[0],key=normalize(label);
 files.set(slug,file);
 aliases.set(key,slug);
 const issuer=key.split(" ")[0];
 const product=key.slice(issuer.length+1);
 aliases.set(product+" "+issuer,slug);
 if(issuer==="idfc")aliases.set("idfc "+product.replace(/^first /,""),slug);
}
export function cardArtFile(slug){
 return files.get(slug)||slug+".png";
}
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
 const key=normalize(name);
 if(aliases.has(key))return aliases.get(key);
 if(/^(axis )?atlas( visa)?$/.test(key))return "atlas";
 const product=key.replace(/^hdfc | hdfc$/g,"");
 if(product==="upi rupay"&&!key.includes("hdfc"))return null;
 return hdfc.get(product)||null;
}
