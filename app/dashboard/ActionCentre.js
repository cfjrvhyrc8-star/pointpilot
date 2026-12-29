"use client";

import {useEffect,useMemo,useState} from "react";
import {getSupabase} from "../../lib/supabase-browser.js";
import {buildAwardFunding} from "../../lib/reward-planner.js";
import Today from "./Today.js";
export default function ActionCentre({wallet,userId,...props}){
  const [mileBalances,setMileBalances]=useState([]);
  const [goal,setGoal]=useState(null);
  const [rewardRules,setRewardRules]=useState([]);
  const [revision,setRevision]=useState(0);
  useEffect(()=>{const refresh=()=>setRevision(value=>value+1);window.addEventListener("pointpilot:trip-saved",refresh);window.addEventListener("pointpilot:miles-changed",refresh);return()=>{window.removeEventListener("pointpilot:trip-saved",refresh);window.removeEventListener("pointpilot:miles-changed",refresh)}},[]);

  useEffect(()=>{
    if(!userId)return;
    let active=true;
    const sb=getSupabase();
    Promise.all([sb.from("airline_mile_balances").select("program_code,miles,expiry_date").eq("user_id",userId),sb.from("user_trip_goals").select("*").eq("user_id",userId).maybeSingle(),sb.from("reward_rules").select("*").eq("active",true)]).then(([balancesResult,goalResult,rulesResult])=>{
      if(!active)return;
      if(!balancesResult.error)setMileBalances(balancesResult.data||[]);
      if(!goalResult.error)setGoal(goalResult.data||null);
      if(!rulesResult.error)setRewardRules(rulesResult.data||[]);
    }).catch(()=>{if(active){setGoal(null);setMileBalances([])}});
    return()=>{active=false};
  },[userId,revision]);

  const insight=useMemo(()=>{
    const tripFunding=goal&&Number(goal.miles_required)>0?buildAwardFunding({wallet,rules:rewardRules,balances:mileBalances,programCode:goal.program_code,milesRequired:goal.miles_required,cashFare:goal.cash_fare,taxes:goal.taxes}):null;
    return{totalMiles:mileBalances.reduce((sum,row)=>sum+Number(row.miles||0),0),tripFunding};
  },[wallet,mileBalances,goal,rewardRules]);

  return <Today {...props} wallet={wallet} goal={goal} insight={insight} mileBalances={mileBalances}/>;
}
