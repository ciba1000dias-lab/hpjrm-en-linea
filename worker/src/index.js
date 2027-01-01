import { handleAuthRoute, resolveClinicalActor } from "./auth.js";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization,X-Professional-ID",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin"
};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...corsHeaders}});}
function bearer(request){const v=request.headers.get("Authorization")||"";return v.startsWith("Bearer ")?v.slice(7):"";}
function safeEqual(a,b){if(!a||!b||a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0;}
const id=()=>crypto.randomUUID();
const validDate=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const clean=v=>typeof v==="string"?v.trim():"";
const ALLOWED_SECTIONS=new Set(["Antecedentes perinatales","Antecedentes patológicos personales","Antecedentes familiares relevantes","Nutrición, alimentación y crecimiento","Desarrollo psicomotor y neurodesarrollo","Antecedentes respiratorios","Antecedentes cardiovasculares","Antecedentes neurológicos","Antecedentes digestivos","Antecedentes renales y urológicos","Antecedentes endocrino-metabólicos","Antecedentes hematológicos e inmunológicos","Infecciones relevantes","Alergias y reacciones adversas","Cirugías y procedimientos","Complicaciones y secuelas","Hospitalización en HPJRM","Alertas y observaciones clínicas"]);
const ALLOWED_EVENT_TYPES=new Set(["ingreso","complicacion","alerta_clinica","observacion"]);
const validFactSection=section=>ALLOWED_SECTIONS.has(section)&&section!=="Hospitalización en HPJRM";
const validEventSection=(type,section)=>ALLOWED_EVENT_TYPES.has(type)&&ALLOWED_SECTIONS.has(section)&&(type==="ingreso"?section==="Hospitalización en HPJRM":section!=="Hospitalización en HPJRM");
const codeFromDate=d=>d.slice(2,4)+d.slice(5,7)+d.slice(8,10);
async function audit(env,actor,action,entityType,entityId,before,after,reason=null){
 await env.DB.prepare("INSERT INTO audit_log(id,actor_id,actor_label,action,entity_type,entity_id,before_json,after_json,reason) VALUES(?,?,?,?,?,?,?,?,?)")
 .bind(id(),actor?.id||null,actor?.display_name||"admin_token",action,entityType,entityId,before?JSON.stringify(before):null,after?JSON.stringify(after):null,reason).run();
}
async function accessLog(env,request,actor,action,resourceType=null,resourceId=null,outcome="success"){
 await env.DB.prepare("INSERT INTO access_logs(id,professional_id,selected_name,action,resource_type,resource_id,outcome,access_method,user_agent) VALUES(?,?,?,?,?,?,?,?,?)")
 .bind(id(),actor?.id||null,actor?.display_name||null,action,resourceType,resourceId,outcome,"personal_code_email_verified",(request.headers.get("User-Agent")||"").slice(0,250)).run();
}
async function clinicalActor(request,env){return await resolveClinicalActor(request,env);}
function bad(message,status=400){return json({error:message},status);}
export default {
 async fetch(request,env){
  const url=new URL(request.url),path=url.pathname,method=request.method;
  if(method==="OPTIONS")return new Response(null,{status:204,headers:corsHeaders});
  if(path==="/health"&&method==="GET"){
   const clinicalAccess=env.CLINICAL_ACCESS_ENABLED==="true";
   try{const row=await env.DB.prepare("SELECT config_value FROM app_config WHERE config_key='schema_version'").first();return json({service:"memoria-clinica-hpjrm-api",status:"ok",database:row?"connected":"not_initialized",clinical_access:clinicalAccess});}
   catch{return json({service:"memoria-clinica-hpjrm-api",status:"degraded",database:"unavailable",clinical_access:clinicalAccess},503);}
  }

  const authResponse=await handleAuthRoute(request,env);if(authResponse)return authResponse;
  if(path.startsWith("/api/admin/")){
   if(!env.ADMIN_TOKEN||!safeEqual(bearer(request),env.ADMIN_TOKEN))return json({error:"admin_auth_required"},401);
   if(path==="/api/admin/professionals"&&method==="GET"){
    const {results}=await env.DB.prepare("SELECT id,display_name,email,email_verified_at,professional_role,active,created_at,updated_at FROM professionals ORDER BY display_name").all();
    return json({professionals:results||[]});
   }
   if(path==="/api/admin/professionals"&&method==="POST"){
    const body=await request.json().catch(()=>null);
    if(!body||!clean(body.display_name)||!clean(body.email))return bad("display_name_and_email_required");
    const role=body.professional_role==="admin"?"admin":"clinico",professionalId=id(),email=clean(body.email).toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return bad("invalid_email");
    const after={id:professionalId,display_name:clean(body.display_name),email,professional_role:role,active:1};
    await env.DB.batch([
     env.DB.prepare("INSERT INTO professionals(id,display_name,email,professional_role,active) VALUES(?,?,?,?,1)").bind(professionalId,after.display_name,email,role),
     env.DB.prepare("INSERT INTO audit_log(id,actor_label,action,entity_type,entity_id,after_json) VALUES(?,?,?,?,?,?)").bind(id(),"admin_token","professional_created","professional",professionalId,JSON.stringify(after))
    ]);
    return json({professional:after},201);
   }
   const pm=path.match(/^\/api\/admin\/professionals\/([0-9a-f-]{36})$/i);
   if(pm&&["PATCH","DELETE"].includes(method)){
    const professionalId=pm[1],before=await env.DB.prepare("SELECT id,display_name,email,email_verified_at,professional_role,active FROM professionals WHERE id=?").bind(professionalId).first();
    if(!before)return json({error:"professional_not_found"},404);
    let after;
    if(method==="DELETE")after={...before,active:0};
    else{
     const body=await request.json().catch(()=>null);
     if(!body||(!("display_name" in body)&&!("email" in body)&&!("professional_role" in body)&&!("active" in body)))return bad("empty_update");
     const displayName=body.display_name===undefined?before.display_name:clean(body.display_name);
     if(!displayName)return bad("invalid_display_name");
     const email=body.email===undefined?before.email:clean(body.email).toLowerCase();
     if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return bad("invalid_email");
     const role=body.professional_role===undefined?before.professional_role:(body.professional_role==="admin"?"admin":"clinico");
     const active=body.active===undefined?before.active:(body.active===true||body.active===1?1:0);
     after={...before,display_name:displayName,email,professional_role:role,active};
    }
    await env.DB.batch([
     env.DB.prepare("UPDATE professionals SET display_name=?,email=?,professional_role=?,active=?,auth_code_hash=CASE WHEN email<>? THEN NULL ELSE auth_code_hash END,email_verified_at=CASE WHEN email<>? THEN NULL ELSE email_verified_at END,pending_code_hash=NULL,auth_version=CASE WHEN email<>? THEN auth_version+1 ELSE auth_version END,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(after.display_name,after.email,after.professional_role,after.active,after.email,after.email,after.email,professionalId),
     env.DB.prepare("INSERT INTO audit_log(id,actor_label,action,entity_type,entity_id,before_json,after_json) VALUES(?,?,?,?,?,?,?)").bind(id(),"admin_token",method==="DELETE"?"professional_deactivated":"professional_updated","professional",professionalId,JSON.stringify(before),JSON.stringify(after)),
     env.DB.prepare("UPDATE auth_sessions SET revoked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE professional_id=? AND revoked_at IS NULL AND (?=0 OR ?<>?)").bind(professionalId,after.active,after.email,before.email)
    ]);
    return json({professional:after});
   }
   if(path==="/api/admin/audit"&&method==="GET"){
    const limit=Math.min(Math.max(Number(url.searchParams.get("limit")||50),1),200);
    const {results}=await env.DB.prepare("SELECT id,actor_label,action,entity_type,entity_id,before_json,after_json,reason,created_at FROM audit_log ORDER BY created_at DESC LIMIT ?").bind(limit).all();
    return json({entries:results||[]});
   }
   if(path==="/api/admin/access-logs"&&method==="GET"){
    const limit=Math.min(Math.max(Number(url.searchParams.get("limit")||50),1),200);
    const {results}=await env.DB.prepare("SELECT id,professional_id,selected_name,action,resource_type,resource_id,outcome,access_method,created_at FROM access_logs ORDER BY created_at DESC LIMIT ?").bind(limit).all();
    return json({entries:results||[]});
   }
   return json({error:"admin_route_not_found"},404);
  }

  if(path.startsWith("/api/")){
   const actor=await clinicalActor(request,env);
   if(!actor){return json({error:"clinical_access_disabled",message:"El acceso clínico permanece cerrado. Se requiere autenticación institucional verificable; seleccionar un nombre no demuestra identidad."},423);}
   try{
    if(path==="/api/patients"&&method==="GET"){
     const birth=url.searchParams.get("birth_date")||"",name=url.searchParams.get("name")||"",hc=url.searchParams.get("hc_code")||"";
     if(!birth&&!name&&!hc)return bad("search_criteria_required");
     if(birth&&!validDate(birth))return bad("invalid_birth_date");
     if(name.length>100||hc.length>12)return bad("search_term_too_long");
     let query="SELECT id,hc_code,birth_date,full_name,sex,status,created_at,updated_at FROM patients WHERE status='active'";
     const args=[];
     if(birth){query+=" AND birth_date=?";args.push(birth);}
     if(name){query+=" AND instr(lower(full_name),lower(?))>0";args.push(name);}
     if(hc){query+=" AND hc_code=?";args.push(hc.toUpperCase());}
     query+=" ORDER BY full_name LIMIT 100";
     const {results}=await env.DB.prepare(query).bind(...args).all();
     await accessLog(env,request,actor,"patient_search","patient",null);
     return json({patients:results||[],count:(results||[]).length});
    }
    if(path==="/api/patients"&&method==="POST"){
     const body=await request.json().catch(()=>null);
     if(!body||!clean(body.full_name)||!validDate(body.birth_date))return bad("full_name_and_valid_birth_date_required");
     if(clean(body.full_name).length>160)return bad("full_name_too_long");
     const dup=await env.DB.prepare("SELECT id,full_name,birth_date,hc_code FROM patients WHERE lower(full_name)=lower(?) AND birth_date=? AND status='active' LIMIT 10").bind(clean(body.full_name),body.birth_date).all();
     if(dup.results?.length&&!body.duplicate_override)return json({error:"possible_duplicate",matches:dup.results,message:"Confirma que no se trata de una ficha ya existente; para gemelos, identifica claramente cada paciente."},409);
     const patientId=id(),hcCode=codeFromDate(body.birth_date),now=new Date().toISOString();
     const sex=["F","M","X"].includes(body.sex)?body.sex:null;
     const after={id:patientId,hc_code:hcCode,birth_date:body.birth_date,full_name:clean(body.full_name),sex,status:"active"};
     await env.DB.batch([
      env.DB.prepare("INSERT INTO patients(id,hc_code,birth_date,full_name,sex,status,created_by,updated_by) VALUES(?,?,?,?,?,'active',?,?)").bind(patientId,hcCode,body.birth_date,clean(body.full_name),sex,actor.id,actor.id),
      env.DB.prepare("INSERT INTO audit_log(id,actor_id,actor_label,action,entity_type,entity_id,after_json) VALUES(?,?,?,?,?,?,?)").bind(id(),actor.id,actor.display_name,"patient_created","patient",patientId,JSON.stringify(after))
     ]);
     await accessLog(env,request,actor,"patient_created","patient",patientId);
     return json({patient:after},201);
    }
    const patientMatch=path.match(/^\/api\/patients\/([0-9a-f-]{36})$/i);
    if(patientMatch&&method==="GET"){
     const patientId=patientMatch[1],patient=await env.DB.prepare("SELECT id,hc_code,birth_date,full_name,sex,status,created_at,updated_at FROM patients WHERE id=? AND status='active'").bind(patientId).first();
     if(!patient)return json({error:"patient_not_found"},404);
     const [facts,events]=await Promise.all([
      env.DB.prepare("SELECT id,section,fact_key,fact_value,source,recorded_at,author_id,supersedes_id,created_at FROM patient_facts WHERE patient_id=? AND voided_at IS NULL ORDER BY created_at DESC").bind(patientId).all(),
      env.DB.prepare("SELECT id,event_type,section,occurred_at,title,diagnosis,description,source,author_id,supersedes_id,created_at FROM clinical_events WHERE patient_id=? AND voided_at IS NULL ORDER BY occurred_at DESC,created_at DESC").bind(patientId).all()
     ]);
     await accessLog(env,request,actor,"patient_record_view","patient",patientId);
     return json({patient,facts:facts.results||[],events:events.results||[]});
    }
    if(patientMatch&&method==="PATCH")return json({error:"patient_demographic_changes_require_admin_workflow"},405);
    const factMatch=path.match(/^\/api\/patients\/([0-9a-f-]{36})\/facts$/i);
    if(factMatch&&["GET","POST"].includes(method)){
     const patientId=factMatch[1],patient=await env.DB.prepare("SELECT id FROM patients WHERE id=? AND status='active'").bind(patientId).first();
     if(!patient)return json({error:"patient_not_found"},404);
     if(method==="GET"){
      const {results}=await env.DB.prepare("SELECT id,section,fact_key,fact_value,source,recorded_at,author_id,supersedes_id,created_at FROM patient_facts WHERE patient_id=? AND voided_at IS NULL ORDER BY created_at DESC").bind(patientId).all();
      await accessLog(env,request,actor,"patient_facts_view","patient",patientId);return json({facts:results||[]});
     }
     const body=await request.json().catch(()=>null);
     if(!body||!clean(body.section)||!clean(body.fact_key)||!clean(body.fact_value)||!validDate(body.recorded_at))return bad("section_key_value_and_valid_recorded_at_required");
     if(body.fact_value.length>10000||body.fact_key.length>120||body.section.length>120)return bad("fact_too_long");
     const section=clean(body.section),factKey=clean(body.fact_key);
     if(!validFactSection(section))return bad("invalid_section");
     if(body.supersedes_id){
      const previous=await env.DB.prepare("SELECT id,section,fact_key FROM patient_facts WHERE id=? AND patient_id=? AND voided_at IS NULL").bind(body.supersedes_id,patientId).first();
      if(!previous)return bad("superseded_fact_not_found");
      if(previous.section!==section||previous.fact_key!==factKey)return bad("superseded_fact_mismatch",409);
      const child=await env.DB.prepare("SELECT id FROM patient_facts WHERE supersedes_id=? AND voided_at IS NULL LIMIT 1").bind(body.supersedes_id).first();
      if(child)return json({error:"record_already_superseded"},409);
     }
     const factId=id(),after={id:factId,patient_id:patientId,section,fact_key:factKey,fact_value:clean(body.fact_value),source:"HPJRM",recorded_at:body.recorded_at,author_id:actor.id,supersedes_id:body.supersedes_id||null};
     await env.DB.batch([
      env.DB.prepare("INSERT INTO patient_facts(id,patient_id,section,fact_key,fact_value,source,recorded_at,author_id,supersedes_id) VALUES(?,?,?,?,?,'HPJRM',?,?,?)").bind(factId,patientId,after.section,after.fact_key,after.fact_value,after.recorded_at,actor.id,after.supersedes_id),
      env.DB.prepare("INSERT INTO audit_log(id,actor_id,actor_label,action,entity_type,entity_id,after_json) VALUES(?,?,?,?,?,?,?)").bind(id(),actor.id,actor.display_name,"patient_fact_created","patient_fact",factId,JSON.stringify(after))
     ]);
     await accessLog(env,request,actor,"patient_fact_created","patient_fact",factId);
     return json({fact:after},201);
    }
    const eventMatch=path.match(/^\/api\/patients\/([0-9a-f-]{36})\/events$/i);
    if(eventMatch&&["GET","POST"].includes(method)){
     const patientId=eventMatch[1],patient=await env.DB.prepare("SELECT id FROM patients WHERE id=? AND status='active'").bind(patientId).first();
     if(!patient)return json({error:"patient_not_found"},404);
     if(method==="GET"){
      const {results}=await env.DB.prepare("SELECT id,event_type,section,occurred_at,title,diagnosis,description,source,author_id,supersedes_id,created_at FROM clinical_events WHERE patient_id=? AND voided_at IS NULL ORDER BY occurred_at DESC,created_at DESC").bind(patientId).all();
      await accessLog(env,request,actor,"patient_events_view","patient",patientId);return json({events:results||[]});
     }
     const body=await request.json().catch(()=>null);
     if(!body||!clean(body.event_type)||!clean(body.section)||!validDate(body.occurred_at)||!clean(body.title)||!clean(body.description))return bad("event_type_section_date_title_description_required");
     if(body.description.length>20000||body.title.length>200||body.diagnosis?.length>500)return bad("event_too_long");
     const eventType=clean(body.event_type),section=clean(body.section);
     if(!ALLOWED_EVENT_TYPES.has(eventType))return bad("invalid_event_type");
     if(!ALLOWED_SECTIONS.has(section))return bad("invalid_section");
     if(!validEventSection(eventType,section))return bad("event_section_mismatch");
     if(body.supersedes_id){
      const previous=await env.DB.prepare("SELECT id,event_type,section FROM clinical_events WHERE id=? AND patient_id=? AND voided_at IS NULL").bind(body.supersedes_id,patientId).first();
      if(!previous)return bad("superseded_event_not_found");
      if(previous.event_type!==eventType||previous.section!==section)return bad("superseded_event_mismatch",409);
      const child=await env.DB.prepare("SELECT id FROM clinical_events WHERE supersedes_id=? AND voided_at IS NULL LIMIT 1").bind(body.supersedes_id).first();
      if(child)return json({error:"record_already_superseded"},409);
     }
     const eventId=id(),after={id:eventId,patient_id:patientId,event_type:eventType,section,occurred_at:body.occurred_at,title:clean(body.title),diagnosis:clean(body.diagnosis)||null,description:clean(body.description),source:"HPJRM",author_id:actor.id,supersedes_id:body.supersedes_id||null};
     await env.DB.batch([
      env.DB.prepare("INSERT INTO clinical_events(id,patient_id,event_type,section,occurred_at,title,diagnosis,description,source,author_id,supersedes_id) VALUES(?,?,?,?,?,?,?,?,'HPJRM',?,?)").bind(eventId,patientId,after.event_type,after.section,after.occurred_at,after.title,after.diagnosis,after.description,actor.id,after.supersedes_id),
      env.DB.prepare("INSERT INTO audit_log(id,actor_id,actor_label,action,entity_type,entity_id,after_json) VALUES(?,?,?,?,?,?,?)").bind(id(),actor.id,actor.display_name,"clinical_event_created","clinical_event",eventId,JSON.stringify(after))
     ]);
     await accessLog(env,request,actor,"clinical_event_created","clinical_event",eventId);
     return json({event:after},201);
    }
    return json({error:"clinical_route_not_found"},404);
   }catch(error){
    return json({error:"internal_error",message:"No se pudo completar la operación. Verifica la conectividad e inténtalo más tarde."},500);
   }
  }
  return json({error:"not_found"},404);
 }
};