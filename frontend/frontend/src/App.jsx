import {useState,useEffect} from 'react';
import './index.css';
const api='/api';
async function request(path,method='GET',body){const r=await fetch(api+path,{method,headers:{'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});const data=await r.json();if(!r.ok)throw Error(data.error||'Error de conexión');return data;}
import {Mensaje,Formulario,Tabla,Clima} from './components/Interfaz';
function Modulo({tipo,rows,parcelas,reload}){const [editing,setEditing]=useState(null),[version,setVersion]=useState(0),[busy,setBusy]=useState(false),[msg,setMsg]=useState(''),[error,setError]=useState(false);async function act(method,id,body){setBusy(true);setError(false);try{await request('/'+tipo+(id?'/'+id:''),method,body);setEditing(null);setVersion(v=>v+1);await reload();setMsg('Operación completada');}catch(e){setError(true);setMsg(e.message)}finally{setBusy(false)}}return <section id={tipo} className="informacion modulo"><h1>{tipo==='parcelas'?'Parcelas agrícolas':'Turnos de riego'}</h1><Formulario key={version+'-'+(editing?.id||0)} tipo={tipo} parcelas={parcelas} editing={editing} busy={busy} onCancel={()=>setEditing(null)} onSave={v=>act(editing?'PATCH':'POST',editing?.id,v)}/><Mensaje error={error}>{msg}</Mensaje>{rows.length?<Tabla tipo={tipo} rows={rows} busy={busy} onEdit={setEditing} onDelete={r=>{if(confirm('¿Eliminar registro '+r.id+'?'))act('DELETE',r.id)}}/>:<p>No hay registros.</p>}</section>}
import {Cabecera,Pie,Inicio,Acerca,Contactos,Login,Registro} from './components/Original';
const ruta=()=>window.location.hash.startsWith('#/')?window.location.hash.slice(2):'';
export default function App(){
 const [pagina,setPagina]=useState(ruta),[data,setData]=useState({parcelas:[],turnos:[]}),[loading,setLoading]=useState(true),[error,setError]=useState('');
 async function reload(){try{const [parcelas,turnos]=await Promise.all([request('/parcelas'),request('/turnos')]);setData({parcelas,turnos});setError('')}catch(e){setError(e.message)}finally{setLoading(false)}}
 useEffect(()=>{reload();const fn=()=>{if(window.location.hash.startsWith('#/')||!window.location.hash)setPagina(ruta())};window.addEventListener('hashchange',fn);return ()=>window.removeEventListener('hashchange',fn)},[]);
 useEffect(()=>{window.scrollTo(0,0)},[pagina]);
 const modulo=(tipo)=><>{loading?<section><Mensaje>Cargando datos…</Mensaje></section>:error?<section><Mensaje error>{error}</Mensaje><button className="boton boton-principal" onClick={reload}>Reintentar</button></section>:<Modulo key={tipo} tipo={tipo} rows={data[tipo]} parcelas={data.parcelas} reload={reload}/>}</>;
 let contenido;
 switch(pagina){
 case 'parcela':contenido=modulo('parcelas');break;
 case 'turnos':contenido=modulo('turnos');break;
 case 'solicitud':contenido=<><section className="informacion"><h1>Solicitar riego</h1><p>En esta versión académica no hay flujo independiente de solicitudes ni autenticación. La junta registra el turno manualmente desde el módulo de turnos.</p><a className="boton boton-principal" href="#/turnos">Ir a turnos de riego</a> <a className="boton boton-secundario" href="#/parcela">Registrar parcela</a></section></>;break;
 case 'disponibilidad':contenido=<><section className="informacion"><h1>Disponibilidad de agua</h1><p>No hay mediciones de agua del canal registradas. La información meteorológica es orientativa y no equivale a la disponibilidad de agua.</p></section><Clima/></>;break;
 case 'acerca':contenido=<Acerca/>;break;case 'contactos':contenido=<Contactos/>;break;case 'login':contenido=<Login/>;break;case 'registro':contenido=<Registro/>;break;
 default:contenido=<Inicio data={data} loading={loading} error={error} reload={reload}/>;
 }
 return <><a className="skip" href="#contenido">Saltar al contenido</a><Cabecera pagina={pagina}/><main id="contenido" tabIndex={-1}>{contenido}</main><Pie/></>;
}
