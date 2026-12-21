import assert from 'node:assert/strict';
import {handlePasswordReset,handleTeamDraft,enqueueReminders} from '../src/worker.mjs';
const actor='11111111-1111-4111-8111-111111111111',target='22222222-2222-4222-8222-222222222222';
let allow=true,quota=true,audit=true,calls=[],passwords=[];
const env={SUPABASE_URL:'https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY:'public-test',SUPABASE_SERVICE_ROLE_KEY:'private-test',AI:{run:async()=>({response:'{"summary":"A test update was reviewed."}'})}};
const rows=[{name:'Test employee',report:{activities:[{client:'Example',task:'Reviewed an update'}]}}];
const req=(path,b)=>new Request('https://example.test'+path,{method:'POST',headers:{Origin:'https://example.test',Authorization:'Bearer a.b.c','Content-Type':'application/json'},body:JSON.stringify(b)});
globalThis.fetch=async(url,o)=>{
 calls.push(url);
 if(url.endsWith('nexus_admin_request_password_reset'))return Response.json(allow?'testuser':{}, {status:allow?200:403});
 if(url.endsWith('/auth/v1/user'))return Response.json({id:actor});
 if(url.endsWith('/auth/v1/admin/users/'+target)){assert.equal(o.method,'PUT');assert.equal(o.headers.apikey,'private-test');passwords.push(JSON.parse(o.body).password);return Response.json({id:target})}
 if(url.endsWith('nexus_service_record_password_reset')){assert(!Object.hasOwn(JSON.parse(o.body),'password'));return new Response(null,{status:audit?204:400})}
 if(url.endsWith('nexus_admin_report_source'))return Response.json(allow?rows:{},{status:allow?200:403});
 if(url.endsWith('nexus_reserve_ai_attempt'))return Response.json(quota?'ok':'user_limit');
 if(url.endsWith('nexus_service_enqueue_report_reminders')){assert.equal(o.headers.apikey,'private-test');return Response.json(2)}
 throw Error('Unexpected fetch');
};
let r=await handlePasswordReset(req('/api/admin/reset-password',{user_id:target}),env);assert.equal(r.status,200);assert.equal((await r.json()).temporary_password,passwords[0]);assert.equal(r.headers.get('Cache-Control'),'no-store');
allow=false;calls=[];r=await handlePasswordReset(req('/api/admin/reset-password',{user_id:target}),env);assert.equal(r.status,403);assert.equal(calls.length,1);
allow=true;audit=false;r=await handlePasswordReset(req('/api/admin/reset-password',{user_id:target}),env);assert.equal(r.status,503);assert(!Object.hasOwn(await r.json(),'temporary_password'));
r=await handleTeamDraft(req('/api/tesseract/team-draft',{day:'2026-12-21',testConsent:true}),env);assert.equal(r.status,200);const d=await r.json();assert.deepEqual(d.rows,rows);assert(d.summary.includes('reviewed'));
allow=false;r=await handleTeamDraft(req('/api/tesseract/team-draft',{day:'2026-12-21',testConsent:true}),env);assert.equal(r.status,403);allow=true;quota=false;r=await handleTeamDraft(req('/api/tesseract/team-draft',{day:'2026-12-21',testConsent:true}),env);assert.equal(r.status,429);
r=await handleTeamDraft(req('/api/tesseract/team-draft',{day:'2026-12-21',testConsent:false}),env);assert.equal(r.status,400);
assert.equal(await enqueueReminders(env),2);await assert.rejects(enqueueReminders({...env,SUPABASE_SERVICE_ROLE_KEY:undefined}));
console.log('PASS: reset authorization and audit, no disclosure on audit failure, preserving source rows, AI authorization and quota, scheduler service secret');
