'use client';
import {useState} from 'react';
import {getSupabase} from '../../../lib/supabase-browser.js';
import {authStep} from '../../../lib/auth-timeout.js';

export default function InvitationStatus(){
 const [message,setMessage]=useState('');
 const [busy,setBusy]=useState(false);
 const [started,start]=useState(false);
 async function schedule(){
  if(busy||started)return;
  start(true);setBusy(true);
  let count=0;
  try{
   for(let index=0;index<5;index++){
    setMessage('Scheduling invitation '+(index+1)+' of 5…');
    const {data,error}=await getSupabase().functions.invoke('pilot-invitation-worker',{body:{action:'schedule-dec29-five',index}});
    if(error||data?.status!=='accepted')break;
    count++;
   }
  }catch{}finally{
   setMessage(count===5?'5 of 5 accepted for scheduling.':'Confirmed '+count+' of 5. Check invitation records before any retry.');
   setBusy(false);
  }
 }
 async function check(){
  setBusy(true);setMessage('');
  try{
   const {data,error}=await authStep(()=>getSupabase().functions.invoke('pilot-invitation-worker',{body:{action:'status'}}),'Invitation status');
   if(error)throw error;
   if(data?.status==='disabled')setMessage('Invitation delivery is off.');
   else if(data?.status==='approval-required')setMessage('Only individually approved invitations can be submitted.');
   else throw Error();
  }catch{setMessage('Delivery status unavailable. Check your session before continuing.')}
  finally{setBusy(false)}
 }
 return <details><summary>Invitation delivery</summary>
 <p>This check reads the delivery settings without sending email.</p>
 <button type="button" onClick={check} disabled={busy}>{busy?'Checking…':'Check delivery status'}</button>
 {Date.now()<Date.parse('2026-12-29T11:29:00Z')&&<div><p>29 December 2026 · 5 PM IST. Activates five approved pilot accounts and schedules separate invitation emails.</p>
 <button type="button" disabled={busy||started} onClick={schedule}>Schedule 5 invitations for 5 PM IST</button></div>}
 <p role="status">{message}</p></details>;
}
