import {handleCreateUser} from '../src/worker.mjs';
import assert from 'node:assert/strict';
const env={SUPABASE_URL:'https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY:'public-test',SUPABASE_SERVICE_ROLE_KEY:'fake-private-server-key'};
const actor='11111111-1111-4111-8111-111111111111',target='22222222-2222-4222-8222-222222222222';
const request=(body={username:'exampleuser',name:'Example User',kind:'employee'},origin='https://example.test')=>new Request('https://example.test/api/admin/users',{method:'POST',headers:{Origin:origin,Authorization:'Bearer a.b.c','Content-Type':'application/json'},body:JSON.stringify(body)});
let calls=[],allowed=true,registerOK=true,duplicate=false,generated=[];
globalThis.fetch=async(url,options)=>{
 calls.push({url,options});
 if(url.endsWith('nexus_can_provision_user'))return Response.json(allowed);
 if(url.endsWith('/auth/v1/user'))return Response.json({id:actor});
 if(url.endsWith('/auth/v1/admin/users')){
  assert.equal(options.headers.apikey,env.SUPABASE_SERVICE_ROLE_KEY);
  if(duplicate)return Response.json({}, {status:422});
  const b=JSON.parse(options.body);generated.push(b.password);assert.equal(b.email,'exampleuser@nexus.example');assert(b.email_confirm);
  return Response.json({id:target,email:b.email});
 }
 if(url.endsWith('nexus_service_register_user')){
  const b=JSON.parse(options.body);assert.equal(b.p_actor,actor);assert.equal(b.p_user,target);assert(!Object.hasOwn(b,'password'));assert.equal(b.p_kind,'employee');
  return new Response(null,{status:registerOK?204:400});
 }
 throw Error('Unexpected path');
};
let r=await handleCreateUser(request(),env);
assert.equal(r.status,201);assert.equal(r.headers.get('Cache-Control'),'no-store');const first=await r.json();assert.equal(first.username,'exampleuser');assert.equal(first.temporary_password,generated[0]);assert(first.temporary_password.length>=20);
r=await handleCreateUser(request(),env);assert.equal(r.status,201);assert.notEqual((await r.json()).temporary_password,first.temporary_password);
calls=[];allowed=false;r=await handleCreateUser(request(),env);assert.equal(r.status,403);assert.equal(calls.length,1);assert(!JSON.stringify(await r.json()).includes(first.temporary_password));
allowed=true;calls=[];r=await handleCreateUser(request({username:'hashim',name:'Example User',kind:'employee'}),env);assert.equal(r.status,400);assert.equal(calls.length,0);
r=await handleCreateUser(request({username:'exampleuser',name:'Example User',kind:'admin'}),env);assert.equal(r.status,400);assert.equal(calls.length,0);
r=await handleCreateUser(request(undefined,'https://untrusted.test'),env);assert.equal(r.status,403);assert.equal(calls.length,0);
r=await handleCreateUser(request(),{...env,SUPABASE_SERVICE_ROLE_KEY:undefined});assert.equal(r.status,503);assert.equal(calls.length,0);
registerOK=false;r=await handleCreateUser(request(),env);assert.equal(r.status,503);assert(!Object.hasOwn(await r.json(),'temporary_password'));
duplicate=true;calls=[];r=await handleCreateUser(request(),env);assert.equal(r.status,409);assert(!calls.some(c=>c.url.endsWith('nexus_service_register_user')));
console.log('PASS: authorized create, unique passwords, no-store, unauthorized denial, reserved handles, role validation, origin, secret missing, partial failure, duplicate no takeover');
