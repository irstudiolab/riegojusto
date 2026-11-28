import {useState,useEffect} from 'react';
import {Mensaje} from './Interfaz';
export function Cabecera({pagina}){const [abierto,setAbierto]=useState(false),[servicios,setServicios]=useState(false);useEffect(()=>{setAbierto(false);setServicios(false)},[pagina]);return (<header>
        <div className="barra-superior">

            <a href="#/" className="logo">
                <img src="/imagenes/logo-riegojusto.png" alt="RiegoJusto, tecnología para el agro" />
            </a>

            <div className="acciones">
                <a href="#/login" className="enlace-sesion">Iniciar sesión</a>
                <a href="#/registro" className="boton boton-principal">Regístrate</a>
                <button type="button" className="boton-menu" aria-label="Menú principal" aria-expanded={abierto} aria-controls="navegacion" onClick={()=>setAbierto(v=>!v)}>&#9776;</button>
            </div>

            

            <nav id="navegacion" className={abierto ? "nav-abierto" : ""} aria-label="Navegación principal">
                <ul className="menu">
                    <li className="servicios">
                        <button type="button" className="titulo-servicios" aria-expanded={servicios} onClick={()=>setServicios(v=>!v)}>Servicios</button>
                        <ul className={"submenu"+(servicios?" submenu-abierto":"")}>
                            <li><a href="#/parcela">Registrar parcela</a></li>
                            <li><a href="#/solicitud">Solicitar riego</a></li>
                        </ul>
                    </li>
                    <li><a href="#/turnos">Turnos</a></li>
                    <li><a href="#/disponibilidad">Disponibilidad</a></li>
                    <li><a href="#/acerca">Acerca</a></li>
                    <li><a href="#/contactos">Contactos</a></li>
                </ul>
            </nav>

        </div>
    </header>);}
export function Pie(){return (<footer>
        <div className="footer-contenido">

            <div className="footer-marca">
                <p className="footer-nombre">RiegoJusto</p>
                <p>Tecnología para el agro</p>
                <p>Región Cibao Noroeste, República Dominicana</p>
            </div>

            <div className="footer-columna">
                <p className="footer-titulo">Plataforma</p>
                <ul>
                    <li><a href="#/turnos">Turnos</a></li>
                    <li><a href="#/disponibilidad">Disponibilidad</a></li>
                    <li><a href="#/acerca">Acerca</a></li>
                    <li><a href="#/contactos">Contactos</a></li>
                </ul>
            </div>

            <div className="footer-columna">
                <p className="footer-titulo">Contacto</p>
                <ul>
                    <li>Junta de regantes: contacto pendiente</li>
                    <li>Correo de soporte: pendiente</li>
                </ul>
            </div>

        </div>

        <p className="footer-base">
            &copy; 2026 RiegoJusto · Proyecto académico, Universidad Autónoma de Santo Domingo
        </p>
    </footer>);}
