const test=require('node:test');const assert=require('node:assert/strict');
// Prueba de integración optativa: crea y borra únicamente sus propios registros.
// No se ejecuta contra Azure sin consentimiento explícito (RUN_DB_TESTS=1).
test('CRUD de cuatro recursos con Azure SQL',{skip:process.env.RUN_DB_TESTS!=='1'},async()=>{
 const {app}=require('./index');const {connect,close}=require('./db');await connect();
 assert.ok(process.env.QA_EMAIL && process.env.QA_PASSWORD, 'Configura QA_EMAIL y QA_PASSWORD de una cuenta ficticia existente');
 const server=app.listen(0);const base='http://127.0.0.1:'+server.address().port+'/api';const created=[];let cookie='';
 async function call(path,method,status,body){const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},...(body?{body:JSON.stringify(body)}:{})});const v=await r.json();const c=r.headers.get('set-cookie');if(c)cookie=c.split(';')[0];assert.equal(r.status,status,JSON.stringify(v));return v;}
 async function add(resource,body){const v=await call('/'+resource,'POST',201,body);created.push([resource,v.datos.id]);return v.datos.id;}
 try{
  await call('/productores','POST',401,{nombre:'No autorizado'});
  await call('/auth/login','POST',401,{correo:process.env.QA_EMAIL,clave:'ClaveIncorrecta123!'});
  await call('/auth/login','POST',200,{correo:process.env.QA_EMAIL,clave:process.env.QA_PASSWORD});
  assert.ok((await call('/auth/me','GET',200)).usuario);
  const tag='QA '+Date.now();
  const productorId=await add('productores',{nombre:tag,telefono:null});
  const sectorId=await add('sectores',{nombre:tag,municipio:'Mao'});
  const parcelaId=await add('parcelas',{productorId,sectorId,extension:5,cultivo:'Yuca'});
  const turnoId=await add('turnos',{parcelaId,fecha:'2026-11-28',motivo:'Prueba temporal'});
  for(const [resource,n] of created){await call('/'+resource,'GET',200);await call('/'+resource+'/'+n,'GET',200);await call('/'+resource,'POST',400,{});}
  await call('/productores/'+productorId,'PATCH',200,{nombre:tag+' editado'});
  await call('/sectores/'+sectorId,'PATCH',200,{municipio:'Dajabón'});
  await call('/parcelas/'+parcelaId,'PATCH',200,{extension:6});
  await call('/turnos/'+turnoId,'PATCH',200,{estado:'completado'});
  await call('/parcelas/'+parcelaId,'PATCH',400,{extension:-1});
  await call('/parcelas/'+parcelaId,'DELETE',409);
  await call('/productores/'+productorId,'DELETE',409);
  await call('/sectores/'+sectorId,'DELETE',409);
  while(created.length){const [resource,n]=created.at(-1);await call('/'+resource+'/'+n,'DELETE',200);created.pop();await call('/'+resource+'/'+n,'GET',404);}
  await call('/auth/logout','POST',200,{});assert.equal((await call('/auth/me','GET',200)).usuario,null);
  await call('/productores','POST',401,{nombre:'No autorizado'});
 }finally{try{for(const [resource,n] of created.reverse()){await fetch(base+'/'+resource+'/'+n,{method:'DELETE',headers:{Cookie:cookie}}).catch(()=>{});}}finally{if(cookie)await fetch(base+'/auth/logout',{method:'POST',headers:{Cookie:cookie,'Content-Type':'application/json'},body:'{}'}).catch(()=>{});await new Promise(resolve=>server.close(resolve));await close();}}
});
