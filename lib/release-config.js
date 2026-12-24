// Pure configuration preflight: names and findings only, never secret values.
export function checkReleaseConfig(env){
 const issues=[];
 const requireValue=name=>{if(!env[name]?.trim())issues.push(`${name} is required`)};
 requireValue('NEXT_PUBLIC_SUPABASE_URL');requireValue('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
 const publicKey=env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()||'';
 if(publicKey&&!publicKey.startsWith('sb_publishable_'))issues.push('Public Supabase key must be a publishable key, never a server secret or legacy role token');
 try{const url=new URL(env.NEXT_PUBLIC_SUPABASE_URL);if(url.protocol!=='https:'||url.username||url.password||['localhost','127.0.0.1','::1'].includes(url.hostname))issues.push('Production Supabase must use a hosted HTTPS URL')}catch{issues.push('Supabase URL is invalid')}
 if(env.NEXT_PUBLIC_POINTPILOT_PILOT!=='true'||env.POINTPILOT_PILOT!=='true')issues.push('Both pilot access flags must be true for the invitation-only launch');
 if(env.POINTPILOT_ADMIN==='true'){
  requireValue('POINTPILOT_ADMIN_SECRET');requireValue('POINTPILOT_OPERATOR_IDS');
  const ids=(env.POINTPILOT_OPERATOR_IDS||'').split(',').map(x=>x.trim());
  if(ids.some(x=>! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x)))issues.push('Operator allowlist must contain valid account UUIDs');
 }
 for(const key of Object.keys(env))if(key.startsWith('NEXT_PUBLIC_')&&env[key]){
  if(/SECRET|SERVICE_ROLE|PRIVATE_KEY/i.test(key)||String(env[key]).trim().startsWith('sb_secret_'))issues.push(`Server credential must not be public: ${key}`);
 }
 return [...new Set(issues)];
}
