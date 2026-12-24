import {cardNamesMatch} from './card-identity.js';
import {discoverUnownedCards} from './card-discovery.js';

// Only separately audited independent-cap models belong here. Editorial
// catalogue scores and conditional spend_rules are not interchangeable models.
export const REVIEWED_DISCOVERY_CARDS=[];

export function compareDiscoveryProfile({wallet=[],catalogue=REVIEWED_DISCOVERY_CARDS,spend,annualFeeLimit,asOf}){
 if(!Number.isFinite(annualFeeLimit)||annualFeeLimit<0)throw new Error('Enter a valid annual fee limit.');
 if(Object.values(spend).some(value=>typeof value!=='number'||!Number.isFinite(value)||value<0))throw new Error('Enter valid monthly spending amounts.');
 if(!Object.values(spend).some(value=>value>0))return {status:'needs-spend',recommendations:[]};
 if(!catalogue.length)return {status:'catalogue-pending',recommendations:[]};
 const owned=wallet.map(card=>catalogue.find(model=>model.id===card.card_id||cardNamesMatch(model.name,card.card_name))||{name:card.card_name,reviewed:false});
 const result=discoverUnownedCards({owned,candidates:catalogue,spend,asOf});
 if(result.status!=='matches')return result;
 const recommendations=result.recommendations.filter(card=>card.annualFeeTotal<=annualFeeLimit);
 return {...result,status:recommendations.length?'matches':'fee-limit',recommendations};
}
