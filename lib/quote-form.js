// Convert staff-entered draft fields without silently treating blanks as zero.
export function quoteFormLines(rows){
 if(!Array.isArray(rows)||rows.length>20)throw new Error('Use at most 20 redemption lines.');
 return rows.map((row,index)=>{
  const text=name=>{
   if(typeof row[name]!=='string'||!row[name].trim())throw new Error(`Redemption ${index+1}: enter ${name}.`);
   return row[name].trim();
  };
  const points=text('points'),rate=text('rate');
  if(!/^\d+$/.test(points)||!Number.isSafeInteger(Number(points))||Number(points)<=0)throw new Error(`Redemption ${index+1}: points must be a positive whole number.`);
  if(!/^\d+(\.\d+)?$/.test(rate)||!Number.isFinite(Number(rate))||Number(rate)<=0)throw new Error(`Redemption ${index+1}: enter a positive INR rate.`);
  return {kind:'final-redemption',fundingChainId:text('fundingChainId'),programme:text('programme'),rateVersion:text('rateVersion'),points:Number(points),rate:Number(rate)};
 });
}
