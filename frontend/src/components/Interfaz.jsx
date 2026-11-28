import {useState,useEffect} from 'react';
export const definitions={
 productores:[['nombre','Nombre del productor','text',150],['telefono','Teléfono (opcional)','tel',20]],
 sectores:[['nombre','Nombre del sector','text',100],['municipio','Municipio','text',100]],
 parcelas:[['productorId','Productor','productores'],['sectorId','Sector','sectores'],['extension','Extensión (tareas)','number'],['cultivo','Cultivo','text',100]],
 turnos:[['parcelaId','Parcela','parcelas'],['fecha','Fecha','date'],['estado','Estado','estado'],['motivo','Justificación del turno','text',500]]
};
export const singular={productores:'productor',sectores:'sector',parcelas:'parcela',turnos:'turno'};
const labelFor=(t,r)=>t==='productores'?`${r.nombre} (#${r.id})`:t==='sectores'?`${r.nombre} — ${r.municipio} (#${r.id})`:`#${r.id} — ${r.productor} · ${r.cultivo} · ${r.sector}`;
export function Mensaje({error,children}){return <p role={error?'alert':'status'} className={error?'error':'mensaje'}>{children}</p>}
export function Formulario({tipo,data,editing,onSave,onCancel,busy}){
 const fields=definitions[tipo];const [values,setValues]=useState(editing||{estado:'pendiente'});
 const change=(k,value)=>setValues(old=>({...old,[k]:value}));
 const missing=fields.filter(([, ,t])=>data[t] && !data[t].length);
 return <form onSubmit={e=>{e.preventDefault();onSave(Object.fromEntries(fields.map(([k,,t])=>[k,t==='number'||data[t]?Number(values[k]):k==='telefono'?(values[k]?.trim()||null):values[k]])));}}>
 <h3>{editing?'Editar':'Registrar'} {singular[tipo]}</h3>
 {missing.length>0&&<p className="nota" role="status">Primero registra {missing.map(([, ,t])=>t).join(' y ')}.{tipo==='turnos'&&<> <a href="#/parcela">Ir a registrar parcela</a>.</>}</p>}
 <div className="fields">{fields.map(([k,label,t,max])=><label key={k}>{label}{data[t]||t==='estado'?<select required value={values[k]??''} onChange={e=>change(k,e.target.value)}>{t==='estado'?['pendiente','completado','cancelado'].map(s=><option key={s} value={s}>{s}</option>):<><option value="">Seleccione</option>{data[t].map(p=><option key={p.id} value={p.id}>{labelFor(t,p)}</option>)}</>}</select>:<input required={k!=='telefono'} type={t} maxLength={max} min={t==='number'?'0.01':undefined} max={t==='number'?'99999999.99':undefined} step={t==='number'?'0.01':undefined} value={values[k]??''} onChange={e=>change(k,e.target.value)}/>}</label>)}</div>
 <button disabled={busy||missing.length>0}>Guardar</button>{editing&&<button type="button" disabled={busy} onClick={onCancel}>Cancelar edición</button>}</form>
}
export function Tabla({tipo,rows,onEdit,onDelete,busy}){
 const display=(r,k)=>k==='productorId'?`${r.productor} (#${r.productorId})`:k==='sectorId'?`${r.sector} — ${r.municipio}`:k==='parcelaId'?`#${r.parcelaId} — ${r.productor} · ${r.cultivo} · ${r.sector}`:r[k]??'—';
 return <div className="scroll" tabIndex="0" role="region" aria-label={'Tabla de '+tipo}><table><caption>Registros de {tipo}</caption><thead><tr><th scope="col">ID</th>{definitions[tipo].map(([k,l])=><th key={k} scope="col">{l}</th>)}<th scope="col">Acciones</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.id}</td>{definitions[tipo].map(([k])=><td key={k}>{display(r,k)}</td>)}<td><button disabled={busy} aria-label={'Editar '+singular[tipo]+' '+r.id} onClick={()=>onEdit(r)}>Editar</button> <button disabled={busy} aria-label={'Eliminar '+singular[tipo]+' '+r.id} onClick={()=>onDelete(r)}>Eliminar</button></td></tr>)}</tbody></table></div>
}
export function Clima(){const [msg,setMsg]=useState('Cargando clima…'),[lluvia,setLluvia]=useState(null);useEffect(()=>{let active=true;fetch('https://api.open-meteo.com/v1/forecast?latitude=19.85&longitude=-71.65&current_weather=true&daily=precipitation_sum&timezone=America%2FSanto_Domingo&forecast_days=1').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(!active)return;if(!d.current_weather)throw Error();setMsg(`${d.current_weather.temperature} °C · Viento ${d.current_weather.windspeed} km/h`);setLluvia(d.daily?.precipitation_sum?.[0]??null);}).catch(()=>{if(active){setMsg('Clima no disponible');setLluvia(null);}});return ()=>{active=false};},[]);return <section className="informacion clima"><h2>Clima de Monte Cristi</h2><Mensaje>{msg}</Mensaje>{lluvia!==null&&<p><strong>Precipitación prevista hoy:</strong> {lluvia} mm</p>}<small>Fuente: Open-Meteo. Información orientativa; no se convierte automáticamente en abastecimiento.</small></section>}
