const express = require('express');
const path = require('node:path');
const {sql, connect, close} = require('./db');
const app = express();
app.use(express.json({limit:'32kb'}));
const {mountAuth,guardWrites} = require('./auth');
mountAuth(app);
require('./agua').mountAgua(app);
app.use(['/api/productores','/api/sectores','/api/parcelas','/api/turnos'],guardWrites);
const text = (v,n) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= n;
const id = v => Number.isInteger(v) && v > 0 && v <= 2147483647;
const date = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && v.slice(0,4) !== '0000' && !isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;
const fieldsOk = (b,fields) => b && typeof b === 'object' && !Array.isArray(b) && Object.keys(b).length > 0 && Object.keys(b).every(k => Object.hasOwn(fields,k));
const resources = {
  productores: { table:'Productores', select:'SELECT id,nombre,telefono FROM dbo.Productores', fields:{nombre:sql.NVarChar(150),telefono:sql.VarChar(20)}, defaults:{telefono:null}, valid:v=>text(v.nombre,150)&&(v.telefono==null||v.telefono===''||text(v.telefono,20)) },
  sectores: { table:'Sectores', select:'SELECT id,nombre,municipio FROM dbo.Sectores', fields:{nombre:sql.NVarChar(100),municipio:sql.NVarChar(100)}, valid:v=>text(v.nombre,100)&&text(v.municipio,100) },
  parcelas: { table:'Parcelas', select:'SELECT p.id,p.productorId,p.sectorId,p.extension,p.cultivo,pr.nombre AS productor,s.nombre AS sector,s.municipio FROM dbo.Parcelas p JOIN dbo.Productores pr ON pr.id=p.productorId JOIN dbo.Sectores s ON s.id=p.sectorId', alias:'p.', fields:{productorId:sql.Int,sectorId:sql.Int,extension:sql.Decimal(10,2),cultivo:sql.NVarChar(100)}, valid:v=>id(v.productorId)&&id(v.sectorId)&&typeof v.extension==='number'&&Number.isFinite(v.extension)&&v.extension>=0.01&&v.extension<=99999999.99&&Math.abs(v.extension*100-Math.round(v.extension*100))<0.00001&&text(v.cultivo,100), refs:{productorId:'Productores',sectorId:'Sectores'} },
  turnos: { table:'Turnos', select:'SELECT t.id,t.parcelaId,CONVERT(char(10),t.fecha,23) AS fecha,t.estado,t.motivo,pr.nombre AS productor,p.cultivo,s.nombre AS sector FROM dbo.Turnos t JOIN dbo.Parcelas p ON p.id=t.parcelaId JOIN dbo.Productores pr ON pr.id=p.productorId JOIN dbo.Sectores s ON s.id=p.sectorId', alias:'t.', fields:{parcelaId:sql.Int,fecha:sql.Date,estado:sql.VarChar(20),motivo:sql.NVarChar(500)}, defaults:{estado:'pendiente'}, valid:v=>id(v.parcelaId)&&date(v.fecha)&&['pendiente','completado','cancelado'].includes(v.estado)&&text(v.motivo,500),refs:{parcelaId:'Parcelas'} }
};
function bind(request,fields,v) {
  for (const [k,type] of Object.entries(fields)) {
    let value=v[k]; if(typeof value==='string')value=value.trim();
    if(k==='telefono' && !value)value=null;
    if(k==='fecha')value=new Date(value+'T00:00:00Z');
    request.input(k,type,value);
  }
  return request;
}
  app.param('id',(req,res,next,value)=>{ if(!/^\d+$/.test(value)||!id(Number(value)))return res.status(400).json({error:'ID inválido'});next(); });
