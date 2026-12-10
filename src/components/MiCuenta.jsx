import { useEffect, useState } from 'react';
import { plata } from '../data/libros';
import { correoConfirmado, misPedidos, restablecerContrasena, salir } from '../ventryx';
import { Acceso } from './Acceso';

const ESTADO = {
  NUEVO: ['Recibido', 'e-nuevo'],
  ATENDIDO: ['Confirmado', 'e-conf'],
  REMITIDO: ['Preparado', 'e-conf'],
  FACTURADO: ['Facturado', 'e-ok'],
  RECHAZADO: ['Rechazado', 'e-mal'],
};
const ENVIO = { SUCURSAL: 'Envío a sucursal', DOMICILIO: 'Envío a domicilio', RETIRO: 'Retiro en persona' };
const ESTADO_ENVIO = { SIN_MANDAR: 'Preparando el envío', EN_CORREO: 'En manos del correo', DESPACHADO: 'Despachado' };
const fecha = (iso) => new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });

function destinoDe(p) {
  const d = p.envioDestino || {};
  if (p.envioTipo === 'SUCURSAL') return [d.nombre, d.direccion].filter(Boolean).join(' · ');
  if (p.envioTipo === 'DOMICILIO') return [`${d.calle || ''} ${d.numero || ''}`.trim(), d.localidad].filter(Boolean).join(', ');
  if (p.envioTipo === 'RETIRO') return d.detalle || '';
  return '';
}

function Pedidos() {
  const [lista, setLista] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    misPedidos()
      .then((l) => setLista(Array.isArray(l) ? l : []))
      .catch((e) => setErr(e.message));
  }, []);

  if (err) return <p className="err">{err}</p>;
  if (!lista) return <p className="vacio">Buscando tus pedidos…</p>;
  if (!lista.length) return <p className="vacio">Todavía no hiciste pedidos. Cuando pidas, los ves acá.</p>;

  return (
    <ul className="mis-pedidos">
      {lista.map((p) => {
        const [texto, clase] = ESTADO[p.estado] || [p.estado, 'e-nuevo'];
        return (
          <li key={p.codigoSeguimiento} className="mp">
            <div className="mp-cab">
              <b className="mp-cod">{p.codigoSeguimiento}</b>
              <span className={`mp-estado ${clase}`}>{texto}</span>
            </div>
            <p className="mp-fecha">{fecha(p.creadoEn)}</p>
            <ul className="mp-items">
              {p.items.map((i, n) => (
                <li key={n}>
                  {i.cantidad} × {i.descripcion}
                </li>
              ))}
            </ul>
            {p.envioTipo && (
              <p className="mp-envio">
                {ENVIO[p.envioTipo]}
                {destinoDe(p) && ` · ${destinoDe(p)}`}
                {p.envioEstado && p.estado !== 'RECHAZADO' && <em> — {ESTADO_ENVIO[p.envioEstado]}</em>}
              </p>
            )}
            {p.envioSeguimiento && (
              <p className="mp-seg">
                Seguimiento del correo: <b>{p.envioSeguimiento}</b>
                <small>Buscalo en la web de Correo Argentino para ver por dónde va.</small>
              </p>
            )}
            {p.estado === 'RECHAZADO' && p.motivoRechazo && <p className="err">Motivo: {p.motivoRechazo}</p>}
            <div className="mp-total">
              <span>Total{p.envioCosto > 0 ? ` (envío ${plata(p.envioCosto)})` : ''}</span>
              <b>{plata(Number(p.total) + Number(p.envioCosto || 0))}</b>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Enlace "elegí una contraseña nueva" que llega por correo. */
function NuevaClave({ token, onListo }) {
  const [clave, setClave] = useState('');
  const [err, setErr] = useState('');
  const enviar = async (e) => {
    e.preventDefault();
    if (clave.length < 8) return setErr('La contraseña tiene que tener al menos 8 caracteres.');
    try {
      await restablecerContrasena(token, clave);
      onListo('Listo: ya podés ingresar con tu contraseña nueva.');
    } catch (x) {
      setErr(x.message);
    }
  };
  return (
    <form onSubmit={enviar} noValidate>
      <label className="l" htmlFor="nueva-clave">Contraseña nueva (mínimo 8 caracteres)</label>
      <input className="in" id="nueva-clave" type="password" autoComplete="new-password" maxLength={128} value={clave} onChange={(e) => setClave(e.target.value)} />
      <p className="err" role="alert">{err}</p>
      <button className="btn b-rojo ancho" type="submit">Guardar contraseña</button>
    </form>
  );
}

/** Ventana "Mi cuenta": ingresar si hace falta, y los pedidos con su estado y el seguimiento del envío. */
export function MiCuenta({ abierta, onCerrar, cuenta, aviso, tokenClave, onClaveLista }) {
  const { perfil } = cuenta;
  useEffect(() => {
    if (!abierta) return;
    const esc = (e) => e.key === 'Escape' && onCerrar();
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [abierta, onCerrar]);
  if (!abierta) return null;
  const listo = perfil && correoConfirmado(perfil);

  return (
    <div className="modal abierto cuenta-modal" role="dialog" aria-modal="true" aria-label="Mi cuenta" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="modal-card cuenta-card">
        <button type="button" className="modal-cerrar" aria-label="Cerrar" onClick={onCerrar}>
          ×
        </button>
        <h3>Mi cuenta</h3>
        {aviso && <p className={aviso.ok ? 'ok-msg' : 'err'} style={{ margin: '0 0 12px' }}>{aviso.texto}</p>}
        {tokenClave ? (
          <NuevaClave token={tokenClave} onListo={onClaveLista} />
        ) : listo ? (
          <>
            <p className="hola">
              Hola, <b>{perfil.nombre || perfil.correo}</b>.{' '}
              <button type="button" className="link" onClick={salir}>
                Cerrar sesión
              </button>
            </p>
            <Pedidos />
          </>
        ) : (
          <Acceso cuenta={cuenta} titulo="Ingresá a tu cuenta" />
        )}
      </div>
    </div>
  );
}
