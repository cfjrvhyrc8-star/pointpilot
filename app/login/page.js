"use client";

import {useEffect,useState} from "react";
import {Journey,Mark} from "../Journey.js";
import Link from "next/link";
import {clearPointPilotSession,getSupabase} from "../../lib/supabase-browser.js";
import {authStep} from "../../lib/auth-timeout.js";

function friendlyError(error){
  const message=String(error?.message||"");
  if(message.toLowerCase().includes("error sending magic link email")){
    return "Supabase could not send the sign-in email. Please try later; email delivery needs checking.";
  }
  return message||"We couldn't start the sign-in email. Please try again.";
}

export default function Login(){
  const[name,setName]=useState("");
  const[email,setEmail]=useState("");
  const[msg,setMsg]=useState("");
  const[loading,setLoading]=useState(false);
  const[activeEmail,setActiveEmail]=useState("");

  useEffect(()=>{
    let active=true;
    authStep(()=>getSupabase().auth.getUser(),"Session check").then(({data})=>{if(active)setActiveEmail(data.user?.email||"")}).catch(()=>{});
    return()=>{active=false};
  },[]);

  async function clearLocalSession(){
    await authStep(()=>clearPointPilotSession(),"Previous session cleanup");
    setActiveEmail("");
    return getSupabase();
  }

  async function socialLogin(provider){
    if(loading)return;
    setMsg("");
    setLoading(true);
    try{
    const supabase=await clearLocalSession();
    window.localStorage.removeItem("pointpilot_expected_email");
    window.localStorage.removeItem("pointpilot_expected_name");
    const {data,error}=await authStep(()=>supabase.auth.signInWithOAuth({
      provider,
      options:{skipBrowserRedirect:true,redirectTo:window.location.origin+"/auth/callback",queryParams:provider==="facebook"?{auth_type:"reauthorize"}:undefined}
    }),"Facebook sign-in");
    if(error)throw error;
    if(!data?.url)throw new Error("Facebook did not return a sign-in address. Please try again.");
    window.location.assign(data.url);
    }catch(error){setMsg(friendlyError(error))}finally{setLoading(false)}
  }

  const [recipient,setRecipient]=useState("");
  const [code,setCode]=useState("");

  async function verify(e){
    e.preventDefault();
    if(loading || !recipient || !/^[0-9]{6,10}$/.test(code))return;
    setLoading(true);
    setMsg("");
    try{
      const client=getSupabase();
      const {data,error}=await authStep(()=>client.auth.verifyOtp({
        type:"email",email:recipient,token:code
      }),"Code verification");
      if(error || !data?.session){
        setMsg("Check the code in your newest email. If it expired, request another code.");
        return;
      }
      const user=data.user;
      if(!user?.id || user.email?.toLowerCase()!==recipient){
        await clearPointPilotSession();
        setMsg("Account verification failed. Please start again.");
        return;
      }
      window.localStorage.removeItem("pointpilot_expected_email");
      window.localStorage.removeItem("pointpilot_expected_name");
      window.localStorage.setItem("pointpilot_authenticated_user_id",user.id);
      window.location.replace("/dashboard");
    }catch{
      setMsg("Couldn’t finish verification. Check your connection and try again.");
    }finally{
      setCode("");
      setLoading(false);
    }
  }

  async function submit(e){
    e.preventDefault();
    if(loading)return;
    setMsg("");
    setLoading(true);

    try{
    const cleanName=name.trim();
    const cleanEmail=email.trim().toLowerCase();
    const supabase=await clearLocalSession();
    window.localStorage.setItem("pointpilot_expected_email",cleanEmail);
    window.localStorage.setItem("pointpilot_expected_name",cleanName);
    const{error}=await authStep(()=>supabase.auth.signInWithOtp({
      email:cleanEmail,
      options:{
        shouldCreateUser:process.env.NEXT_PUBLIC_POINTPILOT_PILOT!=='true',
        emailRedirectTo:window.location.origin+"/auth/callback",
        data:{full_name:cleanName}
      }
    }),"Sign-in email request");

    if(error){
      throw error;
    }

    setRecipient(cleanEmail);
    setCode("");
    setMsg("Secure sign-in requested. Check your inbox and spam folder.");
    }catch(error){setMsg(friendlyError(error))}finally{setLoading(false)}
  }

  return <main className="auth">
    <div className="loginPoster"><Journey/><Link href="/"><Mark/></Link></div>
    <div className="authCard">
      <div className="eyebrow">SECURE LOGIN</div>
      <h1>Welcome to PointPilot</h1>
      <p>{process.env.NEXT_PUBLIC_POINTPILOT_PILOT==='true'?'PointPilot is invite-only. Use your existing account or the email address on your invitation.':'Use your email code or Facebook to sign in.'}</p>
      {activeEmail&&<div className="accountSwitchNotice"><span>Currently signed in as <strong>{activeEmail}</strong></span><button type="button" disabled={loading} onClick={async()=>{setLoading(true);try{await clearLocalSession()}catch(error){setMsg(friendlyError(error))}finally{setLoading(false)}}}>Use another account</button></div>}
      {recipient ? <form onSubmit={verify} aria-busy={loading}>
        <p>Enter the code from the latest email to <strong style={{overflowWrap:"anywhere"}}>{recipient}</strong>.</p>
        <label className="authLabel">One-time code
          <input required autoFocus type="text" inputMode="numeric" autoComplete="one-time-code"
            pattern="[0-9]{6,10}" maxLength={10} value={code}
            onChange={e=>setCode(e.target.value.replace(/[^0-9]/g,""))}/>
        </label>
        <button className="btn primary" type="submit" disabled={loading || code.length<6}>
          {loading?"Checking…":"Verify and open wallet"}
        </button>
        <button className="btn" type="button" disabled={loading} onClick={()=>{
          setRecipient("");setCode("");setMsg("");
        }}>Change email or request another code</button>
      </form> : <form onSubmit={submit} aria-busy={loading}>
        <label className="authLabel">Name
          <input required type="text" autoComplete="name" placeholder="Your name" value={name} onChange={e=>setName(e.target.value)}/>
        </label>
        <label className="authLabel">Email
          <input required type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/>
        </label>
        <button className="btn primary" type="submit" disabled={loading}>
          {loading?"Sending…":"Email me a sign-in code"}
        </button>
      </form>}
      <div className="authDivider"><span>or continue with</span></div>
      <div className="socialAuth">
        <button className="socialBtn" type="button" disabled={loading} onClick={()=>socialLogin("facebook")}><span aria-hidden="true">f</span> Continue with Facebook</button>
        <button className="socialBtn" type="button" disabled title="Apple sign-in is planned for a later release"><span aria-hidden="true">●</span> Apple — coming later</button>
      </div>
      {msg&&<div role={msg.startsWith("Secure")?"status":"alert"} aria-atomic="true" className={msg.startsWith("Secure")?"notice":"errorBox"}>{msg}</div>}
      <small className="authHint">Authentication is handled by Supabase. PointPilot never receives your Facebook password. Facebook uses the account currently active on facebook.com; for a different person, use their email code or switch Facebook accounts first. Apple sign-in remains intentionally deferred.</small>
    </div>
  </main>;
}
