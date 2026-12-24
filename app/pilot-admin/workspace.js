'use client';
import InvitePreview from './invite-preview.js';
import PrivateSession from '../components/PrivateSession.js';
import {useEffect,useState,useRef} from 'react';
import {authStep} from '../../lib/auth-timeout.js';
import styles from './workspace.module.css';
import {getSupabase} from '../../lib/supabase-browser.js';
function InvitationReview({row,busy,onReview}){
 const [resolution,setResolution]=useState('cancelled'),[evidence,setEvidence]=useState(''),[receipt,setReceipt]=useState(''),[confirmed,setConfirmed]=useState(false);
 return <form onSubmit={e=>{e.preventDefault();if(confirmed){setConfirmed(false);onReview({action:'reconcile',invitationId:row.id,expectedUpdated:row.updated_at,resolution,evidence,receipt,confirm:true,confirmNotSent:resolution==='queued'});}}}><fieldset disabled={busy} className={styles.fields}><legend>Resolve invitation review</legend>
 <label>Resolution<select value={resolution} onChange={e=>{setResolution(e.target.value);setConfirmed(false)}}><option value="cancelled">Cancel invitation</option><option value="accepted">Record provider acceptance</option><option value="queued">Requeue after confirmed non-delivery</option></select></label>
 <label>Investigation evidence<textarea required minLength={10} maxLength={2000} value={evidence} onChange={e=>{setEvidence(e.target.value);setConfirmed(false)}}/></label>
 {resolution==='accepted'&&<label>Provider receipt<input required maxLength={500} value={receipt} onChange={e=>{setReceipt(e.target.value);setConfirmed(false)}}/></label>}
 <label className={styles.confirm}><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>{resolution==='queued'?'I verified with the mail service that no message was accepted or sent.':'I verified the evidence and confirm this resolution.'}</label><button className="btn" disabled={!confirmed||busy}>Record resolution</button></fieldset></form>
}
function WorkspaceContent(){
 const generation=useRef(0),account=useRef(null);
 const[data,setData]=useState(null),[error,setError]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const[id,setId]=useState(''),[email,setEmail]=useState(''),[action,setAction]=useState('grant'),[confirm,setConfirm]=useState(false);
 async function call(method='GET',body,expectedActor){
  const session=await authStep(()=>getSupabase().auth.getSession(),'Operator session check');
  if(session.error)throw new Error('Your session could not be refreshed. Sign in again.');
  if(expectedActor&&session.data.session?.user.id!==expectedActor)throw new Error('The signed-in account changed. Refresh before continuing.');
  if(!session.data.session)throw new Error('Sign in to manage pilot access.');
  const response=await fetch('/api/pilot-admin',{method,headers:{Authorization:`Bearer ${session.data.session.access_token}`,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(15000)});
  const value=await response.json();if(!response.ok)throw new Error(value.error);return value;
 }
 async function load(){const ticket=++generation.current;setBusy(true);setError('');setMessage('');setData(null);try{const value=await call();if(ticket===generation.current){account.current=value.actor;setData(value)}}catch(e){if(ticket===generation.current)setError(e.message)}finally{if(ticket===generation.current)setBusy(false)}}
 useEffect(()=>{load();const {data:{subscription}}=getSupabase().auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'||(account.current&&session?.user?.id!==account.current)){generation.current++;setData(null);setMessage('');setConfirm(false);location.replace('/login')}});return()=>{generation.current++;subscription.unsubscribe()}},[]);
 async function submit(e){e.preventDefault();if(busy||!data||!confirm)return;const ticket=++generation.current,actor=data.actor;setBusy(true);setMessage('');setError('');setConfirm(false);try{const result=await call('POST',{userId:id,email,action,confirm:true},actor);if(ticket!==generation.current)return;setMessage(result.message);const value=await call('GET',undefined,actor);if(ticket===generation.current)setData(value)}catch(e){if(ticket===generation.current){setError(e.message);setData(null)}}finally{if(ticket===generation.current)setBusy(false)}}
 async function reconcile(body){if(busy||!data)return;const ticket=++generation.current,actor=data.actor;setBusy(true);setError('');setMessage('');try{const result=await call('POST',body,actor);if(ticket!==generation.current)return;setMessage(result.message);const value=await call('GET',undefined,actor);if(ticket===generation.current)setData(value)}catch(e){if(ticket===generation.current){setError(e.message);setData(null)}}finally{if(ticket===generation.current)setBusy(false)}}
 return <main className={`page ${styles.page}`}><div className="authCard" style={{maxWidth:900,margin:'32px auto'}}><div className="eyebrow">PILOT OPERATIONS</div><h1>Manage pilot access</h1><p>Only approved operators can use this workspace. Emails are not sent here.</p>
 {error&&<p role="alert">{error}</p>}{message&&<p role="status">{message}</p>}
 <button className="btn" disabled={busy} onClick={load}>{busy?'Loading…':'Refresh access list'}</button> <a href="/login">Sign in / change account</a>
 {data&&<><p>Signed-in operator: <code className={styles.identifier}>{data.actor}</code></p><form onSubmit={submit}><fieldset disabled={busy} className={styles.fields}>
 <label>Registered account ID<input required value={id} onChange={e=>{setId(e.target.value);setConfirm(false)}}/></label>
 <label>Matching email<input required type="email" value={email} onChange={e=>{setEmail(e.target.value);setConfirm(false)}}/></label>
 <label>Action<select value={action} onChange={e=>{setAction(e.target.value);setConfirm(false)}}><option value="grant">Grant access</option><option value="revoke">Revoke access</option></select></label>
 <label className={styles.confirm}><input type="checkbox" checked={confirm} onChange={e=>setConfirm(e.target.checked)}/> I confirm this account and action.</label>
 <button className="btn primary" disabled={busy||!confirm}>Apply access change</button></fieldset></form>
 <section aria-labelledby="invitation-heading"><h2 id="invitation-heading">Invitation delivery (latest 100)</h2><p>Accepted means the mail service acknowledged the message; it does not confirm inbox delivery. Processing or review items must be investigated before any resend.</p>
 {data.invitationError?<p role="status">{data.invitationError}</p>:data.invitations?.length?<ul>{data.invitations.map(row=><li key={row.id} style={{overflowWrap:'anywhere'}}><strong>{row.status}</strong> — {row.campaign}<br/>Account: {row.user_id}<br/>Updated: {row.updated_at}{row.reason&&<> · Review reason: {row.reason}</>}{row.status==='review'&&<InvitationReview row={row} busy={busy} onReview={reconcile}/>}</li>)}</ul>:<p>No invitations queued.</p>}
 </section>
 <section aria-labelledby="invitation-history-heading"><h2 id="invitation-history-heading">Invitation review history (latest 100)</h2>
 <p>Recorded operator decisions. Provider acceptance does not confirm inbox delivery.</p>
 {data.invitationHistoryError?<p role="status">{data.invitationHistoryError}</p>:data.invitationHistory?.length?<ul>{data.invitationHistory.map(event=><li key={event.id} style={{overflowWrap:'anywhere'}}><strong>{event.action==='queued'?'Requeued':event.action==='accepted'?'Acceptance recorded':'Cancelled'}</strong> · <time dateTime={event.created_at}>{event.created_at}</time><br/>Invitation: <code>{event.invitation_id}</code><br/>Operator: <code>{event.actor_id||'Deleted operator account'}</code><details><summary>Review evidence</summary><p style={{whiteSpace:'pre-wrap'}}>{event.evidence}</p></details></li>)}</ul>:<p>No invitation reviews recorded.</p>}
 </section>
 <InvitePreview/>
 <h2>Members (latest 100)</h2><ul>{data.members.map(row=><li key={row.user_id} style={{overflowWrap:'anywhere'}}>{row.user_id} — {row.active?'Active':'Revoked'}</li>)}</ul>
 <h2>Access history (latest 100)</h2><ul>{data.history.map(row=><li key={row.id} style={{overflowWrap:'anywhere'}}>{row.created_at}: {row.user_id} — {row.active===null?'Deleted':row.active?'Granted':'Revoked'} · Operator: {row.actor_id||'Terminal / system'}</li>)}</ul></>}
 </div></main>;
}

export default function Workspace(){return <PrivateSession><WorkspaceContent/></PrivateSession>}
