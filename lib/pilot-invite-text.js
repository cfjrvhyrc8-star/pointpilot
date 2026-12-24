import {validateInviteList} from './pilot-invite-list.js';
// Plain-text intake only: never persist, transmit, grant access or send mail.
export function validateInviteText(text){
 if(typeof text!=='string'||text.length>30000)return {valid:false,errors:['Paste at most 100 email addresses, one per line.'],invitees:[]};
 const rows=text.trim().split(/\r?\n/);
 return validateInviteList(rows);
}
