import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {approvedInvitation} from '../lib/invitation-approval.js';
const entry={userId:randomUUID(),queueId:randomUUID(),email:'qa@example.test'};
const batch={entries:[entry],campaign:'pilot-dec',expiresAt:2000};
const check=b=>approvedInvitation(JSON.stringify(b),entry.queueId,1000);
assert.deepEqual(check(batch),{...entry,campaign:batch.campaign});
for(const bad of [null,{}, {...batch,expiresAt:1000},{...batch,expiresAt:999999999},
 {...batch,entries:[]},{...batch,entries:[entry,entry]},{...batch,entries:[{...entry,email:'qa@example.test,other@example.test'}]},
 {...batch,entries:[{...entry,queueId:randomUUID()}]}])assert.equal(check(bad),null);
console.log('PASS exact recipient approvals, expiry, duplicates, invalid or missing configuration.');
