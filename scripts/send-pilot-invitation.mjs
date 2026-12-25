// One previously admitted queue item per explicit invocation. No batch or retry mode.
import {createClient} from '@supabase/supabase-js';
import {invitationStore} from '../lib/invitation-store.js';
import {processInvitation} from '../lib/invitation-worker.js';
import {resendInvitations} from '../lib/resend-invitations.js';
const [id,confirmation]=process.argv.slice(2);
const {RESEND_API_KEY,POINTPILOT_ADMIN_SECRET,POINTPILOT_INVITATIONS_ENABLED}=process.env;
if(process.argv.length!==4||confirmation!=='--send-approved'||POINTPILOT_INVITATIONS_ENABLED!=='true'||
 !POINTPILOT_ADMIN_SECRET?.startsWith('sb_secret_')||!(/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id||''))){
 console.error('Disabled. Requires approved production credentials, enable flag, one queue UUID and --send-approved.');
 process.exitCode=1;
}else try{
 const provider=resendInvitations({apiKey:RESEND_API_KEY});
 const client=createClient('https://oiwhjqmxppsnrlalincq.supabase.co',POINTPILOT_ADMIN_SECRET,{auth:{persistSession:false,autoRefreshToken:false}});
 const {status}=await processInvitation(id,{provider,store:invitationStore(client),enabled:true});
 console.log(status);
 if(status!=='accepted')process.exitCode=1;
}catch{
 console.error('Delivery unconfirmed. Review the queue and provider before retrying.');
 process.exitCode=1;
}
