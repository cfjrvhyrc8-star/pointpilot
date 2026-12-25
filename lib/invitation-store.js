import {randomUUID} from 'node:crypto';
export function invitationStore(client,approved=null){
 const queue=()=>client.from('pilot_invitation_queue');
 const claims=new Map();
 return {
  async enqueue({userId,email,campaign}){
   const recipient=String(email).trim().toLowerCase();
   const {data,error}=await client.auth.admin.getUserById(userId);
   if(error||data.user?.email?.toLowerCase()!==recipient)throw new Error('Invitation identity mismatch');
   const result=await queue().upsert({user_id:userId,recipient,campaign},{onConflict:'user_id,campaign',ignoreDuplicates:true}).select('id');
   if(result.error)throw new Error('Unable to enqueue invitation');
   if(result.data.length)return result.data[0].id;
   const existing=await queue().select('id').eq('user_id',userId).eq('campaign',campaign).single();
   if(existing.error)throw new Error('Unable to find invitation');
   return existing.data.id;
  },
  async claim(id){
   const token=randomUUID();
   if(approved&&approved.queueId!==id)return null;
   let claim=queue().update({status:'processing',claim_token:token,updated_at:new Date().toISOString()}).eq('id',id).eq('status','queued').is('receipt',null);
   if(approved)claim=claim.eq('campaign',approved.campaign).eq('user_id',approved.userId).eq('recipient',approved.email);
   const result=await claim.select('user_id,recipient,idempotency_key');
   if(result.error)throw new Error('Unable to claim invitation');
   const row=result.data[0];if(!row)return null;
   claims.set(row.recipient,row.user_id);
   return {claimToken:token,recipient:row.recipient,idempotencyKey:row.idempotency_key};
  },
  async isAdmitted(recipient){
   const id=claims.get(recipient);if(!id)return false;
   const user=await client.auth.admin.getUserById(id);
   if(user.error)throw new Error('Identity check failed');
   const account=user.data.user;
   if(account?.email?.toLowerCase()!==recipient||!account.email_confirmed_at||account.deleted_at||Date.parse(account.banned_until)>Date.now())return false;
   const membership=await client.from('pilot_members').select('active').eq('user_id',id).maybeSingle();
   if(membership.error)throw new Error('Admission check failed');
   return membership.data?.active===true;
  },
  async finish(id,token,update){
   if(!['accepted','review','cancelled'].includes(update.status))throw new Error('Invalid delivery state');
   if(approved&&approved.queueId!==id)return null;
   const result=await queue().update({status:update.status,receipt:update.receipt||null,reason:update.reason||null,updated_at:update.at}).eq('id',id).eq('claim_token',token).eq('status','processing').select('id');
   if(result.error)throw new Error('Unable to persist invitation result');
   return result.data.length===1;
  }
 };
}
