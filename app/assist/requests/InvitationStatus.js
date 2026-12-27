'use client';
import {useState} from 'react';
import {getSupabase} from '../../../lib/supabase-browser.js';
import {authStep} from '../../../lib/auth-timeout.js';

export default function InvitationStatus(){
 const [message,setMessage]=useState('');
 const [busy,setBusy]=useState(false);
 const [address,change]=useState('');
 async function schedule(){
  if(busy||!address)return;
  setBusy(true);setMessage('Checking approved address…');
  try{
   const {data,error}=await getSupabase().functions.invoke('pilot-invitation-worker',{body:{action:'schedule-dec28',email:address.trim().toLowerCase()}});
   setMessage(error?'Check queue before retrying':data.status);
   if(data?.status==='accepted')change('');
  }catch{setMessage('Check queue before retrying')}
  finally{setBusy(false)}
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
 <p>First five approved accounts only · 28 Dec 2026 · 10:00 AM IST</p>
 <label>Approved email<input type="email" autoComplete="off" value={address} disabled={busy} onChange={e=>{change(e.target.value);setMessage('')}}/></label>
 <button type="button" onClick={schedule} disabled={busy||!address}>Schedule one approved invitation</button>
 <p role="status">{message}</p></details>;
}
