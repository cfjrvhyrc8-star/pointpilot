import {validateInviteList} from './pilot-invite-list.js';

// Only a review report. Never grant, reactivate, enqueue or send.
export async function reviewCohort(client,input){
 const list=validateInviteList(input);
 if(!list.valid)throw new Error(list.errors.join(' '));
 const wanted=new Set(list.invitees.map(x=>x.email)), accounts=new Map();
 for(let page=1;;page++){
  const {data,error}=await client.auth.admin.listUsers({page,perPage:100});
  if(error||!Array.isArray(data?.users))throw new Error('Account check failed');
  for(const user of data.users){
   const email=user.email?.toLowerCase();
   if(!wanted.has(email))continue;
   if(accounts.has(email)||!user.id)throw new Error('Ambiguous account match');
   accounts.set(email,user);
  }
  if(!data.nextPage&&data.users.length<100)break;
  if(page>=100)throw new Error('Account review limit reached');
 }
 const ids=[...accounts.values()].map(u=>u.id);
 const members=ids.length?await client.from('pilot_members').select('user_id,active').in('user_id',ids):{data:[]};
 if(members.error||!members.data)throw new Error('Membership check failed');
 const active=new Map(members.data.map(m=>[m.user_id,m.active]));
 const report=[];
 for(const [index,{email}] of list.invitees.entries()){
  const user=accounts.get(email);
  const query=client.from('pilot_invitation_queue').select('status').eq('recipient',email).limit(1);
  const prior=await query;
  if(prior.error||!prior.data)throw new Error('Invitation check failed');
  let status='new-account-required';
  if(prior.data.length)status='hold-prior-invitation';
  else if(user){
   const history=await client.from('pilot_invitation_queue').select('status').eq('user_id',user.id).limit(1);
   if(history.error||!history.data)throw new Error('Invitation history unavailable');
   if(history.data.length)status='hold-prior-invitation';
   else if(user.deleted_at||Date.parse(user.banned_until)>Date.now()||!user.email_confirmed_at)status='hold-account-review';
   else if(active.get(user.id)===false)status='hold-revoked';
   else if(active.get(user.id)===true)status='already-active';
   else status='membership-review';
  }
  report.push({row:index+1,status});
 }
 return report;
}
