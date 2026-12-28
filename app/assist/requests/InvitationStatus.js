'use client';
import {useState} from 'react';
import {getSupabase} from '../../../lib/supabase-browser.js';
import {authStep} from '../../../lib/auth-timeout.js';

export default function InvitationStatus(){
 const [message,setMessage]=useState('');
 const [busy,setBusy]=useState(false);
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
 <p role="status">{message}</p></details>;
}