for (const [name,cfg] of Object.entries(resources)) {
  const base='/api/'+name, table='dbo.'+cfg.table, prefix=cfg.alias||'', keys=Object.keys(cfg.fields);
  const get=async (pool,n)=>(await pool.request().input('id',sql.Int,n).query(`${cfg.select} WHERE ${prefix}id=@id`)).recordset[0];
  const validate=async(pool,v)=>{
    if(!cfg.valid(v))return false;
    for(const [key,ref] of Object.entries(cfg.refs||{})){
      const result=await pool.request().input('id',sql.Int,v[key]).query(`SELECT id FROM dbo.${ref} WHERE id=@id`);
      if(!result.recordset.length)return false;
    }
    return true;
  };
  app.get(base,async(q,r)=>{const pool=await connect();r.json((await pool.request().query(`${cfg.select} ORDER BY ${prefix}id`)).recordset);});
  app.get(base+'/:id',async(q,r)=>{const v=await get(await connect(),Number(q.params.id));return v?r.json(v):r.status(404).json({error:'Registro no encontrado'});});
  app.post(base,async(q,r)=>{
    if(!fieldsOk(q.body,cfg.fields))return r.status(400).json({error:'Envíe un objeto JSON con campos válidos'});
    const pool=await connect(),v={...cfg.defaults,...q.body};
    if(!await validate(pool,v))return r.status(400).json({error:'Datos inválidos o registro relacionado inexistente'});
    const result=await bind(pool.request(),cfg.fields,v).query(`INSERT INTO ${table} (${keys.join(',')}) OUTPUT INSERTED.id VALUES (${keys.map(k=>'@'+k).join(',')})`);
    r.status(201).json({datos:await get(pool,result.recordset[0].id)});
  });
  app.patch(base+'/:id',async(q,r)=>{
    const pool=await connect(),n=Number(q.params.id),old=await get(pool,n);
    if(!old)return r.status(404).json({error:'Registro no encontrado'});
    if(!fieldsOk(q.body,cfg.fields))return r.status(400).json({error:'Envíe campos válidos para actualizar'});
    const v={...old,...q.body}; if(!await validate(pool,v))return r.status(400).json({error:'Datos inválidos o registro relacionado inexistente'});
    const changes=Object.fromEntries(Object.keys(q.body).map(k=>[k,cfg.fields[k]]));
    const result=await bind(pool.request(),changes,v).input('id',sql.Int,n).query(`UPDATE ${table} SET ${Object.keys(changes).map(k=>k+'=@'+k).join(',')} WHERE id=@id`);
    if(!result.rowsAffected[0])return r.status(404).json({error:'Registro no encontrado'});
    r.json({datos:await get(pool,n)});
  });
  app.delete(base+'/:id',async(q,r)=>{
    const pool=await connect(),result=await pool.request().input('id',sql.Int,Number(q.params.id)).query(`DELETE FROM ${table} WHERE id=@id`);
    if(!result.rowsAffected[0])return r.status(404).json({error:'Registro no encontrado'});
    r.json({mensaje:'Registro eliminado'});
  });
}
app.use('/api',(q,r)=>r.status(404).json({error:'Ruta no encontrada'}));
if(process.env.NODE_ENV==='production') {const dir=path.join(__dirname,'../frontend/dist');app.use(express.static(dir));app.get('/',(q,r)=>r.sendFile(path.join(dir,'index.html')));}
app.use((err,q,r,next)=>{
  if(err.number===547)return r.status(409).json({error:'El registro está relacionado con otros datos o incumple una restricción'});
  if(err.status===400||err.status===413)return r.status(err.status).json({error:err.status===400?'JSON inválido':'Solicitud demasiado grande'});
  console.error('Error de API:',err.code||err.number||'interno');
  r.status(500).json({error:'Error interno o conexión a la base de datos no disponible'});
});
async function start(){
  try {const pool=await connect();await pool.request().query('SELECT TOP (0) id FROM dbo.Parcelas; SELECT TOP (0) id FROM dbo.Usuarios; SELECT TOP (0) usuarioId FROM dbo.Sesiones; SELECT TOP (0) id FROM dbo.RecursosHidricos');
    const server=app.listen(process.env.PORT||3000,(err)=>{if(err){console.error('No se pudo abrir el puerto:',err.code);close().finally(()=>{process.exitCode=1;});return;}console.log('RiegoJusto listo — Azure SQL conectado');});
    for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(async()=>{await close();process.exit(0);}));
    return server;
  } catch(e){console.error('No se pudo iniciar Azure SQL:',e.message);await close();process.exitCode=1;}
}
if(require.main===module)start();
module.exports={app,start};
