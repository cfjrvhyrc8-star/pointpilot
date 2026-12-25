// Send only through the hosted worker. Never load the Resend or service-role key locally.
const [queueId,confirmation]=process.argv.slice(2);
const {POINTPILOT_OPERATOR_TOKEN, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}=process.env;
if(process.argv.length!==4||confirmation!=='--send-approved'||!POINTPILOT_OPERATOR_TOKEN||
 !NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.startsWith('sb_publishable_')||!(/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(queueId||''))){
 console.error('Requires a private operator session, a publishable key, one queue UUID and --send-approved.');
 process.exitCode=1;
}else try{
 const response=await fetch('https://oiwhjqmxppsnrlalincq.supabase.co/functions/v1/pilot-invitation-worker',{
  method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),
  headers:{'Content-Type':'application/json',apikey:NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,Authorization:'Bearer '+POINTPILOT_OPERATOR_TOKEN},
  body:JSON.stringify({action:'send-approved',queueId})
 });
 const {status}=await response.json();
 if(!response.ok||status!=='accepted')throw Error();
 console.log('Accepted. Verify the receipt and delivery event before continuing.');
}catch{
 console.error('Delivery unconfirmed. Check the queue and provider before retrying.');
 process.exitCode=1;
}
