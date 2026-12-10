/* Conexión con Ventryx (el sistema de Miguel): catálogo, stock, envíos, cuenta del cliente y pedidos.
   La empresa sale de la clave del sitio; los precios y el costo del envío los pone SIEMPRE el sistema, nunca la página. */

export const VENTRYX = {
  // En producción, la API real. Para probar en local contra un proxy: VITE_VENTRYX_API=http://localhost:8787 npm run dev
  api: import.meta.env.VITE_VENTRYX_API || 'https://api.ventryx.fun',
  // Clave de uso SITIO de la empresa 17 (pública: solo sirve desde el dominio cargado en el panel).
  clave: 'vx_sitio_hsypmyu2upznb8esxaqu49wc',
};
const GOOGLE_ID = '327977988505-ofgrou9mfla8p1jge60jh2ju5ub7soin.apps.googleusercontent.com';
const TURNSTILE_KEY = '0x4AAAAAAGoJBz68iKQvZ2Eb';
const CLAVE_SESION = 'mo-sesion';

/* ── Sesión del cliente (token + renovación) ─────────────────────────── */
let sesion = {};
try {
  sesion = JSON.parse(localStorage.getItem(CLAVE_SESION) || '{}') || {};
} catch {
  sesion = {};
}
const oyentes = new Set();
export const haySesion = () => !!sesion.token;
export function guardarSesion(s) {
  sesion = s || {};
  try {
    s ? localStorage.setItem(CLAVE_SESION, JSON.stringify(s)) : localStorage.removeItem(CLAVE_SESION);
  } catch {
    /* modo privado: la sesión dura lo que la pestaña */
  }
  oyentes.forEach((f) => f());
}
export const alCambiarSesion = (f) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};

/* ── Pedido a la API ─────────────────────────────────────────────────── */
export async function vx(ruta, opciones = {}, reintento = true) {
  // Las rutas /sitio/* solo aceptan el encabezado x-clave-sitio (CORS): ni Content-Type ni Authorization.
  const publica = ruta.startsWith('/sitio/');
  const headers = { 'x-clave-sitio': VENTRYX.clave, ...(opciones.headers || {}) };
  if (opciones.body) headers['Content-Type'] = 'application/json';
  if (sesion.token && !publica) headers.Authorization = 'Bearer ' + sesion.token;
  let r;
  try {
    r = await fetch(VENTRYX.api + ruta, { ...opciones, headers });
  } catch {
    throw new Error('No pudimos conectar. Revisá tu conexión y probá de nuevo.');
  }
  if (r.status === 401 && sesion.tokenRenovacion && reintento) {
    // El token venció: se renueva una vez y se repite el pedido.
    const n = await fetch(VENTRYX.api + '/clientes/renovar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-clave-sitio': VENTRYX.clave },
      body: JSON.stringify({ tokenRenovacion: sesion.tokenRenovacion }),
    })
      .then((x) => (x.ok ? x.json() : null))
      .catch(() => null);
    if (n?.token) {
      guardarSesion({ token: n.token, tokenRenovacion: n.tokenRenovacion });
      return vx(ruta, opciones, false);
    }
    guardarSesion(null);
  }
  const datos = r.status === 204 ? {} : await r.json().catch(() => ({}));
  if (!r.ok) {
    const m = Array.isArray(datos.message) ? datos.message[0] : datos.message;
    throw Object.assign(new Error(m || 'No pudimos conectar con el sistema.'), { status: r.status });
  }
  return datos;
}

const post = (ruta, cuerpo) => vx(ruta, { method: 'POST', body: JSON.stringify(cuerpo) });

/* ── Catálogo: precio y stock de cada libro, por su id ───────────────── */
export async function cargarCatalogo() {
  const d = await vx('/sitio/productos?limite=48');
  const porId = {};
  for (const p of d.items || []) {
    porId[p.id] = {
      codigoProducto: p.codigoProducto || null,
      precio: Number(p.precio) || 0,
      stock: typeof p.stock === 'number' ? p.stock : null,
      // Sin código de Inventario el sistema no puede preciarlo: no se pide.
      sinStock: !!p.sinStock || !p.codigoProducto,
    };
  }
  return porId;
}

/* ── Envíos por correo ───────────────────────────────────────────────── */
export const opcionesEnvio = () => vx('/pedidos-web/envios');
export const cotizarEnvio = (codigoPostal, unidades) => post('/pedidos-web/envios/cotizar', { codigoPostal, unidades });
export const sucursales = (provincia) => vx('/pedidos-web/envios/sucursales?provincia=' + encodeURIComponent(provincia));

