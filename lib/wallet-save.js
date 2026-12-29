import {saveWithRecovery} from "./save-recovery.js";

export function looksLikeCardNumber(name){
 return /(?:\p{Nd}[\s-]*){12}/u.test(String(name||""));
}

export function invalidPointsLabel(value){
 return !!value.trim()&&!/\p{L}/u.test(value);
}

export async function saveWalletCard({client,userId,form,setSaving,setError,onSuccess},timeoutMs){
 if(looksLikeCardNumber(form.card_name)){
  setError("Use the card product name only. Do not enter your card number.");
  return;
 }
 const points=form.points===""?0:Number(form.points);
 if(!form.card_name.trim()||(form.points!==""&&!String(form.points??"").trim())||!Number.isSafeInteger(points)||points<0){
  setError("Enter a card name and a whole number of points, including zero.");
  return;
 }
 if(invalidPointsLabel(form.currency)){
  setError("Enter the number in Points or miles balance. Use a name for the points, or leave it blank.");
  return;
 }
 let attempted=false;
 await saveWithRecovery({
  setSaving,setError,setSaved:()=>{},onSuccess,
  formatError:()=>attempted
   ?"We couldn't confirm this save. Reload your wallet before trying again to avoid adding the card twice."
   :"We couldn't verify your account. Check your connection and sign in again before saving.",
  request:async signal=>{
   const {data,error}=await client().auth.getUser();
   if(signal.aborted||error||!userId||data?.user?.id!==userId)throw Error("Account unavailable");
   attempted=true;
   const result=await client().from("wallet_cards").insert({
    user_id:userId,card_name:form.card_name.trim(),points,
    currency:form.currency.trim()||"Reward points",role:form.role.trim()||"Travel / rewards"
   }).select().abortSignal(signal).single();
   if(!result?.data?.id||result.data.user_id!==userId)throw Error("Unconfirmed row");
   return result;
  }
 },timeoutMs);
}
