// Import only from the server-side worker. Never expose delivery credentials to Next clients.
export function resendInvitations({apiKey,fetchImpl=fetch}={}){
 if(typeof document!=='undefined'||!/^re_[a-zA-Z0-9_-]+$/.test(apiKey||''))throw new Error('Missing server delivery configuration');
 return {async send({recipient,idempotencyKey}){
  if(typeof recipient!=='string'||recipient.length>254||!(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(recipient))||
     typeof idempotencyKey!=='string'||!(/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(idempotencyKey)))throw new Error('Invalid invitation claim');
  const response=await fetchImpl('https://api.resend.com/emails',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),
   headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json','Idempotency-Key':'pilot/'+idempotencyKey},
   body:JSON.stringify({from:'PointPilot <no-reply@pointpilot.in>',to:[recipient],reply_to:'arvinduppal@me.com',
    subject:'Your invitation to PointPilot',
    text:'Welcome to the PointPilot private pilot.\n\nOpen https://pointpilot.in/login and use this email address to request a one-time code. Enter it on the login page. Never share your code.\n\nStart with Wallet to review your cards, then explore My plan and My trip.\n\nFor help, reply to this email. If you weren’t expecting this invitation, you can ignore it.'})
  });
  if(!response.ok)throw new Error('Delivery not confirmed');
  const {id}=await response.json();
  if(typeof id!=='string'||!id.trim())throw new Error('Missing delivery receipt');
  return {id};
 }};
}
