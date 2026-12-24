import {authStep} from './auth-timeout.js';
export async function verifyPrivateSession(client,expectedId,timeout=12000){
 const result=await authStep(()=>client.auth.getUser(),'Session verification',timeout);
 if(result.error||!result.data?.user)throw new Error('Your session could not be verified. Sign in again or retry when your connection is restored.');
 if(expectedId&&result.data.user.id!==expectedId)throw new Error('The signed-in account changed. Reload to open the correct account.');
 return result.data.user.id;
}
