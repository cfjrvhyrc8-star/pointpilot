'use client';
import {useState} from 'react';
import {validateInviteText} from '../../lib/pilot-invite-text.js';
import styles from './workspace.module.css';
export default function InvitePreview(){
 const [text,setText]=useState(''),[result,setResult]=useState(null);
 function clear(){setText('');setResult(null)}
 return <section aria-labelledby="invite-preview-heading"><h2 id="invite-preview-heading">Check your invitation list</h2><p>Paste up to 100 email addresses, one per line. This check stays in this browser tab. It does not save the list, grant access or send invitations.</p>
 <form onSubmit={event=>{event.preventDefault();setResult(validateInviteText(text))}} className={styles.fields}>
 <label htmlFor="invite-list">Invitee email addresses</label><textarea id="invite-list" value={text} maxLength={30000} rows={6} spellCheck={false} autoComplete="off" onChange={event=>{setText(event.target.value);setResult(null)}}/>
 <div><button className="btn" type="submit">Check list</button> <button className="btn" type="button" onClick={clear}>Clear list</button></div></form>
 {result&&(result.valid?<div role="status"><p>{result.invitees.length} unique {result.invitees.length===1?'address is':'addresses are'} ready for review. Nothing has been sent.</p><details><summary>Review normalized addresses</summary><ol>{result.invitees.map(row=><li key={row.email} style={{overflowWrap:'anywhere'}}>{row.email}</li>)}</ol></details></div>:<div role="alert"><p>Correct the list before proceeding. No partial list has been accepted.</p><ul>{result.errors.map((error,index)=><li key={index}>{error}</li>)}</ul></div>)}
 </section>;
}
