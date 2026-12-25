import {createClient} from 'npm:@supabase/supabase-js@2.116.0';
import {invitationStore} from '../../../lib/invitation-store.js';
import {processInvitation} from '../../../lib/invitation-worker.js';
import {resendInvitations} from '../../../lib/resend-invitations.js';
import {approvedInvitation} from '../../../lib/invitation-approval.js';

const headers={'Cache-Control':'no-store','Access-Control-Allow-Origin':'https://pointpilot.in','Access-Control-Allow-Headers':'authorization,x-client-info,apikey,content-type','Access-Control-Allow-Methods':'POST,OPTIONS'};
const reply=(status:string,code=200)=>Response.json({status},{status:code,headers});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply('denied',405);
 try{
  const token=req.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1];
  if(!token)return reply('denied',401);
  const client=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:{user},error}=await client.auth.getUser(token);
  if(error||!user?.email_confirmed_at||user.id!=='__APPROVED_OWNER_UUID__')return reply('denied',403);
  const staff=await client.from('assist_staff').select('user_id').eq('user_id',user.id).single();
  const member=await client.from('pilot_members').select('active').eq('user_id',user.id).single();
  if(!staff.data||!member.data?.active)return reply('denied',403);
  const provider=resendInvitations({apiKey:Deno.env.get('POINTPILOT_INVITATION_RESEND_KEY')?.trim()});
  const body=await req.json();
  const enabled=Deno.env.get('POINTPILOT_INVITATIONS_ENABLED')==='true';
  if(body?.action==='status')return reply(enabled?'approval-required':'disabled');
  if(!enabled||body?.action!=='send-approved')return reply('disabled',403);
  const approval=approvedInvitation(Deno.env.get('POINTPILOT_APPROVED_INVITATIONS'),body.queueId);
  if(!approval)return reply('unapproved',403);
  const result=await processInvitation(approval.queueId,{store:invitationStore(client,approval),provider,enabled:true});
  return reply(result.status);
 }catch{return reply('review',500)}
});
