import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {resendInvitations} from '../lib/resend-invitations.js';
import {processInvitation} from '../lib/invitation-worker.js';
const claim={recipient:'pilot@example.test',claimToken:randomUUID(),idempotencyKey:randomUUID()};
let attempts=0;
const provider=resendInvitations({apiKey:'re_test',fetchImpl:async(url,options)=>{
 attempts++;
 assert.equal(url,'https://api.resend.com/emails');
 assert.equal(options.redirect,'error');
 assert.equal(options.headers['Idempotency-Key'],'pilot/'+claim.idempotencyKey);
 const body=JSON.parse(options.body);
 assert.deepEqual(body.to,[claim.recipient]);
 assert.match(body.text,/one-time code/);
 assert.equal(body.reply_to,'arvinduppal@me.com');
 return Response.json({id:'receipt'});
}});
assert.throws(()=>resendInvitations());
await assert.rejects(provider.send({...claim,recipient:'x@example.test,y@example.test'}));
let update;
const store={claim:async()=>claim,isAdmitted:async()=>true,finish:async(_,token,u)=>{update=u;return token===claim.claimToken}};
await processInvitation('test',{store,provider});
assert.equal(attempts,0);
await processInvitation('test',{store,provider,enabled:true});
assert.equal(update.receipt,'receipt');
assert.equal(attempts,1);
for(const fetchImpl of [async()=>Response.json({}),async()=>new Response(null,{status:429}),async()=>{throw Error('offline')}]){
 await processInvitation('test',{store,provider:resendInvitations({apiKey:'re_test',fetchImpl}),enabled:true});
 assert.equal(update.status,'review');
}
console.log('PASS Resend integration with simulated transport. No external mail.');
