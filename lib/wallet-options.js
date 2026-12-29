import {TOP_CARDS} from "./card-catalog.js";
import {RUPAY} from "./rupay.js";

const sorted=names=>names.sort((a,b)=>a.localeCompare(b));
export const walletGroups=[
 ["RuPay",sorted(RUPAY.map(c=>c.label))],
 ["Other cards",sorted(TOP_CARDS.filter(c=>c.tier!=="RuPay").map(c=>c.issuer+" "+c.name))]
];

const programmes=new Map([
 ["Axis Bank Atlas","EDGE Miles"],
 ["Axis Bank Magnus for Burgundy","EDGE Rewards"],
 ["American Express Platinum Travel","Membership Rewards"],
 ["American Express Platinum Charge","Membership Rewards"],
 ["IDFC FIRST Bank FIRST Mayura","IDFC FIRST Reward Points"],
 ["IDFC FIRST Bank FIRST Wealth","IDFC FIRST Reward Points"],
 ["HDFC Bank Tata Neu Infinity","NeuCoins"],
 ["HDFC Bank Tata Neu Infinity RuPay","NeuCoins"],
 ["HDFC Bank Tata Neu Plus RuPay","NeuCoins"],
 ["HDFC Bank Marriott Bonvoy","Marriott Bonvoy points"]
]);
export function pointsName(name){
 return programmes.get(name.trim())||"Reward points";
}
