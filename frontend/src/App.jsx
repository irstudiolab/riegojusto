import {useState,useEffect} from 'react';
import './index.css';
import {Disponibilidad,ComoFunciona} from './components/Agua';
import {Login,Registro,authRequest} from './components/Auth';
const api='/api';
async function request(path,method='GET',body){const r=await fetch(api+path,{method,headers:{'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});const data=await r.json().catch(()=>({error:'La API no está disponible. Verifica el servidor.'}));if(!r.ok||data.error)throw Error(data.error||'Error de conexión');return data;}
import {Mensaje,Formulario,Tabla,Clima} from './components/Interfaz';
const titulos={productores:"Productores agrícolas",sectores:"Sectores de riego",parcelas:"Parcelas agrícolas",turnos:"Turnos de riego"};
function Modulo({tipo,rows,data,reload,usuario}){const [editing,setEditing]=useState(null),[version,setVersion]=useState(0),[busy,setBusy]=useState(false),[msg,setMsg]=useState(''),[error,setError]=useState(false);async function act(method,id,body){setBusy(true);setError(false);try{await request('/'+tipo+(id?'/'+id:''),method,body);setEditing(null);setVersion(v=>v+1);const refreshed=await reload();setMsg(refreshed?'Operación completada':'Operación guardada. No se pudieron recargar los datos.');}catch(e){setError(true);setMsg(e.message)}finally{setBusy(false)}}return <section id={tipo} className="informacion modulo"><h1>{titulos[tipo]}</h1>{usuario?<Formulario key={version+'-'+(editing?.id||0)} tipo={tipo} data={data} editing={editing} busy={busy} onCancel={()=>setEditing(null)} onSave={v=>act(editing?'PATCH':'POST',editing?.id,v)}/>:<p className="nota"><a href="#/login">Inicia sesión</a> para modificar registros.</p>}<Mensaje error={error}>{msg}</Mensaje>{rows.length?<Tabla tipo={tipo} rows={rows} busy={busy||!usuario} onEdit={setEditing} onDelete={r=>{if(confirm('¿Eliminar registro '+r.id+'?'))act('DELETE',r.id)}}/>:<p>No hay registros.</p>}</section>}
import {Cabecera,Pie,Inicio,Acerca,Contactos} from './components/Original';
const ruta=()=>window.location.hash.startsWith('#/')?window.location.hash.slice(2):'';
export default function App(){
 const [pagina,setPagina]=useState(ruta),[data,setData]=useState({productores:[],sectores:[],parcelas:[],turnos:[]}),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const [usuario,setUsuario]=useState(null);
 useEffect(()=>{authRequest('me').then(d=>setUsuario(d.usuario)).catch(()=>setUsuario(null));},[]);
 async function logout(){try{await authRequest('logout','POST',{});setUsuario(null);window.location.hash='#/';}catch(e){alert(e.message);}}
 async function reload(){try{const [productores,sectores,parcelas,turnos]=await Promise.all(['productores','sectores','parcelas','turnos'].map(r=>request('/'+r)));setData({productores,sectores,parcelas,turnos});setError('');return true}catch(e){setError(e.message);return false}finally{setLoading(false)}}
 useEffect(()=>{reload();const fn=()=>{if(window.location.hash.startsWith('#/')||!window.location.hash)setPagina(ruta())};window.addEventListener('hashchange',fn);return ()=>window.removeEventListener('hashchange',fn)},[]);
 useEffect(()=>{window.scrollTo(0,0)},[pagina]);
 const modulo=(tipo)=><>{loading?<section><Mensaje>Cargando datos…</Mensaje></section>:error?<section><Mensaje error>{error}</Mensaje><button className="boton boton-principal" onClick={reload}>Reintentar</button></section>:<Modulo key={tipo} tipo={tipo} rows={data[tipo]} data={data} reload={reload} usuario={usuario}/>}</>;
 let contenido;
 switch(pagina){
 case 'parcela':contenido=<><section className="informacion"><h1>Registro de parcelas</h1><p>Registra primero al productor y el sector de riego, luego vincúlalos a la parcela. Usa únicamente datos ficticios en esta demostración académica.</p></section>{modulo('productores')}{modulo('sectores')}{modulo('parcelas')}</>;break;
 case 'turnos':contenido=modulo('turnos');break;
 case 'solicitud':contenido=<><section className="informacion"><h1>Solicitar riego</h1><p>En esta versión académica no hay flujo independiente de solicitudes. La junta registra el turno manualmente desde el módulo de turnos.</p><a className="boton boton-principal" href="#/turnos">Ir a turnos de riego</a> <a className="boton boton-secundario" href="#/parcela">Registrar parcela</a></section></>;break;
 case 'disponibilidad':contenido=<Disponibilidad usuario={usuario}/>;break;
 case 'como-funciona':contenido=<ComoFunciona/>;break;
 case 'acerca':contenido=<Acerca/>;break;case 'contactos':contenido=<Contactos/>;break;case 'login':contenido=<Login onLogin={setUsuario}/>;break;case 'registro':contenido=<Registro/>;break;
 default:contenido=<Inicio data={data} loading={loading} error={error} reload={reload}/>;
 }
 return <><a className="skip" href="#contenido">Saltar al contenido</a><Cabecera pagina={pagina} usuario={usuario} onLogout={logout}/><main id="contenido" tabIndex={-1}>{contenido}</main><Pie/></>;
}