export function Calendario({datos,loading,error,reload}){return <section id="turnos" className="informacion"><h2>Calendario público de turnos</h2><p className="destacado">Disponibilidad de agua: sin medición registrada.</p>{loading?<Mensaje>Cargando turnos…</Mensaje>:error?<><Mensaje error>{error}</Mensaje><button className="boton boton-principal" onClick={reload}>Reintentar</button></>:datos.length?<div className="tabla-scroll" tabIndex={0} role="region" aria-label="Calendario público"><table><caption>Calendario público del sector, por código de parcela</caption><thead><tr><th scope="col">Parcela</th><th scope="col">Fecha</th><th scope="col">Estado</th></tr></thead><tbody>{[...datos].sort((a,b)=>a.fecha.localeCompare(b.fecha)).map(t=><tr key={t.id}><td>{String(t.parcelaId).padStart(3,'0')}</td><td>{t.fecha}</td><td><span className={'estado estado-'+t.estado}>{t.estado}</span></td></tr>)}</tbody></table></div>:<p>No hay turnos registrados.</p>}<a href="#/turnos" className="enlace-mas">Ver calendario completo →</a></section>}
export function Inicio({data,loading,error,reload}){return <>

        <section id="inicio" className="presentacion">
            <div className="contenido-hero">
                <div className="texto-hero">

                    <span className="etiqueta-region">Región Cibao Noroeste · República Dominicana</span>

                    <h1>¿Quién recibe agua primero cuando no alcanza para todos?</h1>

                    <p className="entrada">
                        RiegoJusto ordena los turnos de riego con criterios registrados
                        y públicos. Cada productor puede ver cuándo le toca y por qué.
                    </p>

                    <div className="hero-botones">
                        <a href="#/turnos" className="boton boton-principal">Ver turnos del sector</a>
                        <a href="#/acerca" className="boton boton-secundario">Cómo se decide</a>
                    </div>

                </div>
            </div>
        </section>

        <section id="problema" className="informacion">
            <h2>Lo que pasa cuando baja el agua</h2>

            <p>
                Los productores de plátano del Cibao Noroeste comparten la misma
                infraestructura de riego. Mientras hay agua suficiente, nadie discute.
                Cuando escasea, empiezan las llamadas.
            </p>

            <p>
                El turno se acuerda por teléfono, sin registro y sin criterios medidos.
                Una parcela puede ser más extensa. Otra puede estar en fase crítica del
                cultivo. Otro productor pudo haber regado dos días antes. Nada de eso
                queda anotado, así que después nadie puede comprobar si el reparto fue justo.
            </p>

            <p className="destacado">
                El resultado: conflictos entre vecinos, cosechas perdidas y agua desperdiciada.
            </p>
        </section>

        <Calendario datos={data.turnos} loading={loading} error={error} reload={reload} />

        <section id="plataforma">
            <h2>Lo que puedes hacer</h2>

            <div className="contenedor-funciones">

                <section className="funcion">
                    <h3>Registrar tu parcela</h3>
                    <p>
                        Productor, extensión y tipo de cultivo quedan
                        registrados una sola vez.
                    </p>
                </section>

                <section className="funcion">
                    <h3>Solicitar riego</h3>
                    <p>
                        Consulta el módulo de riego. En esta versión académica, la junta registra los turnos manualmente.
                    </p>
                </section>

                <section className="funcion">
                    <h3>Consultar tu turno</h3>
                    <p>
                        Consulta cuándo te toca y la justificación registrada para tu turno.
                    </p>
                </section>

                <section className="funcion">
                    <h3>Recibir avisos</h3>
                    <p>
                        Funcionalidad prevista: alertas de escasez, cambios de turno o mantenimiento del canal de riego.
                    </p>
                </section>

            </div>
        </section>

        <section id="criterios" className="informacion">
            <h2>Cómo se decide un turno</h2>

            <p>
                La junta de regantes acuerda criterios que cualquiera puede consultar. En esta versión, la asignación es manual y se registra su justificación.
            </p>

            <div className="tabla-scroll">
                <table>
                    <caption>Criterios que determinan la prioridad de riego</caption>
                    <thead>
                        <tr>
                            <th>Criterio</th>
                            <th>Por qué pesa</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Fase del cultivo</td>
                            <td>Un plátano en llenado de fruto sufre daño irreversible</td>
                        </tr>
                        <tr>
                            <td>Extensión de la parcela</td>
                            <td>La necesidad real de agua crece con el área sembrada</td>
                        </tr>
                        <tr>
                            <td>Consumo reciente</td>
                            <td>Quien ya regó cede el turno a quien lleva más tiempo esperando</td>
                        </tr>
                        <tr>
                            <td>Días desde el último turno</td>
                            <td>Evita que una parcela quede rezagada de forma indefinida</td>
                        </tr>
                        <tr>
                            <td>Lluvia reciente</td>
                            <td>Regar cuando ya llovió desperdicia un recurso escaso</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <p className="nota">
                Los pesos de cada criterio los define la asamblea de productores, no el sistema. El cálculo automático está previsto; esta versión guarda la justificación del turno.
            </p>

            <a href="#/acerca" className="enlace-mas">Ver todos los criterios &rarr;</a>
        </section>

        <section id="usuarios">
            <h2>Para quién lo estamos construyendo</h2>

            <ul>
                <li>
                    <strong>Productores agrícolas.</strong>
                    Consultan su turno, solicitan riego y entienden por qué les tocó esa posición.
                </li>
                <li>
                    <strong>Coordinadores de juntas de regantes.</strong>
                    Publican el agua disponible, validan solicitudes y generan el calendario.
                </li>
                <li>
                    <strong>Técnicos de campo.</strong>
                    Revisan el plan de riego del día, operan compuertas y reportan averías.
                </li>
                <li>
                    <strong>Comunidad e instituciones.</strong>
                    Consultan reglas y resultados sin necesidad de cuenta.
                </li>
            </ul>
        </section>

    </>}
export function Login(){return <>

        <section>
            <h1>Iniciar sesión</h1>

            <p>Entra para consultar tu turno y gestionar tus solicitudes de riego.</p>

            <p className="nota" role="status">Autenticación no implementada en esta versión académica. No introduzcas datos personales.</p><form><fieldset disabled>
                <label htmlFor="correo-sesion">Correo electrónico</label>
                <input type="email" id="correo-sesion" name="correo" placeholder="nombre@correo.com" required />

                <label htmlFor="clave-sesion">Contraseña</label>
                <input type="password" id="clave-sesion" name="clave" placeholder="Tu contraseña" required />

                <p><button className="boton boton-principal" type="button">Entrar</button></p>
            </fieldset></form>

            <p className="nota">
                ¿No tienes cuenta? <a href="#/registro">Regístrate</a>.
            </p>
        </section>

    </>}