/* ── Cuenta del cliente ──────────────────────────────────────────────── */
export const miPerfil = () => vx('/clientes/yo');
export const correoConfirmado = (p) => !!(p && (p.correoVerificadoEn || p.confirmacionNoRequerida));
export async function ingresar({ nueva, nombre, correo, telefono, contrasena }) {
  guardarSesion(null);
  const s = await post(nueva ? '/clientes/registrar' : '/clientes/iniciar-sesion', nueva ? { nombre, correo, telefono, contrasena } : { correo, contrasena });
  guardarSesion({ token: s.token, tokenRenovacion: s.tokenRenovacion });
}
export async function ingresarConGoogle(credencial) {
  const s = await post('/clientes/google', { credencial });
  guardarSesion({ token: s.token, tokenRenovacion: s.tokenRenovacion });
}
export async function salir() {
  const t = sesion.tokenRenovacion;
  guardarSesion(null);
  if (t) post('/clientes/cerrar-sesion', { tokenRenovacion: t }).catch(() => {});
}
export const olvideContrasena = async (correo) => post('/clientes/olvide-contrasena', { correo, tokenTurnstile: await tokenHumano() });
export const reenviarConfirmacion = async (correo) => post('/clientes/reenviar-verificacion', { correo, tokenTurnstile: await tokenHumano() });
export const verificarCorreo = (token) => post('/clientes/verificar-correo', { token });
export const restablecerContrasena = (token, contrasena) => post('/clientes/restablecer-contrasena', { token, contrasena });

/* ── Pedidos ─────────────────────────────────────────────────────────── */
export const enviarPedido = async (pedido) => post('/pedidos-web', { ...pedido, tokenTurnstile: await tokenHumano() });
export const misPedidos = () => vx('/pedidos-web/mios');
/** «Mis datos»: nombre, WhatsApp y dirección van a su ficha de cliente; condición frente al IVA y CUIT/DNI, aparte. */
export const guardarMisDatos = (d) => vx('/clientes/yo', { method: 'PATCH', body: JSON.stringify(d) });
export const guardarDatosFiscales = (d) => vx('/clientes/yo/datos-fiscales', { method: 'PATCH', body: JSON.stringify(d) });

/* ── Cloudflare Turnstile ("no soy un robot"): casi siempre pasa solo ── */
let turnstileListo;
export function tokenHumano() {
  return new Promise((resolver) => {
    const caja = document.createElement('div');
    caja.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999';
    document.body.append(caja);
    const fin = (t) => {
      clearTimeout(corte);
      caja.remove();
      resolver(t);
    };
    const corte = setTimeout(() => fin(undefined), 60000);
    turnstileListo =
      turnstileListo ||
      new Promise((ok, mal) => {
        const s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.onload = ok;
        s.onerror = mal;
        document.head.append(s);
      });
    turnstileListo
      .then(() =>
        window.turnstile.render(caja, {
          sitekey: TURNSTILE_KEY,
          appearance: 'interaction-only',
          callback: fin,
          'error-callback': () => fin(undefined),
          'timeout-callback': () => fin(undefined),
        }),
      )
      .catch(() => fin(undefined));
  });
}

/* ── "Continuar con Google" (Google Identity Services) ───────────────── */
let cargandoGoogle = null;
const hayGoogle = () => !!window.google?.accounts?.id;
const cargarGoogle = () =>
  hayGoogle()
    ? Promise.resolve()
    : (cargandoGoogle ||= new Promise((ok, no) => {
        document.querySelectorAll('script[src*="accounts.google.com/gsi/client"]').forEach((x) => x.remove());
        const s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client';
        s.async = true;
        s.onload = () => {
          cargandoGoogle = null;
          hayGoogle() ? ok() : no();
        };
        s.onerror = () => {
          cargandoGoogle = null;
          no();
        };
        document.head.appendChild(s);
      }));

/** Dibuja el botón de Google en `caja`. Devuelve false si Google no está disponible (queda el ingreso con correo). */
export async function botonGoogle(caja, alIngresar, alFallar, alEmpezar = () => {}) {
  try {
    await cargarGoogle();
    window.google.accounts.id.initialize({
      client_id: GOOGLE_ID,
      callback: async (r) => {
        alEmpezar();
        try {
          await ingresarConGoogle(r.credential);
          alIngresar();
        } catch (e) {
          alFallar(e.message);
        }
      },
    });
    window.google.accounts.id.renderButton(caja, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: 'es', width: Math.min(320, caja.clientWidth || 320) });
    return true;
  } catch {
    return false;
  }
}
