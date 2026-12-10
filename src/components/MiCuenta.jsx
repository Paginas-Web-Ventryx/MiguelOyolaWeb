import { useEffect, useState } from 'react';
import { CONFIG, LIBROS, plata } from '../data/libros';
import { useCatalogo, publicado } from '../precios';
import { correoConfirmado, guardarDatosFiscales, guardarMisDatos, misPedidos, restablecerContrasena, salir } from '../ventryx';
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
const iniciales = (texto = '') =>
  texto.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '·';
const fecha = (iso) => new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });

function destinoDe(p) {
  const d = p.envioDestino || {};
  if (p.envioTipo === 'SUCURSAL') return [d.nombre, d.direccion].filter(Boolean).join(' · ');
  if (p.envioTipo === 'DOMICILIO') return [`${d.calle || ''} ${d.numero || ''}`.trim(), d.localidad].filter(Boolean).join(', ');
  if (p.envioTipo === 'RETIRO') return d.detalle || '';
  return '';
}

// Filtros de «Mis pedidos»: confirmado y preparado van juntos (para el cliente es lo mismo).
const FILTROS = [
  ['todos', 'Todos', () => true],
  ['NUEVO', 'Recibidos', (p) => p.estado === 'NUEVO'],
  ['CONFIRMADO', 'Confirmados', (p) => p.estado === 'ATENDIDO' || p.estado === 'REMITIDO'],
  ['FACTURADO', 'Facturados', (p) => p.estado === 'FACTURADO'],
  ['RECHAZADO', 'Rechazados', (p) => p.estado === 'RECHAZADO'],
];

