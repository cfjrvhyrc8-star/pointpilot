import {readFileSync} from 'node:fs';
import {createClient} from '@supabase/supabase-js';
import {reviewCohort} from '../lib/pilot-cohort.js';
try{
 const key=process.env.POINTPILOT_ADMIN_SECRET;
 if(process.argv.length!==3||!key?.startsWith('sb_secret_'))throw Error();
 const input=JSON.parse(readFileSync(process.argv[2],'utf8'));
 const client=createClient('https://oiwhjqmxppsnrlalincq.supabase.co',key,{auth:{autoRefreshToken:false,persistSession:false}});
 console.table(await reviewCohort(client,input));
 console.log('Read only. No access changes or emails.');
}catch{console.error('Review incomplete. Verify private credentials and run check-invite-list.mjs on the JSON file.');process.exitCode=1}
