const corsHeaders = {
  "Access-Control-Allow-Origin": "https://memoria-clinica-hpjrm.vercel.app",
  "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin"
};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...corsHeaders}});}
function bearer(request){const v=request.headers.get("Authorization")||"";return v.startsWith("Bearer ")?v.slice(7):"";}
function safeEqual(a,b){if(!a||!b||a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0;}
const id=()=>crypto.randomUUID();
async function audit(env,action,entityType,entityId,before,after,reason=null){
 await env.DB.prepare("INSERT INTO audit_log(id,actor_label,action,entity_type,entity_id,before_json,after_json,reason) VALUES(?,?,?,?,?,?,?,?)")
 .bind(id(),"admin_token",action,entityType,entityId,before?JSON.stringify(before):null,after?JSON.stringify(after):null,reason).run();
}
export default {
 async fetch(request,env){
  const url=new URL(request.url),path=url.pathname;
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:corsHeaders});
  if(path==="/health"&&request.method==="GET"){
   try{const row=await env.DB.prepare("SELECT config_value FROM app_config WHERE config_key='schema_version'").first();return json({service:"memoria-clinica-hpjrm-api",status:"ok",database:row?"connected":"not_initialized",clinical_access:false});}
   catch{return json({service:"memoria-clinica-hpjrm-api",status:"degraded",database:"unavailable",clinical_access:false},503);}
  }
  if(path.startsWith("/api/admin/")){
   if(!env.ADMIN_TOKEN||!safeEqual(bearer(request),env.ADMIN_TOKEN))return json({error:"admin_auth_required"},401);
   if(path==="/api/admin/professionals"&&request.method==="GET"){
    const {results}=await env.DB.prepare("SELECT id,display_name,professional_role,active,created_at,updated_at FROM professionals ORDER BY display_name").all();
    return json({professionals:results||[]});
   }
   if(path==="/api/admin/professionals"&&request.method==="POST"){
    const body=await request.json().catch(()=>null);
    if(!body||typeof body.display_name!=="string"||!body.display_name.trim())return json({error:"invalid_display_name"},400);
    const role=body.professional_role==="admin"?"admin":"clinico",professionalId=id();
    const after={id:professionalId,display_name:body.display_name.trim(),professional_role:role,active:1};
    await env.DB.batch([
     env.DB.prepare("INSERT INTO professionals(id,display_name,professional_role,active) VALUES(?,?,?,1)").bind(professionalId,after.display_name,role),
     env.DB.prepare("INSERT INTO audit_log(id,actor_label,action,entity_type,entity_id,after_json) VALUES(?,?,?,?,?,?)").bind(id(),"admin_token","professional_created","professional",professionalId,JSON.stringify(after))
    ]);
    return json({professional:after},201);
   }
   const match=path.match(/^\/api\/admin\/professionals\/([0-9a-f-]{36})$/i);
   if(match&&["PATCH","DELETE"].includes(request.method)){
    const professionalId=match[1];
    const before=await env.DB.prepare("SELECT id,display_name,professional_role,active FROM professionals WHERE id=?").bind(professionalId).first();
    if(!before)return json({error:"professional_not_found"},404);
    let after;
    if(request.method==="DELETE"){
     after={...before,active:0};
    }else{
     const body=await request.json().catch(()=>null);
     if(!body||(!("display_name" in body)&&!("professional_role" in body)&&!("active" in body)))return json({error:"empty_update"},400);
     const displayName=body.display_name===undefined?before.display_name:String(body.display_name).trim();
     if(!displayName)return json({error:"invalid_display_name"},400);
     const role=body.professional_role===undefined?before.professional_role:(body.professional_role==="admin"?"admin":"clinico");
     const active=body.active===undefined?before.active:(body.active===true||body.active===1?1:0);
     after={...before,display_name:displayName,professional_role:role,active};
    }
    await env.DB.batch([
     env.DB.prepare("UPDATE professionals SET display_name=?,professional_role=?,active=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(after.display_name,after.professional_role,after.active,professionalId),
     env.DB.prepare("INSERT INTO audit_log(id,actor_label,action,entity_type,entity_id,before_json,after_json) VALUES(?,?,?,?,?,?,?)").bind(id(),"admin_token",request.method==="DELETE"?"professional_deactivated":"professional_updated","professional",professionalId,JSON.stringify(before),JSON.stringify(after))
    ]);
    return json({professional:after});
   }
   if(path==="/api/admin/audit"&&request.method==="GET"){
    const limit=Math.min(Math.max(Number(url.searchParams.get("limit")||50),1),200);
    const {results}=await env.DB.prepare("SELECT id,actor_label,action,entity_type,entity_id,before_json,after_json,reason,created_at FROM audit_log ORDER BY created_at DESC LIMIT ?").bind(limit).all();
    return json({entries:results||[]});
   }
   if(path==="/api/admin/access-logs"&&request.method==="GET"){
    const limit=Math.min(Math.max(Number(url.searchParams.get("limit")||50),1),200);
    const {results}=await env.DB.prepare("SELECT id,professional_id,selected_name,action,resource_type,resource_id,outcome,access_method,created_at FROM access_logs ORDER BY created_at DESC LIMIT ?").bind(limit).all();
    return json({entries:results||[]});
   }
   return json({error:"admin_route_not_found"},404);
  }
  if(path.startsWith("/api/")){
   // Selecting a professional's name does not verify identity; clinical data stays blocked.
   if(env.CLINICAL_ACCESS_ENABLED!=="true"||!env.CLINICAL_ACCESS_TOKEN||!safeEqual(bearer(request),env.CLINICAL_ACCESS_TOKEN))
    return json({error:"clinical_access_disabled",message:"El acceso clínico permanece cerrado hasta configurar y validar la autenticación institucional."},423);
   return json({error:"clinical_endpoint_not_implemented"},501);
  }
  return json({error:"not_found"},404);
 }
};