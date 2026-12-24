// Live database membership, not editable user metadata or cached JWT claims.
export async function requirePilotAccess(client,userId){
 const {data,error}=await client.from('pilot_members').select('active').eq('user_id',userId).maybeSingle();
 if(error)throw new Error('Unable to verify pilot access. Please retry.');
 if(data?.active!==true){const error=new Error('PointPilot is invite-only. Ask the pilot organiser to enable access for this account.');error.code='PILOT_ACCESS_REQUIRED';throw error;}
}
