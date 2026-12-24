import {validateInviteList} from './pilot-invite-list.js';

// Local rehearsal only. Never accepts a production transport or arbitrary message.
export function prepareLocalInvitations(input) {
 const result = validateInviteList(input);
 if (!result.valid || result.invitees.some(({email}) => !email.endsWith('@example.test'))) {
  throw new Error('Local delivery requires a valid list containing only example.test addresses.');
 }
 return result.invitees.map(({email}) => ({
  From: {Email: 'pilot@example.test', Name: 'PointPilot local test'},
  To: [{Email: email}],
  Subject: '[LOCAL TEST] PointPilot pilot invitation rehearsal',
  Text: 'This is a local invitation rehearsal, not a grant of access.\n\nOpen http://127.0.0.1:3100/login in the browser you will use for testing and request a fresh sign-in link. Your account must separately be admitted to the pilot.\n\nNo payment or booking is enabled by this message.',
  Tags: ['pointpilot-invitation-rehearsal'],
 }));
}

export async function deliverLocalInvitations(input, {confirm = false, fetchImpl = fetch} = {}) {
 const messages = prepareLocalInvitations(input); // Validate the entire batch before sending any.
 if (confirm !== true) throw new Error('Local inbox delivery requires explicit confirmation.');
 const ids = [];
 for (let index = 0; index < messages.length; index++) {
  try {
   const response = await fetchImpl('http://127.0.0.1:54324/api/v1/send', {
    method: 'POST', redirect: 'error', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(messages[index]), signal: AbortSignal.timeout(10000),
   });
   if (!response.ok) throw new Error('Delivery failed');
   const body = await response.json();
   if (typeof body.ID !== 'string' || !body.ID) throw new Error('Missing receipt');
   ids.push(body.ID);
  } catch {
   // A timeout may occur after acceptance. Do not retry automatically or claim rollback.
   return {complete: false, ids, uncertainRow: index + 1};
  }
 }
 return {complete: true, ids};
}
