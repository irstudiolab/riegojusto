import {useState} from 'react';
import {Mensaje} from './Interfaz';
export async function authRequest(path, method='GET', body) {
    const response = await fetch('/api/auth/'+path, {
        method, credentials:'same-origin', headers:{'Content-Type':'application/json'},
        ...(body !== undefined ? {body:JSON.stringify(body)} : {})
    });
    const data = await response.json().catch(()=>({error:'La API no está disponible.'}));
    if (!response.ok || data.error) throw new Error(data.error || 'Error de conexión');
    return data;
}
export function Login({onLogin}) {
    const [busy,setBusy] = useState(false), [error,setError] = useState('');
    async function submit(e) {
        e.preventDefault(); const form=e.currentTarget;
        const data=Object.fromEntries(new FormData(form));
        setBusy(true);setError('');
        try {const result=await authRequest('login','POST',data);form.reset();onLogin(result.usuario);window.location.hash='#/';}
        catch(e){setError(e.message);}finally{setBusy(false);}
    }
    return <section>
        <h1>Iniciar sesión</h1>
        <p>Entra para consultar y gestionar los registros de riego.</p>
        <p className="nota">Demostración académica. Utiliza únicamente cuentas y datos ficticios.</p>
        <form onSubmit={submit}>
            <fieldset disabled={busy}>
                <label htmlFor="correo-sesion">Correo electrónico</label>
                <input type="email" id="correo-sesion" name="correo" placeholder="nombre@correo.com" autoComplete="username" maxLength={254} required />
                <label htmlFor="clave-sesion">Contraseña</label>
                <input type="password" id="clave-sesion" name="clave" placeholder="Tu contraseña" autoComplete="current-password" minLength={8} maxLength={128} required />
                <p><button className="boton boton-principal" type="submit">{busy?'Entrando…':'Entrar'}</button></p>
            </fieldset>
        </form>
        {error&&<Mensaje error>{error}</Mensaje>}
        <p className="nota">¿No tienes cuenta? <a href="#/registro">Regístrate</a>.</p>
    </section>;
}
export function Registro() {
    const [busy,setBusy] = useState(false), [error,setError] = useState(''), [msg,setMsg]=useState('');
    async function submit(e) {
        e.preventDefault(); const form=e.currentTarget;
        const data=Object.fromEntries(new FormData(form));
        setBusy(true);setError('');setMsg('');
        try {const result=await authRequest('registro','POST',data);form.reset();setMsg(result.mensaje);}
        catch(e){setError(e.message);}finally{setBusy(false);}
    }
    return <section>
        <h1>Crear una cuenta</h1>
        <p>Con una cuenta puedes registrar parcelas y gestionar turnos de riego.</p>
        <p className="nota">Demostración académica. No introduzcas datos personales reales.</p>
        <form onSubmit={submit}>
            <fieldset disabled={busy}>
                <label htmlFor="nombre">Nombre y apellido</label>
                <input type="text" id="nombre" name="nombre" placeholder="Ramón Pérez" maxLength={150} autoComplete="name" required />
                <label htmlFor="cedula">Cédula</label>
                <input type="text" id="cedula" name="cedula" placeholder="000-0000000-0" pattern="[0-9]{3}-[0-9]{7}-[0-9]" title="Formato: 000-0000000-0" maxLength={13} required />
                <label htmlFor="telefono">Teléfono</label>
                <input type="tel" id="telefono" name="telefono" placeholder="809-000-0000" pattern="[0-9]{3}-[0-9]{3}-[0-9]{4}" title="Formato: 809-000-0000" maxLength={12} required />
                <label htmlFor="correo">Correo electrónico</label>
                <input type="email" id="correo" name="correo" placeholder="nombre@correo.com" maxLength={254} autoComplete="email" required />
                <label htmlFor="junta">Junta de regantes</label>
                <input type="text" id="junta" name="junta" placeholder="Sector o junta a la que pertenece" maxLength={150} required />
                <label htmlFor="clave">Contraseña</label>
                <input type="password" id="clave" name="clave" placeholder="Mínimo 8 caracteres" minLength={8} maxLength={128} autoComplete="new-password" required />
                <p><button className="boton boton-principal" type="submit">{busy?'Creando…':'Crear cuenta'}</button></p>
            </fieldset>
        </form>
        {error&&<Mensaje error>{error}</Mensaje>}
        {msg&&<><Mensaje>{msg}</Mensaje><p><a href="#/login" className="boton boton-principal">Iniciar sesión</a></p></>}
        <p className="nota">¿Ya tienes cuenta? <a href="#/login">Inicia sesión</a>.</p>
    </section>;
}
