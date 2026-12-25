// A private approval binds a specific queue row, identity, mailbox and campaign.
// No supplied request can add a recipient or enable delivery.
const uuid=value=>typeof value==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(value);
export function approvedInvitation(config,queueId,now=Date.now()){
 if(!uuid(queueId)||!config)return null;
 let batch;
 try{batch=JSON.parse(config)}catch{return null}
 if(!Array.isArray(batch?.entries)||!batch.entries.length||batch.entries.length>100)return null;
 if(!Number.isSafeInteger(batch.expiresAt)||batch.expiresAt<=now||batch.expiresAt-now>86400000)return null;
 if(typeof batch.campaign!=='string'||!/^pilot-[a-z0-9-]{1,80}$/.test(batch.campaign))return null;
 const seen=new Set();
 let match=null;
 for(const item of batch.entries){
  if(!uuid(item?.queueId)||!uuid(item.userId)||typeof item.email!=='string'||item.email.length>254||
    !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(item.email))return null;
  for(const value of [item.queueId,item.userId,item.email]){
   if(seen.has(value))return null;
   seen.add(value);
  }
  if(item.queueId===queueId)match={queueId,userId:item.userId,email:item.email,campaign:batch.campaign};
 }
 return match;
}
