import {pilotOperator} from '../../../lib/pilot-admin.js';
export const dynamic='force-dynamic';
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(request){
 try{
  const context=await pilotOperator(request);if(context.error)return reply({error:context.error},context.status);
  const [members,history,invitations,invitationHistory]=await Promise.all([
   context.admin.from('pilot_members').select('user_id,active,created_at').order('created_at',{ascending:false}).limit(100),
   context.admin.from('pilot_access_events').select('id,user_id,actor_id,active,operation,created_at').order('id',{ascending:false}).limit(100),
   context.admin.from('pilot_invitation_queue').select('id,user_id,campaign,status,reason,created_at,updated_at').order('created_at',{ascending:false}).limit(100),
   context.admin.from('pilot_invitation_events').select('id,invitation_id,actor_id,action,evidence,created_at').order('id',{ascending:false}).limit(100)
  ]);
  if(members.error||history.error)throw new Error();
  return reply({members:members.data,history:history.data,actor:context.actor,invitationHistory:invitationHistory.error?null:invitationHistory.data,invitationHistoryError:invitationHistory.error?'Invitation review history is unavailable. Refresh to try again.':null,invitations:invitations.error?null:invitations.data,invitationError:invitations.error?'Invitation queue is unavailable. Refresh after its setup is complete.':null});
 }catch{return reply({error:'Unable to load operator workspace. Please retry.'},503);}
}
export async function POST(request){
 try{
  const context=await pilotOperator(request);if(context.error)return reply({error:context.error},context.status);
  const body=await request.json();
  if(body.action==='reconcile'){
   if(body.confirm!==true||!['accepted','cancelled','queued'].includes(body.resolution)||typeof body.evidence!=='string'||body.evidence.trim().length<10||body.evidence.length>2000||! /^[0-9a-f-]{36}$/i.test(body.invitationId||'')||typeof body.expectedUpdated!=='string'||!Number.isFinite(Date.parse(body.expectedUpdated))||(body.resolution==='queued'&&body.confirmNotSent!==true)||(body.resolution==='accepted'&&(typeof body.receipt!=='string'||!body.receipt.trim()||body.receipt.length>500)))return reply({error:'Confirm the review evidence and resolution. A retry requires confirmation that no message was sent.'},400);
   const result=await context.admin.rpc('operator_reconcile_invitation',{target_id:body.invitationId,operator_id:context.actor,expected_updated:body.expectedUpdated,resolution:body.resolution,evidence_text:body.evidence,receipt_text:body.resolution==='accepted'?body.receipt:null});
   if(result.error)return reply({error:'Reconciliation was not confirmed. Refresh and check the invitation state and recipient access before trying again.'},409);
   return reply({message:'Invitation review recorded. Requeued invitations require a separate worker run; no email was sent here.'});
  }
  if(!['grant','revoke'].includes(body.action)||body.confirm!==true||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.userId||'')||typeof body.email!=='string'||body.email.length>254)return reply({error:'Confirm an action with an account ID and matching email.'},400);
  if(body.userId===context.actor)return reply({error:'Use a second operator to change your own access.'},400);
  const target=await context.admin.auth.admin.getUserById(body.userId);
  if(target.error||target.data.user?.email?.toLowerCase()!==body.email.trim().toLowerCase())return reply({error:'Account ID and email do not match.'},400);
  const result=await context.admin.rpc('operator_set_pilot_access',{target_id:body.userId,operator_id:context.actor,enabled:body.action==='grant'});
  if(result.error)throw new Error();
  return reply({message:body.action==='grant'?'Access granted. No invitation email was sent.':'Access revoked. Saved records are retained.'});
 }catch{return reply({error:'Access update could not be confirmed. Refresh before retrying.'},503);}
}
