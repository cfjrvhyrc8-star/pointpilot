// Dry-run only. Does not provision users, grant roles or send messages.
export function validateInviteList(input){
 if(!Array.isArray(input)||input.length===0||input.length>100)return {valid:false,errors:['Provide between 1 and 100 invitees.'],invitees:[]};
 const seen=new Set(),errors=[],invitees=[];
 input.forEach((row,index)=>{
  const email=typeof row==='string'?row:row?.email;
  if(typeof email!=='string'||email.length>254||/[\r\n]/.test(email)||! /^(?!\.)(?!.*\.\.)[a-z0-9._%+-]{1,64}(?<!\.)@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(email.trim())){errors.push(`Row ${index+1}: invalid email.`);return;}
  const normalized=email.trim().toLowerCase();
  if(seen.has(normalized)){errors.push(`Row ${index+1}: duplicate email.`);return;}
  if(typeof row==='object'&&Object.keys(row).some(key=>key!=='email')){errors.push(`Row ${index+1}: only email is supported; operator access is configured separately.`);return;}
  seen.add(normalized);invitees.push({email:normalized});
 });
 return {valid:errors.length===0,errors,invitees:errors.length?[]:invitees};
}
