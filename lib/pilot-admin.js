import {createClient} from '@supabase/supabase-js';
export async function pilotOperator(request){
 if(process.env.POINTPILOT_ADMIN!=='true')return {error:'Not found',status:404};
 const token=request.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
 if(!token)return {error:'Sign in to manage pilot access.',status:401};
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 const options={auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(url,init)=>fetch(url,{...init,signal:AbortSignal.timeout(10000)})}};
 const auth=createClient(url,key,options);
 const {data,error}=await auth.auth.getUser(token);
 if(error||!data.user)return {error:'Sign in again.',status:401};
 const allowed=(process.env.POINTPILOT_OPERATOR_IDS||'').split(',').map(x=>x.trim()).filter(Boolean);
 if(!allowed.includes(data.user.id))return {error:'Operator access is required.',status:403};
 const admin=createClient(url,process.env.POINTPILOT_ADMIN_SECRET,options);
 const membership=await admin.from('pilot_members').select('active').eq('user_id',data.user.id).maybeSingle();
 if(membership.error||!membership.data?.active)return {error:'Active pilot access is required.',status:403};
 return {admin,actor:data.user.id};
}