export function Registro(){return <>

        <section>
            <h1>Crear una cuenta</h1>

            <p>
                Con una cuenta puedes registrar tu parcela, solicitar riego y
                consultar por qué te tocó el turno que te tocó.
            </p>

            <p className="nota" role="status">Autenticación no implementada en esta versión académica. No introduzcas datos personales.</p><form><fieldset disabled>
                <label htmlFor="nombre">Nombre y apellido</label>
                <input type="text" id="nombre" name="nombre" placeholder="Ramón Pérez" required />

                <label htmlFor="cedula">Cédula</label>
                <input type="text" id="cedula" name="cedula" placeholder="000-0000000-0" required />

                <label htmlFor="telefono">Teléfono</label>
                <input type="tel" id="telefono" name="telefono" placeholder="809-000-0000" required />

                <label htmlFor="correo">Correo electrónico</label>
                <input type="email" id="correo" name="correo" placeholder="nombre@correo.com" required />

                <label htmlFor="junta">Junta de regantes</label>
                <input type="text" id="junta" name="junta" placeholder="Sector o junta a la que pertenece" required />

                <label htmlFor="clave">Contraseña</label>
                <input type="password" id="clave" name="clave" placeholder="Mínimo 8 caracteres" minLength="8" required />

                <p><button className="boton boton-principal" type="button">Crear cuenta</button></p>
            </fieldset></form>

            <p className="nota">
                ¿Ya tienes cuenta? <a href="#/login">Inicia sesión</a>.
            </p>
        </section>

    </>}
export function Contactos(){return <>

        <section className="en-construccion">
            <h1>Contactos</h1>
            <p className="aviso">Sección en desarrollo</p>
            <p>Aquí estarán los teléfonos y horarios de la junta de regantes de cada sector, el correo de soporte de la plataforma y la vía para reportar una avería en el canal o en una compuerta.</p>
            <p><a href="#/" className="boton boton-principal">Volver al inicio</a></p>
        </section>

    </>}
export function Acerca(){return <><section><h1>Acerca de RiegoJusto</h1><p>Plataforma académica para registrar parcelas y consultar turnos de riego con criterios transparentes.</p></section><section id="criterios" className="informacion">
            <h2>Cómo se decide un turno</h2>

            <p>
                La junta de regantes acuerda criterios que cualquiera puede consultar. En esta versión, la asignación es manual y se registra su justificación.
            </p>

            <div className="tabla-scroll">
                <table>
                    <caption>Criterios que determinan la prioridad de riego</caption>
                    <thead>
                        <tr>
                            <th>Criterio</th>
                            <th>Por qué pesa</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Fase del cultivo</td>
                            <td>Un plátano en llenado de fruto sufre daño irreversible</td>
                        </tr>
                        <tr>
                            <td>Extensión de la parcela</td>
                            <td>La necesidad real de agua crece con el área sembrada</td>
                        </tr>
                        <tr>
                            <td>Consumo reciente</td>
                            <td>Quien ya regó cede el turno a quien lleva más tiempo esperando</td>
                        </tr>
                        <tr>
                            <td>Días desde el último turno</td>
                            <td>Evita que una parcela quede rezagada de forma indefinida</td>
                        </tr>
                        <tr>
                            <td>Lluvia reciente</td>
                            <td>Regar cuando ya llovió desperdicia un recurso escaso</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <p className="nota">
                Los pesos de cada criterio los define la asamblea de productores, no el sistema. El cálculo automático está previsto; esta versión guarda la justificación del turno.
            </p>

            
        </section><section id="usuarios">
            <h2>Para quién lo estamos construyendo</h2>

            <ul>
                <li>
                    <strong>Productores agrícolas.</strong>
                    Consultan su turno, solicitan riego y entienden por qué les tocó esa posición.
                </li>
                <li>
                    <strong>Coordinadores de juntas de regantes.</strong>
                    Publican el agua disponible, validan solicitudes y generan el calendario.
                </li>
                <li>
                    <strong>Técnicos de campo.</strong>
                    Revisan el plan de riego del día, operan compuertas y reportan averías.
                </li>
                <li>
                    <strong>Comunidad e instituciones.</strong>
                    Consultan reglas y resultados sin necesidad de cuenta.
                </li>
            </ul>
        </section></>}