function Pedidos({ onCantidad }) {
  const [lista, setLista] = useState(null);
  const [err, setErr] = useState('');
  const [filtro, setFiltro] = useState('todos');
  useEffect(() => {
    misPedidos()
      .then((l) => {
        const lista = Array.isArray(l) ? l : [];
        setLista(lista);
        onCantidad?.(lista.length);
      })
      .catch((e) => setErr(e.message));
  }, [onCantidad]);

  if (err) return <p className="err">{err}</p>;
  if (!lista) return <p className="vacio">Buscando tus pedidos…</p>;
  if (!lista.length) return <p className="vacio">Todavía no hiciste pedidos. Cuando pidas, los ves acá.</p>;

  // Solo los estados que tiene; si tiene de un solo estado, no hace falta filtrar.
  const filtros = FILTROS.map(([k, texto, cumple]) => [k, texto, cumple, lista.filter(cumple).length]).filter(([k, , , n]) => k === 'todos' || n > 0);
  const cumple = (FILTROS.find(([k]) => k === filtro) || FILTROS[0])[2];
  const visibles = lista.filter(cumple);

  return (
    <>
    {filtros.length > 2 && (
      <div className="mp-filtros" role="group" aria-label="Filtrar por estado">
        {filtros.map(([k, texto, , n]) => (
          <button key={k} type="button" aria-pressed={filtro === k} className={filtro === k ? 'activo' : ''} onClick={() => setFiltro(k)} title={`Ver ${texto.toLowerCase()}`}>
            {texto} <span>{n}</span>
          </button>
        ))}
      </div>
    )}
    <ul className="mis-pedidos">
      {visibles.map((p) => {
        const [texto, clase] = ESTADO[p.estado] || [p.estado, 'e-nuevo'];
        return (
          <li key={p.codigoSeguimiento} className={`mp ${clase}`}>
            <div className="mp-cab">
              <div>
                <b className="mp-cod">{p.codigoSeguimiento}</b>
                <p className="mp-fecha">{fecha(p.creadoEn)}</p>
              </div>
              <span className="mp-estado">{texto}</span>
            </div>
            <ul className="mp-items">
              {p.items.map((i, n) => (
                <li key={n}>
                  <span className="mp-cant">{i.cantidad}×</span> {i.descripcion}
                </li>
              ))}
            </ul>
            {p.envioTipo && (
              <div className="mp-envio">
                <div className="mp-envio-cab">
                  <b>{ENVIO[p.envioTipo]}</b>
                  {p.envioEstado && p.estado !== 'RECHAZADO' && <span className="mp-envio-estado">{ESTADO_ENVIO[p.envioEstado]}</span>}
                </div>
                {destinoDe(p) && <p>{destinoDe(p)}</p>}
                {p.envioSeguimiento && (
                  <p className="mp-seg">
                    Seguimiento del correo
                    <b>{p.envioSeguimiento}</b>
                    <small>Buscalo en la web de Correo Argentino para ver por dónde va.</small>
                  </p>
                )}
              </div>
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
    </>
  );
}

/** Los libros elegidos en este navegador, con más/menos y el subtotal. El envío se elige en la sección del pedido. */
function MiPedido({ cant, totalLibros, onSumar, onIrAlPedido, onCerrar }) {
  const catalogo = useCatalogo();
  const precioDe = (id) => catalogo?.[id]?.precio || CONFIG.precio;
  if (!totalLibros) {
    return (
      <div className="cuenta-vacio">
        <p>Todavía no elegiste libros.</p>
        <a className="btn b-rojo" href="#libros" onClick={onCerrar}>
          Ver los libros
        </a>
      </div>
    );
  }
  const elegidos = LIBROS.filter((l) => cant[l.id]);
  const subtotal = elegidos.reduce((s, l) => s + cant[l.id] * precioDe(l.id), 0);
  return (
    <div className="mi-pedido">
      <ul>
        {elegidos.map((l) => {
          const c = cant[l.id];
          const stock = catalogo?.[l.id]?.stock;
          const pedible = publicado(catalogo, l.id) && !catalogo?.[l.id]?.sinStock;
          return (
            <li key={l.id}>
              <img src={encodeURI(l.foto)} alt="" loading="lazy" />
              <div className="mi-pedido-txt">
                <b>{l.titulo}</b>
                <small>{plata(precioDe(l.id))} c/u</small>
              </div>
              <div className="q" role="group" aria-label={`Cantidad de ${l.titulo}`}>
                <button type="button" aria-label="Menos" title="Sacar uno" onClick={() => onSumar(l.id, -1)}>
                  −
                </button>
                <output>{c}</output>
                <button type="button" aria-label="Más" title="Sumar uno" onClick={() => onSumar(l.id, 1)} disabled={!pedible || (typeof stock === 'number' && c >= stock)}>
                  +
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mp-total">
        <span>Subtotal ({totalLibros} {totalLibros === 1 ? 'libro' : 'libros'})</span>
        <b>{plata(subtotal)}</b>
      </div>
      <button type="button" className="btn b-rojo ancho" onClick={onIrAlPedido} title="Elegí cómo lo recibís y confirmá el pedido">
        Seguir con el envío
      </button>
    </div>
  );
}

const CONDICIONES_IVA = [
  ['CF', 'Consumidor final'],
  ['RM', 'Monotributista'],
  ['RI', 'Responsable inscripto'],
  ['EX', 'Exento'],
];

/** Sus datos: van a su ficha de cliente en Ventryx (los usa Miguel para el envío y la factura). */
function MisDatos({ perfil, onGuardado }) {
  const [d, setD] = useState(() => ({
    nombre: perfil.nombre || '',
    telefono: perfil.telefono || '',
    direccion: perfil.direccion || '',
    localidad: perfil.localidad || '',
    condicionIva: perfil.condicionIva || 'CF',
    documento: perfil.documento || '',
  }));
  const [estado, setEstado] = useState({ guardando: false, err: '', ok: '' });
  const campo = (k) => ({ id: `md-${k}`, value: d[k], onChange: (e) => setD({ ...d, [k]: e.target.value }) });

  const guardar = async (e) => {
    e.preventDefault();
    if (d.nombre.trim().length < 2) return setEstado({ err: 'Escribí tu nombre.' });
    if (d.telefono.replace(/\D/g, '').length < 6) return setEstado({ err: 'Escribí tu WhatsApp para que Miguel pueda avisarte.' });
    if (d.condicionIva !== 'CF' && !d.documento.trim()) return setEstado({ err: 'Para facturarte necesitamos tu CUIT.' });
    setEstado({ guardando: true });
    try {
      await guardarMisDatos({ nombre: d.nombre.trim(), telefono: d.telefono.trim(), direccion: d.direccion.trim(), localidad: d.localidad.trim() });
      if (d.condicionIva !== (perfil.condicionIva || 'CF') || d.documento.trim() !== (perfil.documento || '')) {
        await guardarDatosFiscales({ condicionIva: d.condicionIva, documento: d.documento.trim() || undefined });
      }
      await onGuardado();
      setEstado({ ok: 'Listo, guardamos tus datos.' });
    } catch (x) {
      setEstado({ err: x.message });
    }
  };

  return (
    <form className="mis-datos" onSubmit={guardar} noValidate>
      <fieldset>
        <legend>Contacto</legend>
        <label className="l" htmlFor="md-nombre">Nombre y apellido</label>
        <input className="in" autoComplete="name" maxLength={120} {...campo('nombre')} />
        <label className="l" htmlFor="md-telefono">WhatsApp</label>
        <input className="in" type="tel" autoComplete="tel" maxLength={40} {...campo('telefono')} />
        <p className="md-nota">Tu correo ({perfil.correo}) es con el que ingresás; no se cambia desde acá.</p>
      </fieldset>
      <fieldset>
        <legend>Dirección</legend>
        <label className="l" htmlFor="md-direccion">Calle y número</label>
        <input className="in" autoComplete="street-address" maxLength={200} {...campo('direccion')} />
        <label className="l" htmlFor="md-localidad">Localidad</label>
        <input className="in" autoComplete="address-level2" maxLength={120} {...campo('localidad')} />
      </fieldset>
      <fieldset>
        <legend>Para la factura</legend>
        <label className="l" htmlFor="md-condicionIva">Condición frente al IVA</label>
        <select className="in" {...campo('condicionIva')}>
          {CONDICIONES_IVA.map(([k, n]) => (
            <option key={k} value={k}>
              {n}
            </option>
          ))}
        </select>
        <label className="l" htmlFor="md-documento">{d.condicionIva === 'CF' ? 'DNI o CUIT (opcional)' : 'CUIT'}</label>
        <input className="in" inputMode="numeric" maxLength={20} {...campo('documento')} />
      </fieldset>
      <p className="err" role="alert">{estado.err}</p>
      {estado.ok && <p className="ok-msg" role="status">{estado.ok}</p>}
      <button className="btn b-rojo ancho" type="submit" disabled={estado.guardando} title="Guarda tus datos en tu cuenta">
        {estado.guardando ? 'Guardando…' : 'Guardar mis datos'}
      </button>
    </form>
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
export function MiCuenta({ abierta, onCerrar, cuenta, aviso, tokenClave, onClaveLista, pestanaInicial, cant, totalLibros, onSumar, onIrAlPedido }) {
  const { perfil } = cuenta;
  const [cantidad, setCantidad] = useState(null);
  const [pestana, setPestana] = useState('pedidos');
  // Al abrir: la pestaña pedida, o el pedido en curso si eligió libros, o sus pedidos.
  useEffect(() => {
    if (abierta) setPestana(pestanaInicial || (totalLibros ? 'pedido' : 'pedidos'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierta, pestanaInicial]);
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
      <div className={`modal-card cuenta-card${listo && !tokenClave ? ' con-cab' : ''}`}>
        <button type="button" className="modal-cerrar" aria-label="Cerrar" onClick={onCerrar}>
          ×
        </button>
        {!(listo && !tokenClave) && <h3>Mi cuenta</h3>}
        {aviso && !(listo && !tokenClave) && <p className={aviso.ok ? 'ok-msg' : 'err'} style={{ margin: '0 0 12px' }}>{aviso.texto}</p>}
        {tokenClave ? (
          <NuevaClave token={tokenClave} onListo={onClaveLista} />
        ) : listo ? (
          <>
            <header className="cuenta-cab">
              <div className="cuenta-yo">
                <span className="cuenta-ini" aria-hidden="true">{iniciales(perfil.nombre || perfil.correo)}</span>
                <div>
                  <p className="cuenta-tit">Mi cuenta</p>
                  <h3>{perfil.nombre || perfil.correo}</h3>
                  {perfil.nombre && perfil.correo && <p className="cuenta-mail">{perfil.correo}</p>}
                </div>
              </div>
              <div className="cuenta-pie">
                <span>{cantidad == null ? 'Tus pedidos' : cantidad === 1 ? '1 pedido' : `${cantidad} pedidos`}</span>
                <button type="button" className="cuenta-salir" onClick={salir} title="Cierra la sesión en este equipo">
                  Cerrar sesión
                </button>
              </div>
            </header>
            <div className="cuenta-cuerpo">
              {aviso && <p className={aviso.ok ? 'ok-msg' : 'err'} style={{ margin: '0 0 12px' }}>{aviso.texto}</p>}
              <div className="cuenta-tabs" role="tablist" aria-label="Secciones de tu cuenta">
                {[
                  ['pedido', 'Mi pedido', totalLibros || null],
                  ['pedidos', 'Mis pedidos', null],
                  ['datos', 'Mis datos', null],
                ].map(([k, texto, n]) => (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={pestana === k}
                    className={pestana === k ? 'activa' : ''}
                    onClick={() => setPestana(k)}
                    title={k === 'pedido' ? 'Los libros que elegiste' : k === 'pedidos' ? 'Tus pedidos anteriores' : 'Tus datos para el envío y la factura'}
                  >
                    {texto}
                    {n && <b>{n}</b>}
                  </button>
                ))}
              </div>
              {pestana === 'pedido' && <MiPedido cant={cant} totalLibros={totalLibros} onSumar={onSumar} onIrAlPedido={onIrAlPedido} onCerrar={onCerrar} />}
              {pestana === 'pedidos' && <Pedidos onCantidad={setCantidad} />}
              {pestana === 'datos' && <MisDatos perfil={perfil} onGuardado={cuenta.recargar} />}
            </div>
          </>
        ) : (
          <>
            {totalLibros > 0 && (
              <button type="button" className="cuenta-tira" onClick={onIrAlPedido} title="Ir a tu pedido">
                Tenés <b>{totalLibros} {totalLibros === 1 ? 'libro' : 'libros'}</b> en tu pedido · Ver pedido →
              </button>
            )}
            <Acceso cuenta={cuenta} titulo="Ingresá a tu cuenta" />
          </>
        )}
      </div>
    </div>
  );
}
