const {sql,connect}=require('./db');
const {guardAdmin,session}=require('./auth');
const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&v.slice(0,4)!=='0000'&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const number=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max&&Math.abs(v*100-Math.round(v*100))<0.0002;
const round=v=>Math.round((v+Number.EPSILON)*100)/100;
function valid(b){return b&&typeof b.fuente==='string'&&b.fuente.trim().length>0&&b.fuente.trim().length<=150&&number(b.capacidad,0.01,999999999999.99)&&number(b.volumenInicial,0,b.capacidad)&&number(b.abastecimiento,0,999999999999.99)&&number(b.demanda,0.01,99999999.99)&&validDate(b.fechaInicio)&&validDate(b.fechaFin)&&b.fechaInicio<=b.fechaFin;}
function calcular(c,totales){
 const asignada=round(Number(c.volumenInicial)+Number(c.abastecimiento));
 const consumida=round(Number(totales.tareasCompletadas||0)*Number(c.demanda));
 const comprometida=round(Number(totales.tareasPendientes||0)*Number(c.demanda));
 const libre=round(Math.max(0,asignada-consumida-comprometida));
 const deficit=round(Math.max(0,consumida+comprometida-asignada));
 return {asignada,consumida,comprometida,libre,deficit,porcentaje:asignada?round(libre/asignada*100):0,tareasAdicionales:Math.floor(libre/Number(c.demanda)*100)/100};
}
const select=`SELECT h.fuente,h.capacidad,h.volumenInicial,h.abastecimiento,h.demanda,CONVERT(char(10),h.fechaInicio,23) fechaInicio,CONVERT(char(10),h.fechaFin,23) fechaFin,h.actualizado,
 (SELECT COUNT(*) FROM dbo.Parcelas) AS parcelas,
 (SELECT COALESCE(SUM(extension),0) FROM dbo.Parcelas) AS extensionTotal,
 a.pendientes,a.completados,a.cancelados,a.tareasPendientes,a.tareasCompletadas
 FROM dbo.RecursosHidricos h OUTER APPLY (
 SELECT COUNT(CASE WHEN t.estado='pendiente' THEN 1 END) pendientes,
 COUNT(CASE WHEN t.estado='completado' THEN 1 END) completados,
 COUNT(CASE WHEN t.estado='cancelado' THEN 1 END) cancelados,
 COALESCE(SUM(CASE WHEN t.estado='pendiente' THEN p.extension ELSE 0 END),0) tareasPendientes,
 COALESCE(SUM(CASE WHEN t.estado='completado' THEN p.extension ELSE 0 END),0) tareasCompletadas
 FROM dbo.Turnos t JOIN dbo.Parcelas p ON p.id=t.parcelaId WHERE t.fecha BETWEEN h.fechaInicio AND h.fechaFin) a WHERE h.id=1`;
async function leer(){const pool=await connect();const row=(await pool.request().query(select)).recordset[0];if(!row)return {config:null,resumen:null};const {parcelas,extensionTotal,pendientes,completados,cancelados,tareasPendientes,tareasCompletadas,...config}=row;return {config,resumen:{parcelas,extensionTotal,pendientes,completados,cancelados,tareasPendientes,tareasCompletadas,...calcular(config,{tareasPendientes,tareasCompletadas})}};}
function mountAgua(app){
 app.get('/api/disponibilidad',async(q,r)=>{
  r.set('Cache-Control','no-store');
  const usuario=await session(q), data=await leer();
  if (data.config && usuario?.rol !== 'admin') {
   const {fuente,capacidad,demanda,fechaInicio,fechaFin}=data.config;
   data.config={fuente,capacidad,demanda,fechaInicio,fechaFin};
  }
  r.json(data);
 });
 app.put('/api/disponibilidad',guardAdmin,async(q,r)=>{
  r.set('Cache-Control','no-store');
  const b=q.body;if(!valid(b))return r.status(400).json({error:'Revisa los volúmenes, la demanda y las fechas. El volumen inicial no puede superar la capacidad.'});
  const pool=await connect();
  await pool.request().input('fuente',sql.NVarChar(150),b.fuente.trim()).input('capacidad',sql.Decimal(14,2),b.capacidad).input('volumenInicial',sql.Decimal(14,2),b.volumenInicial).input('abastecimiento',sql.Decimal(14,2),b.abastecimiento).input('demanda',sql.Decimal(10,2),b.demanda).input('fechaInicio',sql.Date,new Date(b.fechaInicio+'T00:00:00Z')).input('fechaFin',sql.Date,new Date(b.fechaFin+'T00:00:00Z')).query(`MERGE dbo.RecursosHidricos WITH (HOLDLOCK) AS h USING (SELECT 1 AS id) s ON h.id=s.id
 WHEN MATCHED THEN UPDATE SET fuente=@fuente,capacidad=@capacidad,volumenInicial=@volumenInicial,abastecimiento=@abastecimiento,demanda=@demanda,fechaInicio=@fechaInicio,fechaFin=@fechaFin,actualizado=SYSUTCDATETIME()
 WHEN NOT MATCHED THEN INSERT (id,fuente,capacidad,volumenInicial,abastecimiento,demanda,fechaInicio,fechaFin) VALUES (1,@fuente,@capacidad,@volumenInicial,@abastecimiento,@demanda,@fechaInicio,@fechaFin);`);
  r.json(await leer());
 });
}
module.exports={mountAgua,calcular,valid};
