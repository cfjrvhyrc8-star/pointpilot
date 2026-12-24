import {createClient} from '@supabase/supabase-js';
import {requirePilotAccess} from './pilot-access.js';
export async function checkPilotRequest(request){
 if(process.env.POINTPILOT_PILOT!=='true'&&process.env.NEXT_PUBLIC_POINTPILOT_PILOT!=='true')return null;
 const authorization=request.headers.get('authorization')||'';
 if(!/^Bearer \S+$/i.test(authorization))return {status:401,message:'Sign in to use flight search.'};
 try{
  const client=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{
   auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:authorization},fetch:(url,options)=>fetch(url,{...options,signal:AbortSignal.timeout(10000)})}
  });
  const {data,error}=await client.auth.getUser(authorization.slice(7));
  if(error||!data.user)return {status:401,message:'Your session could not be verified. Sign in again.'};
  await requirePilotAccess(client,data.user.id);
  return null;
 }catch{return {status:403,message:'Pilot access could not be confirmed. Please retry or contact the pilot organiser.'};}
}
