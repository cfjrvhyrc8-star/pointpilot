'use client';
import {useEffect,useState} from 'react';
import {getSupabase} from '../../lib/supabase-browser.js';
import {verifyPrivateSession} from '../../lib/session-check.js';
export default function PrivateSession({children}){
 const [state,setState]=useState({ready:false,error:''});
 useEffect(()=>{
  let active=true,running=false,identity=null;
  const client=getSupabase();
  async function check(){
   if(!active||running)return;running=true;
   try{const id=await verifyPrivateSession(client,identity);if(active){identity=id;setState({ready:true,error:''})}}
   catch(error){if(active){active=false;setState({ready:false,error:error.message})}}
   finally{running=false}
  }
  const visible=()=>{if(document.visibilityState==='visible')check()};
  const {data:{subscription}}=client.auth.onAuthStateChange((event,session)=>{
   if(event==='SIGNED_OUT'||(identity&&session?.user?.id!==identity)){
    active=false;setState({ready:false,error:'Your session ended or the account changed. Sign in again.'});
   }
  });
  check();const timer=setInterval(visible,60000);
  document.addEventListener('visibilitychange',visible);window.addEventListener('focus',visible);
  return()=>{active=false;clearInterval(timer);subscription.unsubscribe();document.removeEventListener('visibilitychange',visible);window.removeEventListener('focus',visible)};
 },[]);
 if(!state.ready)return <main className="page"><div className="loadFailure"><h1>{state.error?'Verify your session':'Checking your session'}</h1><p role={state.error?'alert':'status'}>{state.error||'Checking access to your private workspace…'}</p>{state.error&&<><button className="btn primary" onClick={()=>location.reload()}>Retry session check</button> <a href="/login">Sign in again</a></>}</div></main>;
 return children;
}
