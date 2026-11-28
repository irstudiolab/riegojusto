const { randomBytes, createHash, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const deriveRaw = promisify(scrypt);
const derive = (clave,salt,len) => deriveRaw(clave,salt,len,{N:32768,r:8,p:3,maxmem:64*1024*1024});
const { sql, connect } = require('./db');
const COOKIE = 'rj_session';
const HOURS = 8;
const opts = () => ({ httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/' });
const hashToken = token => createHash('sha256').update(token).digest();
const bounded = (v, n) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= n;
const emailOK = v => bounded(v, 254) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const passwordOK = v => typeof v === 'string' && v.length >= 8 && v.length <= 128;
async function hashPassword(clave) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${(await derive(clave, salt, 64)).toString('hex')}`;
}
async function verifyPassword(clave, hash) {
  if (!passwordOK(clave) || !/^[0-9a-f]{32}:[0-9a-f]{128}$/.test(hash || '')) return false;
  const [salt, expected] = hash.split(':');
  return timingSafeEqual(await derive(clave, salt, 64), Buffer.from(expected, 'hex'));
}
const dummy = '0'.repeat(32) + ':' + '0'.repeat(128);
function tokenFrom(q) {
  const raw = (q.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith(COOKIE + '='));
  const token = raw?.slice(COOKIE.length + 1);
  return /^[a-f0-9]{64}$/.test(token || '') ? token : null;
}
async function session(q) {
  const token = tokenFrom(q);
  if (!token) return null;
  const pool = await connect();
  const result = await pool.request().input('hash', sql.Binary(32), hashToken(token)).query(`
    SELECT u.id, u.nombre, u.correo, u.rol FROM dbo.Sesiones s
    JOIN dbo.Usuarios u ON u.id = s.usuarioId
    WHERE s.tokenHash = @hash AND s.expira > SYSUTCDATETIME()`);
  return result.recordset[0] || null;
}
async function revoke(q, pool) {
  const token = tokenFrom(q);
  if (token) await pool.request().input('hash', sql.Binary(32), hashToken(token)).query('DELETE FROM dbo.Sesiones WHERE tokenHash=@hash');
}
// Límite sencillo por IP para el prototipo; no confiar en encabezados de proxy enviados por clientes.
const attempts = new Map();
function limit(q, r, next) {
  const now = Date.now(), key = q.path + ':' + q.ip;
  if (attempts.size >= 10000) for (const [k,v] of attempts) if (v.until <= now) attempts.delete(k);
  let a = attempts.get(key);
  if (!a || a.until <= now) {
    if (!a && attempts.size >= 10000) return r.status(429).json({error:'Demasiados intentos. Intenta más tarde.'});
    a = { count: 0, until: now + 600000 }; attempts.set(key,a);
  }
  if (++a.count > 30) return r.status(429).json({error:'Demasiados intentos. Intenta más tarde.'});
  next();
}
function sameSite(q,r,next) {
  if (q.headers['sec-fetch-site'] === 'cross-site') return r.status(403).json({error:'Solicitud de otro sitio no permitida'});
  next();
}
function jsonOnly(q,r,next) {
  if (!q.is('application/json')) return r.status(415).json({error:'Se requiere application/json'});
  next();
}
function mountAuth(app) {
  app.use('/api/auth', (q,r,next) => {r.set('Cache-Control','no-store'); next();}, sameSite);
  app.post('/api/auth/registro', limit, jsonOnly, async (q,r) => {
    const {nombre,cedula,telefono,correo,junta,clave} = q.body || {};
    if (!bounded(nombre,150) || typeof cedula !== 'string' || !/^\d{3}-\d{7}-\d$/.test(cedula) || typeof telefono !== 'string' || !/^\d{3}-\d{3}-\d{4}$/.test(telefono) || !emailOK(correo) || !bounded(junta,150) || !passwordOK(clave))
      return r.status(400).json({error:'Completa los campos con el formato requerido y una contraseña de 8 a 128 caracteres.'});
    const pool = await connect();
    try {
      await pool.request().input('nombre',sql.NVarChar(150),nombre.trim()).input('cedula',sql.VarChar(13),cedula)
        .input('telefono',sql.VarChar(12),telefono).input('correo',sql.NVarChar(254),correo.trim().toLowerCase())
        .input('junta',sql.NVarChar(150),junta.trim()).input('hash',sql.VarChar(161),await hashPassword(clave))
        .query('INSERT INTO dbo.Usuarios (nombre,cedula,telefono,correo,junta,claveHash) VALUES (@nombre,@cedula,@telefono,@correo,@junta,@hash)');
      return r.status(201).json({mensaje:'Cuenta creada correctamente. Ya puedes iniciar sesión.'});
    } catch (e) {
      if ([2601,2627].includes(e.number)) return r.status(409).json({error:'Ya existe una cuenta con ese correo o cédula.'});
      throw e;
    }
  });
  app.post('/api/auth/login', limit, jsonOnly, async(q,r) => {
    const {correo,clave} = q.body || {};
    if (!emailOK(correo) || !passwordOK(clave)) return r.status(400).json({error:'Correo o contraseña inválidos.'});
    const pool = await connect();
    const result = await pool.request().input('correo',sql.NVarChar(254),correo.trim().toLowerCase()).query('SELECT id,nombre,correo,rol,claveHash FROM dbo.Usuarios WHERE correo=@correo');
    const u = result.recordset[0];
    const valid = await verifyPassword(clave, u?.claveHash || dummy);
    if (!u || !valid) return r.status(401).json({error:'Correo o contraseña incorrectos.'});
    await revoke(q,pool);
    await pool.request().query('DELETE FROM dbo.Sesiones WHERE expira <= SYSUTCDATETIME()');
    const token = randomBytes(32).toString('hex');
    await pool.request().input('hash',sql.Binary(32),hashToken(token)).input('id',sql.Int,u.id)
      .query(`INSERT INTO dbo.Sesiones(tokenHash,usuarioId,expira) VALUES(@hash,@id,DATEADD(hour,${HOURS},SYSUTCDATETIME()))`);
    r.cookie(COOKIE,token,{...opts(),maxAge:HOURS*3600000});
    return r.json({usuario:{id:u.id,nombre:u.nombre,correo:u.correo,rol:u.rol}});
  });
  app.get('/api/auth/me', async(q,r) => r.json({usuario:await session(q)}));
  app.post('/api/auth/logout', jsonOnly, async(q,r) => {
    if (tokenFrom(q)) await revoke(q,await connect());
    r.clearCookie(COOKIE,opts()); r.json({mensaje:'Sesión cerrada'});
  });
}
async function guardWrites(q,r,next) {
  if (['GET','HEAD','OPTIONS'].includes(q.method)) return next();
  if (q.headers['sec-fetch-site'] === 'cross-site') return r.status(403).json({error:'Solicitud de otro sitio no permitida'});
  if (!await session(q)) return r.status(401).json({error:'Debes iniciar sesión para modificar registros.'});
  next();
}
async function guardAdmin(q,r,next) {
  if (q.headers['sec-fetch-site'] === 'cross-site') return r.status(403).json({error:'Solicitud de otro sitio no permitida'});
  const usuario = await session(q);
  if (!usuario) return r.status(401).json({error:'Debes iniciar sesión.'});
  if (usuario.rol !== 'admin') return r.status(403).json({error:'Solo el administrador puede modificar los recursos hídricos.'});
  next();
}
module.exports = {mountAuth,guardWrites,guardAdmin,session,hashPassword,verifyPassword};
