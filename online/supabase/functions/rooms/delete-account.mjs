/* SPDX-License-Identifier: AGPL-3.0-only */
import {emptyFiles} from "./vault-files.mjs";
// Deletes the signed-in account after a fresh proof of ownership: the password, or a new Google sign-in.
const FRESH_SECONDS=300;

// Only call this for a token Auth has already accepted; the signature is not checked here.
function claims(token) {
  try {
    const part=token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");
    return JSON.parse(atob(part));
  } catch { return {}; }
}

// Refreshing a session renews `iat` but not the time recorded for the sign-in method.
export function freshGoogleProof(token,now) {
  const methods=claims(token).amr;
  const signedAt=Math.max(...(Array.isArray(methods)?methods:[])
    .filter(item=>item?.method==="oauth"&&Number.isFinite(item.timestamp)).map(item=>item.timestamp));
  const age=now/1000-signedAt;
  return age>=-60&&age<=FRESH_SECONDS;
}

export async function handleDeleteAccount({user,action,admin,passwordClient,now=Date.now()}) {
  const refuse=(error,status=409)=>({status,data:{error}});
  const byGoogle=action.googleProof!==undefined;
  const secret=byGoogle?action.googleProof:action.password;
  if (action.confirmation!=="EXCLUIR"||typeof secret!=="string"||secret.length<1||secret.length>(byGoogle?2600:256)) {
    return refuse(byGoogle?"Escreva EXCLUIR e confirme com Google.":"Confirmação e senha são necessárias.");
  }
  let reauth;
  if (byGoogle) {
    const {data,error}=await admin.auth.getUser(secret);
    const proven=data?.user;
    if (error||proven?.id!==user.id||!proven.identities?.some(identity=>identity?.provider==="google")||
        !freshGoogleProof(secret,now)) {
      return refuse("Não foi possível confirmar com Google. Entre de novo com a mesma conta.");
    }
  } else {
    if (!passwordClient||!user.email) return refuse("Exclusão indisponível para esta conta.",503);
    reauth=passwordClient();
    const {data,error}=await reauth.auth.signInWithPassword({email:user.email,password:secret});
    if (error||data.user?.id!==user.id) return refuse("Não foi possível confirmar sua senha.");
  }
  // The files go first, while it is still known whose they are. If the Storage fails, their lines stay without an owner and the hourly sweep takes them.
  await emptyFiles(admin,user.id).catch(()=>{});
  const {error}=await admin.auth.admin.deleteUser(user.id);
  if (error) {
    await reauth?.auth.signOut({scope:"local"});
    return refuse("Não foi possível excluir a conta. Tente novamente mais tarde.",503);
  }
  return {status:200,data:{deleted:true}};
}
