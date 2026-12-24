// Only known callback fields are accepted. Provider descriptions are untrusted
// and may contain account details, so show our own recovery copy instead.
export function readAuthCallback(search,hash=''){
 const query=new URLSearchParams(search),fragment=new URLSearchParams(hash.replace(/^#/,''));
 if(query.has('error')||query.has('error_description')||fragment.has('error')||fragment.has('error_description')){
  return {error:'This sign-in link has expired or could not be verified. Request a fresh link and open it in the same browser.'};
 }
 const code=query.get('code');
 if(!code||query.getAll('code').length!==1||code.length>2048)return {error:'This sign-in link is incomplete or has expired. Please request a new one.'};
 const flowId=query.get('sb_flow_id');
 return {code,flowId:flowId&&flowId.length<=256?flowId:undefined};
}
