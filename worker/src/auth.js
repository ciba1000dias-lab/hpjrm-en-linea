const id=()=>crypto.randomUUID();
const clean=v=>typeof v==="string"?v.trim():"";
const emailNorm=v=>clean(v).toLowerCase();
const validEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const bearer=request=>{const v=request.headers.get("Authorization")||"";return v.startsWith("Bearer ")?v.slice(7):"";};
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");
async function digest(v){return hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)));}
async function hash(env,v){if(!env.AUTH_PEPPER)throw new Error("AUTH_PEPPER missing");return digest(env.AUTH_PEPPER+":"+v);}
function randomString(n,alphabet){const b=crypto.getRandomValues(new Uint8Array(n));return Array.from(b,x=>alphabet[x%alphabet.length]).join("");}
function safeEqual(a,b){if(!a||!b||a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0;}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function base64Utf8(value){
 const bytes=new TextEncoder().encode(value);let binary="";
 for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
 return btoa(binary);
}
function base64Url(value){return base64Utf8(value).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
async function mail(env,to,subject,text,html){
 const from=env.EMAIL_FROM||"hpjrmenlinea@gmail.com";
 if(from.toLowerCase()!=="hpjrmenlinea@gmail.com"||!env.GMAIL_CLIENT_ID||!env.GMAIL_CLIENT_SECRET||!env.GMAIL_REFRESH_TOKEN)throw new Error("Gmail API credentials or approved sender are not configured");
 const tokenResponse=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:env.GMAIL_CLIENT_ID,client_secret:env.GMAIL_CLIENT_SECRET,refresh_token:env.GMAIL_REFRESH_TOKEN,grant_type:"refresh_token"})});
 if(!tokenResponse.ok)throw new Error("Gmail OAuth token refresh failed");
 const tokenData=await tokenResponse.json();
 if(!tokenData.access_token)throw new Error("Gmail OAuth returned no access token");
 const boundary="hpjrm_"+crypto.randomUUID().replace(/-/g,"");
 const encodedSubject="=?UTF-8?B?"+base64Utf8(subject)+"?=";
 const mime=["From: Memoria Clínica HPJRM <"+from+">","To: "+to,"Subject: "+encodedSubject,"MIME-Version: 1.0",'Content-Type: multipart/alternative; boundary="'+boundary+'"',"","--"+boundary,"Content-Type: text/plain; charset=UTF-8","Content-Transfer-Encoding: base64","",base64Utf8(text),"--"+boundary,"Content-Type: text/html; charset=UTF-8","Content-Transfer-Encoding: base64","",base64Utf8(html),"--"+boundary+"--",""].join("\r\n");
 const sent=await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send",{method:"POST",headers:{Authorization:"Bearer "+tokenData.access_token,"Content-Type":"application/json"},body:JSON.stringify({raw:base64Url(mime)})});
 if(!sent.ok)throw new Error("Gmail API message send failed: "+sent.status);
 return await sent.json();
}
function response(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Access-Control-Allow-Origin":"*","Vary":"Origin"}});}
async function startChallenge(env,email,purpose){
 if(!env.AUTH_PEPPER||!env.GMAIL_CLIENT_ID||!env.GMAIL_CLIENT_SECRET||!env.GMAIL_REFRESH_TOKEN)return {error:"email_auth_not_configured",status:503};
 const p=await env.DB.prepare("SELECT id,display_name,active,auth_code_hash FROM professionals WHERE lower(email)=?").bind(email).first();
 if(!p||p.active!==1||(purpose==="register"&&p.auth_code_hash)||(purpose==="recovery"&&!p.auth_code_hash))return {ok:true};
 const recent=await env.DB.prepare("SELECT id FROM auth_challenges WHERE professional_id=? AND purpose=? AND consumed_at IS NULL AND created_at>strftime('%Y-%m-%dT%H:%M:%fZ','now','-60 seconds') LIMIT 1").bind(p.id,purpose).first();
 if(recent)return {error:"wait_before_retry",status:429};
 const otp=randomString(6,"0123456789"),challenge=id(),expires=new Date(Date.now()+600000).toISOString();
 await env.DB.prepare("INSERT INTO auth_challenges(id,professional_id,email,purpose,code_hash,expires_at) VALUES(?,?,?,?,?,?)").bind(challenge,p.id,email,purpose,await hash(env,otp),expires).run();
 try{
  const subject=purpose==="register"?"Verificación inicial · Memoria Clínica HPJRM":"Recuperación de código · Memoria Clínica HPJRM";
  await mail(env,email,subject,"Código de verificación: "+otp+"\nVence en 10 minutos. Si no solicitaste esta operación, ignora este mensaje.","<p>Tu código de verificación es:</p><p style='font-size:24px;font-weight:bold;letter-spacing:4px'>"+otp+"</p><p>Vence en 10 minutos. Si no solicitaste esta operación, ignora este mensaje.</p>");
 }catch(e){await env.DB.prepare("UPDATE auth_challenges SET consumed_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(challenge).run();return {error:"email_delivery_failed",status:503};}
 return {ok:true};
}
async function finishChallenge(env,email,purpose,otp){
 if(!env.AUTH_PEPPER||!env.GMAIL_CLIENT_ID||!env.GMAIL_CLIENT_SECRET||!env.GMAIL_REFRESH_TOKEN)return {error:"email_auth_not_configured",status:503};
 const p=await env.DB.prepare("SELECT id,display_name,active FROM professionals WHERE lower(email)=?").bind(email).first();
 const c=p&&await env.DB.prepare("SELECT id,code_hash,expires_at,attempts FROM auth_challenges WHERE professional_id=? AND purpose=? AND consumed_at IS NULL ORDER BY created_at DESC LIMIT 1").bind(p.id,purpose).first();
 if(!p||p.active!==1||!c||c.expires_at<=new Date().toISOString()||c.attempts>=5)return {error:"invalid_or_expired_code",status:400};
 if(!safeEqual(await hash(env,otp),c.code_hash)){await env.DB.prepare("UPDATE auth_challenges SET attempts=attempts+1 WHERE id=? AND consumed_at IS NULL AND attempts<5").bind(c.id).run();return {error:"invalid_or_expired_code",status:400};}
 // Reclamar el desafío de forma atómica para impedir que dos confirmaciones concurrentes emitan llaves distintas.
 const claim=await env.DB.prepare("UPDATE auth_challenges SET consumed_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND consumed_at IS NULL AND attempts<5 AND expires_at>?").bind(c.id,new Date().toISOString()).run();
 if(!claim.meta?.changes)return {error:"invalid_or_expired_code",status:400};
 const personal=randomString(16,"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"),display=personal.match(/.{1,4}/g).join("-"),personalHash=await hash(env,personal);
 await env.DB.prepare("UPDATE professionals SET pending_code_hash=? WHERE id=?").bind(personalHash,p.id).run();
 try{
  const subject=purpose==="register"?"Tu llave personal · Memoria Clínica HPJRM":"Nuevo código personal · Memoria Clínica HPJRM";
  const text="Hola "+p.display_name+".\nTu código personal es: "+display+"\nEs permanente hasta que solicites su renovación o Admin lo revoque. No lo compartas.";
  await mail(env,email,subject,text,"<p>Hola "+escapeHtml(p.display_name)+".</p><p>Tu código personal es:</p><p style='font-size:22px;font-weight:bold;letter-spacing:3px'>"+display+"</p><p>Es permanente hasta que solicites su renovación o Admin lo revoque. No lo compartas.</p>");
 }catch(e){await env.DB.prepare("UPDATE professionals SET pending_code_hash=NULL WHERE id=?").bind(p.id).run();return {error:"email_delivery_failed",status:503};}
 await env.DB.batch([
  env.DB.prepare("UPDATE professionals SET auth_code_hash=pending_code_hash,pending_code_hash=NULL,email_verified_at=COALESCE(email_verified_at,strftime('%Y-%m-%dT%H:%M:%fZ','now')),code_issued_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),failed_login_attempts=0,locked_until=NULL,auth_version=auth_version+1 WHERE id=?").bind(p.id),
  env.DB.prepare("UPDATE auth_sessions SET revoked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE professional_id=? AND revoked_at IS NULL").bind(p.id)
 ]);
 return {ok:true,message:purpose==="register"?"Código personal enviado al correo registrado.":"Nuevo código enviado; el anterior quedó invalidado."};
}
async function login(request,env,code){
 if(env.CLINICAL_ACCESS_ENABLED!=="true")return {error:"clinical_access_disabled",status:423};
 if(!env.AUTH_PEPPER||!env.GMAIL_CLIENT_ID||!env.GMAIL_CLIENT_SECRET||!env.GMAIL_REFRESH_TOKEN)return {error:"auth_not_configured",status:503};
 const ip=request.headers.get("CF-Connecting-IP")||"unknown",ipHash=await hash(env,"ip:"+ip),now=new Date().toISOString();
 const limit=await env.DB.prepare("SELECT window_started_at,attempts,blocked_until FROM auth_rate_limits WHERE key_hash=?").bind(ipHash).first();
 if(limit?.blocked_until&&limit.blocked_until>now)return {error:"too_many_attempts",status:429};
 if(!limit||limit.window_started_at<new Date(Date.now()-900000).toISOString())await env.DB.prepare("INSERT INTO auth_rate_limits(key_hash,window_started_at,attempts,blocked_until) VALUES(?,?,0,NULL) ON CONFLICT(key_hash) DO UPDATE SET window_started_at=excluded.window_started_at,attempts=0,blocked_until=NULL").bind(ipHash,now).run();
 const normalized=clean(code).toUpperCase().replace(/[\s-]/g,"");
 if(!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{16}$/.test(normalized))return {error:"invalid_personal_code",status:401};
 const p=await env.DB.prepare("SELECT id,display_name,professional_role,active,locked_until FROM professionals WHERE auth_code_hash=? AND email_verified_at IS NOT NULL").bind(await hash(env,normalized)).first();
 if(!p||p.active!==1||(p.locked_until&&p.locked_until>now)){
  const attempts=(limit&&limit.window_started_at>=new Date(Date.now()-900000).toISOString()?Number(limit.attempts):0)+1,blocked=attempts>=10?new Date(Date.now()+900000).toISOString():null;
  await env.DB.prepare("INSERT INTO auth_rate_limits(key_hash,window_started_at,attempts,blocked_until) VALUES(?,?,?,?) ON CONFLICT(key_hash) DO UPDATE SET attempts=excluded.attempts,blocked_until=excluded.blocked_until").bind(ipHash,now,attempts,blocked).run();
  return {error:"invalid_personal_code",status:401};
 }
 const token=randomString(64,"0123456789abcdef"),sid=id(),expires=new Date(Date.now()+43200000).toISOString();
 await env.DB.prepare("INSERT INTO auth_sessions(id,professional_id,token_hash,expires_at) VALUES(?,?,?,?)").bind(sid,p.id,await hash(env,token),expires).run();
 const stamp=new Date().toISOString(),text="Se registró un acceso a Memoria Clínica HPJRM.\nPediatra: "+p.display_name+"\nFecha y hora (UTC): "+stamp,html="<p>Se registró un acceso a <strong>Memoria Clínica HPJRM</strong>.</p><p><strong>Pediatra:</strong> "+escapeHtml(p.display_name)+"<br><strong>Fecha y hora (UTC):</strong> "+stamp+"</p>";
 try{await mail(env,env.ADMIN_ALERT_EMAIL||"hpjrmenlinea@gmail.com","Acceso de pediatra · Memoria Clínica HPJRM",text,html);}
 catch(e){
  await env.DB.batch([
   env.DB.prepare("UPDATE auth_sessions SET revoked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(sid),
   env.DB.prepare("INSERT INTO access_logs(id,professional_id,selected_name,action,outcome,access_method,user_agent) VALUES(?,?,?,?,?,?,?)").bind(id(),p.id,p.display_name,"login","notification_failed","personal_code_email_verified",(request.headers.get("User-Agent")||"").slice(0,250))
  ]);
  return {error:"admin_notification_failed_access_blocked",status:503};
 }
 await env.DB.batch([
  env.DB.prepare("INSERT INTO access_logs(id,professional_id,selected_name,action,outcome,access_method,user_agent) VALUES(?,?,?,?,?,?,?)").bind(id(),p.id,p.display_name,"login","success","personal_code_email_verified",(request.headers.get("User-Agent")||"").slice(0,250)),
  env.DB.prepare("DELETE FROM auth_rate_limits WHERE key_hash=?").bind(ipHash)
 ]);
 return {ok:true,token,expires_at:expires,professional:{id:p.id,display_name:p.display_name,professional_role:p.professional_role}};
}
export async function resolveClinicalActor(request,env){
 if(env.CLINICAL_ACCESS_ENABLED!=="true"||!env.AUTH_PEPPER)return null;
 const token=bearer(request);if(!token)return null;
 const tokenHash=await hash(env,token);
 return env.DB.prepare("SELECT p.id,p.display_name,p.professional_role FROM auth_sessions s JOIN professionals p ON p.id=s.professional_id WHERE s.token_hash=? AND s.revoked_at IS NULL AND s.expires_at>? AND p.active=1 AND p.email_verified_at IS NOT NULL").bind(tokenHash,new Date().toISOString()).first();
}
export async function handleAuthRoute(request,env){
 const u=new URL(request.url),path=u.pathname,method=request.method;
 if(path==="/api/auth/register/request"&&method==="POST"||path==="/api/auth/recovery/request"&&method==="POST"){
  const b=await request.json().catch(()=>null),email=emailNorm(b?.email||"");if(!validEmail(email))return response({error:"valid_email_required"},400);
  const purpose=path.includes("register")?"register":"recovery",r=await startChallenge(env,email,purpose);
  return response(r.error?{error:r.error}:{ok:true,message:"Si el correo corresponde a un profesional autorizado, recibirá instrucciones."},r.status||200);
 }
 if(path==="/api/auth/register/confirm"&&method==="POST"||path==="/api/auth/recovery/confirm"&&method==="POST"){
  const b=await request.json().catch(()=>null),email=emailNorm(b?.email||""),otp=clean(b?.verification_code||"");
  if(!validEmail(email)||!/^\d{6}$/.test(otp))return response({error:"email_and_six_digit_verification_code_required"},400);
  const purpose=path.includes("register")?"register":"recovery",r=await finishChallenge(env,email,purpose,otp);
  return response(r,r.status|| (r.error?400:200));
 }
 if(path==="/api/auth/login"&&method==="POST"){
  const b=await request.json().catch(()=>null),r=await login(request,env,clean(b?.personal_code||""));
  return response(r,r.status|| (r.error?401:200));
 }
 if(path==="/api/auth/logout"&&method==="POST"){
  const t=bearer(request);if(t&&env.AUTH_PEPPER)await env.DB.prepare("UPDATE auth_sessions SET revoked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE token_hash=? AND revoked_at IS NULL").bind(await hash(env,t)).run();
  return response({ok:true});
 }
 if(path==="/api/auth/me"&&method==="GET"){
  const p=await resolveClinicalActor(request,env);return p?response({professional:p}):response({error:"session_invalid_or_clinical_access_disabled"},401);
 }
 return null;
}
