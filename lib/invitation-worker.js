// Server-side orchestration. The store must atomically claim queued rows and
// condition updates on the claim token. No default provider or production send.
export async function processInvitation(id,{store,provider,enabled=false,now=()=>new Date().toISOString()}={}){
 if(enabled!==true)return {status:'disabled'};
 if(!store||!provider||typeof provider.send!=='function')throw new Error('Invitation worker dependencies missing');
 const claim=await store.claim(id);
 if(!claim)return {status:'not-claimed'};
 const {claimToken,recipient,idempotencyKey}=claim;
 const finish=async update=>{if(await store.finish(id,claimToken,update)!==true)throw new Error('Invitation state requires reconciliation');};
 if(!claimToken||!recipient||!idempotencyKey)throw new Error('Invalid invitation claim');
 // Re-check membership after claiming: a revoked invitation must never be sent.
 let admitted;
 try{admitted=await store.isAdmitted(recipient);}catch{
  await finish({status:'review',reason:'admission-check-failed',at:now()});
  return {status:'review'};
 }
 if(!admitted){
  await finish({status:'cancelled',reason:'not-admitted',at:now()});
  return {status:'cancelled'};
 }
 let receipt;
 try{
  // Provider adapter must enforce a timeout and use the persisted idempotency key.
  receipt=await provider.send({recipient,idempotencyKey});
  if(typeof receipt?.id!=='string'||!receipt.id)throw new Error('Missing receipt');
 }catch{
  await finish({status:'review',reason:'delivery-uncertain',at:now()});
  return {status:'review'};
 }
 // Persist failure after acceptance must propagate: do not retry the send.
 const saved=await store.finish(id,claimToken,{status:'accepted',receipt:receipt.id,at:now()});
 if(saved!==true)throw new Error('Invitation receipt requires reconciliation');
 return {status:'accepted'}; // Provider acceptance does not assert inbox delivery.
}
