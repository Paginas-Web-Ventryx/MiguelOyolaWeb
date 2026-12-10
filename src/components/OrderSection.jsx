import { useEffect, useMemo, useRef, useState } from 'react';
import { CONFIG, LIBROS, norm, plata } from '../data/libros';
import { correoConfirmado, cotizarEnvio, enviarPedido, opcionesEnvio, sucursales as buscarSucursales } from '../ventryx';
import { Acceso } from './Acceso';

const TIPOS = [
  { tipo: 'SUCURSAL', clave: 'sucursal', titulo: 'Correo Argentino a sucursal', sub: 'Lo retirás en la sucursal que elijas.' },
  { tipo: 'DOMICILIO', clave: 'domicilio', titulo: 'Correo Argentino a domicilio', sub: 'Te llega a tu casa.' },
  { tipo: 'RETIRO', clave: 'retiro', titulo: 'Retiro en persona', sub: '' },
];
const soloCp = (v) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);

/** Pedido: libros, cómo lo recibís (precios del correo cotizados por el sistema) y la cuenta del cliente. */
export function OrderSection({ cant, totalLibros, onSumar, catalogo, cuenta, onVerMisPedidos }) {
  const { perfil } = cuenta;
  const [qPedido, setQPedido] = useState('');
  const [opciones, setOpciones] = useState(null);
  const [tipo, setTipo] = useState('');
  const [provincia, setProvincia] = useState('');
  const [cp, setCp] = useState('');
  const [cot, setCot] = useState(null);
  const [cotizando, setCotizando] = useState(false);
  const [errCot, setErrCot] = useState('');
  const [listaSuc, setListaSuc] = useState([]);
  const [buscandoSuc, setBuscandoSuc] = useState(false);
  const [sucursal, setSucursal] = useState('');
  const [dir, setDir] = useState({ calle: '', numero: '', piso: '', depto: '', localidad: '' });
  const [telefono, setTelefono] = useState('');
  const [nota, setNota] = useState('');
  const [err, setErr] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [hecho, setHecho] = useState(null);
  const refErr = useRef(null);

  const precioDe = (id) => catalogo?.[id]?.precio || CONFIG.precio;
  const libroPedible = (id) => !catalogo || !catalogo[id]?.sinStock;

  // Qué ofrece Miguel (sucursal / domicilio / retiro). Sin configuración: se coordina después.
  useEffect(() => {
    opcionesEnvio()
      .then((o) => {
        setOpciones(o);
        const primero = TIPOS.find((t) => o?.[t.clave]);
        if (primero) setTipo(primero.tipo);
      })
      .catch(() => setOpciones({ activo: false }));
  }, []);

  useEffect(() => {
    if (perfil?.telefono && !telefono) setTelefono(perfil.telefono);
  }, [perfil, telefono]);

  const cpLimpio = soloCp(cp);
  // Precio del correo para el CP y la cantidad de libros (lo calcula el sistema con la cuenta de MiCorreo de Miguel).
  useEffect(() => {
    setCot(null);
    setErrCot('');
    if (!opciones?.activo || tipo === 'RETIRO' || !tipo || cpLimpio.length < 4 || totalLibros <= 0) return;
    let vivo = true;
    const t = setTimeout(() => {
      setCotizando(true);
      cotizarEnvio(cpLimpio, totalLibros)
        .then((c) => vivo && setCot(c))
        .catch((e) => vivo && setErrCot(e.message))
        .finally(() => vivo && setCotizando(false));
    }, 450);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [opciones, tipo, cpLimpio, totalLibros]);

  useEffect(() => {
    setListaSuc([]);
    setSucursal('');
    if (tipo !== 'SUCURSAL' || !provincia) return;
    let vivo = true;
    setBuscandoSuc(true);
    buscarSucursales(provincia)
      .then((l) => vivo && setListaSuc(Array.isArray(l) ? l : []))
      .catch(() => vivo && setListaSuc([]))
      .finally(() => vivo && setBuscandoSuc(false));
    return () => {
      vivo = false;
    };
  }, [tipo, provincia]);

  const librosVisibles = useMemo(() => {
    const q = norm(qPedido.trim());
    return LIBROS.filter((l) => !q || norm(`${l.titulo} ${l.sub}`).includes(q));
  }, [qPedido]);

  const provincias = useMemo(
    () => Object.entries(opciones?.provincias || {}).sort((a, b) => a[1].localeCompare(b[1], 'es')),
    [opciones],
  );
  const subtotal = LIBROS.reduce((s, l) => s + (cant[l.id] || 0) * precioDe(l.id), 0);
  const tarifa = tipo === 'SUCURSAL' ? cot?.sucursal : tipo === 'DOMICILIO' ? cot?.domicilio : null;
  const envio = tipo === 'RETIRO' ? 0 : tarifa?.precio ?? null;
  const sucElegida = listaSuc.find((s) => s.codigo === sucursal);

  const cambiarCp = (v) => {
    setCp(v);
    const letra = soloCp(v)[0];
    if (letra && /[A-Z]/.test(letra) && opciones?.provincias?.[letra]) setProvincia(letra);
  };

  const fallar = (m) => {
    setErr(m);
    setTimeout(() => refErr.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  };

  const pedir = async (e) => {
    e.preventDefault();
    setErr('');
    if (!totalLibros) return fallar('Sumá al menos un libro.');
    const conEnvio = opciones?.activo && tipo !== 'RETIRO';
    if (opciones?.activo && !tipo) return fallar('Elegí cómo lo recibís.');
    if (conEnvio && cpLimpio.length < 4) return fallar('Escribí tu código postal.');
    if (conEnvio && envio == null) return fallar(errCot || 'Esperá a que se calcule el envío.');
    if (tipo === 'SUCURSAL' && !sucElegida) return fallar('Elegí la sucursal del correo.');
    if (tipo === 'DOMICILIO' && (!dir.calle.trim() || !dir.numero.trim() || !dir.localidad.trim() || !provincia)) {
      return fallar('Completá la dirección: calle, número, localidad y provincia.');
    }
    const items = LIBROS.filter((l) => cant[l.id]).map((l) => ({ codigoProducto: catalogo?.[l.id]?.codigoProducto, cantidad: cant[l.id] }));
    if (items.some((i) => !i.codigoProducto)) return fallar('Algún libro todavía no está disponible para pedir. Sacalo y probá de nuevo.');

    const envioPedido = !opciones?.activo
      ? undefined
      : tipo === 'RETIRO'
        ? { tipo }
        : {
            tipo,
            codigoPostal: cpLimpio,
            destino:
              tipo === 'SUCURSAL'
                ? { codigo: sucElegida.codigo, nombre: sucElegida.nombre, direccion: [sucElegida.direccion, sucElegida.localidad].filter(Boolean).join(', ') }
                : { ...Object.fromEntries(Object.entries(dir).map(([k, v]) => [k, v.trim()])), provincia },
          };

    setEnviando(true);
    try {
      const r = await enviarPedido({ items, nota: nota.trim() || undefined, telefono: telefono.trim() || undefined, envio: envioPedido });
      setHecho(r);
      LIBROS.forEach((l) => cant[l.id] && onSumar(l.id, -cant[l.id]));
      document.getElementById('pedido')?.scrollIntoView({ behavior: 'smooth' });
    } catch (x) {
      fallar(x.message);
    } finally {
      setEnviando(false);
    }
  };

  if (hecho) {
    return (
      <section className="band pedido" id="pedido">
        <div className="wrap">
          <div className="pedido-ok">
            <div className="pedido-ok-head">
              <div>
                <span className="pedido-ok-tag">Gracias · Pedido recibido</span>
                <h2>Pedido {hecho.codigoSeguimiento}</h2>
                <p style={{ color: 'var(--soft)', marginTop: 6 }}>
                  Miguel lo revisa y lo confirma. Te avisamos por correo y lo seguís en <b>Mi cuenta</b>.
                </p>
              </div>
              <div className="pedido-ok-meta">
                <div>
                  <span>Total:</span>
                  <strong>{plata(Number(hecho.total) + Number(hecho.envioCosto || 0))}</strong>
                </div>
                {hecho.envioCosto > 0 && (
                  <div>
                    <span>Envío:</span>
                    <strong>{plata(hecho.envioCosto)}</strong>
                  </div>
                )}
              </div>
            </div>
            <div className="pedido-ok-acciones">
              <button type="button" className="btn b-rojo" style={{ width: 'auto', marginTop: 0 }} onClick={onVerMisPedidos}>
                Ver mis pedidos
              </button>
              <button type="button" className="btn b-ghost" onClick={() => setHecho(null)}>
                Hacer otro pedido
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const listo = perfil && correoConfirmado(perfil);

  return (
    <section className="band pedido" id="pedido">
      <div className="wrap">
        <div className="cab rv">
          <div>
            <span className="over">Pedido y envío</span>
            <h2>Hacé tu pedido</h2>
            <p>Elegí los libros y cómo lo recibís. El envío lo calcula Correo Argentino con tu código postal.</p>
          </div>
        </div>

        <div className="ped">
          <div className="caja rv">
            <h3>
              <em>1</em>Tus libros
            </h3>
            <div className="buscar-wrap" style={{ maxWidth: 'none', marginBottom: 10 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                className="buscar"
                type="search"
                placeholder="Filtrar libros en el pedido..."
                aria-label="Filtrar libros en el pedido"
                value={qPedido}
                onChange={(e) => setQPedido(e.target.value)}
              />
            </div>

            <div className="items-lista">
              {librosVisibles.length ? (
                librosVisibles.map((l) => {
                  const c = cant[l.id] || 0;
                  const stock = catalogo?.[l.id]?.stock;
                  const pedible = libroPedible(l.id);
                  return (
                    <div key={l.id} className={`item${c ? ' elegido' : ''}${pedible ? '' : ' agotado'}`}>
                      <img src={encodeURI(l.foto)} alt="" loading="lazy" />
                      <div>
                        <strong>{l.titulo}</strong>
                        <small>{pedible ? `${plata(precioDe(l.id))} c/u` : 'Sin stock'}</small>
                      </div>
                      <div className="q" role="group" aria-label={`Cantidad de ${l.titulo}`}>
                        <button type="button" aria-label="Menos" onClick={() => onSumar(l.id, -1)} disabled={!c}>
                          −
                        </button>
                        <output>{c}</output>
                        <button
                          type="button"
                          aria-label="Más"
                          onClick={() => onSumar(l.id, 1)}
                          disabled={!pedible || (typeof stock === 'number' && c >= stock)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="vacio">Ningún libro coincide con esa búsqueda.</p>
              )}
              {!totalLibros && <p className="vacio">Todavía no sumaste libros. Usá el + para agregar.</p>}
            </div>

            <h3 style={{ marginTop: 28 }}>
              <em>2</em>¿Cómo lo recibís?
              {cotizando && <span className="badge-api est">Cotizando…</span>}
            </h3>
            {!opciones ? (
              <p className="vacio">Buscando las formas de entrega…</p>
            ) : !opciones.activo ? (
              <p className="vacio">Coordinamos la entrega con vos cuando confirmemos el pedido.</p>
            ) : (
              <>
                <div className="opciones" role="radiogroup" aria-label="Forma de entrega">
                  {TIPOS.filter((t) => opciones[t.clave]).map((t) => {
                    const precio = t.tipo === 'RETIRO' ? 'Gratis' : cot?.[t.clave] ? plata(cot[t.clave].precio) : cpLimpio.length < 4 ? 'Poné tu CP' : cotizando ? '…' : '—';
                    return (
                      <label key={t.tipo} className="op">
                        <input type="radio" name="entrega" value={t.tipo} checked={tipo === t.tipo} onChange={() => setTipo(t.tipo)} />
                        <span>
                          <b>{t.titulo}</b>
                          <small>{t.tipo === 'RETIRO' ? opciones.textoRetiro : cot?.[t.clave]?.servicio || t.sub}</small>
                        </span>
                        <span className="val">{precio}</span>
                      </label>
                    );
                  })}
                </div>

                {tipo !== 'RETIRO' && (
                  <div className="dos">
                    <div>
                      <label className="l" htmlFor="cp">Código postal</label>
                      <input
                        className="in"
                        id="cp"
                        autoComplete="postal-code"
                        maxLength={8}
                        placeholder="Ej: 5000 o X5000"
                        value={cp}
                        onChange={(e) => cambiarCp(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="l" htmlFor="prov">Provincia</label>
                      <select className="in" id="prov" value={provincia} onChange={(e) => setProvincia(e.target.value)}>
                        <option value="">Elegí tu provincia</option>
                        {provincias.map(([codigo, nombre]) => (
                          <option key={codigo} value={codigo}>
                            {nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
                {errCot && tipo !== 'RETIRO' && <p className="err">{errCot}</p>}

                {tipo === 'SUCURSAL' && provincia && (
                  <div className="sucursal-box">
                    <label className="l" htmlFor="sucursal">Sucursal de Correo Argentino</label>
                    {buscandoSuc ? (
                      <p className="vacio">Buscando sucursales…</p>
                    ) : listaSuc.length ? (
                      <select
                        className="in"
                        id="sucursal"
                        value={sucursal}
                        onChange={(e) => {
                          setSucursal(e.target.value);
                          const s = listaSuc.find((x) => x.codigo === e.target.value);
                          if (s?.codigoPostal && cpLimpio.length < 4) setCp(s.codigoPostal);
                        }}
                      >
                        <option value="">Elegí la sucursal</option>
                        {listaSuc.map((s) => (
                          <option key={s.codigo} value={s.codigo}>
                            {s.localidad ? `${s.localidad} · ` : ''}
                            {s.nombre} — {s.direccion}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="vacio">No encontramos sucursales en esa provincia. Probá envío a domicilio.</p>
                    )}
                  </div>
                )}

                {tipo === 'DOMICILIO' && (
                  <div>
                    <div className="dos">
                      <div>
                        <label className="l" htmlFor="calle">Calle</label>
                        <input className="in" id="calle" autoComplete="address-line1" maxLength={120} value={dir.calle} onChange={(e) => setDir({ ...dir, calle: e.target.value })} />
                      </div>
                      <div>
                        <label className="l" htmlFor="numero">Número</label>
                        <input className="in" id="numero" inputMode="numeric" maxLength={10} value={dir.numero} onChange={(e) => setDir({ ...dir, numero: e.target.value })} />
                      </div>
                    </div>
                    <div className="dos">
                      <div>
                        <label className="l" htmlFor="piso">Piso (opcional)</label>
                        <input className="in" id="piso" maxLength={3} value={dir.piso} onChange={(e) => setDir({ ...dir, piso: e.target.value })} />
                      </div>
                      <div>
                        <label className="l" htmlFor="depto">Depto (opcional)</label>
                        <input className="in" id="depto" maxLength={3} value={dir.depto} onChange={(e) => setDir({ ...dir, depto: e.target.value })} />
                      </div>
                    </div>
                    <label className="l" htmlFor="loc">Localidad</label>
                    <input className="in" id="loc" autoComplete="address-level2" maxLength={120} value={dir.localidad} onChange={(e) => setDir({ ...dir, localidad: e.target.value })} />
                  </div>
                )}
              </>
            )}
          </div>

          <div className="caja rv">
            <h3>
              <em>3</em>Confirmá tu pedido
            </h3>
            {!listo ? (
              <Acceso cuenta={cuenta} />
            ) : (
              <form onSubmit={pedir} noValidate>
                <p className="hola">
                  Pedís como <b>{perfil.nombre || perfil.correo}</b>
                </p>
                <label className="l" htmlFor="telefono">WhatsApp</label>
                <input className="in" id="telefono" type="tel" autoComplete="tel" maxLength={40} value={telefono} onChange={(e) => setTelefono(e.target.value)} />
                <label className="l" htmlFor="notas">Algo más (opcional)</label>
                <textarea
                  className="in"
                  id="notas"
                  rows={2}
                  maxLength={400}
                  placeholder="Ej: es para regalar, dedicatoria"
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                />

                <div className="resumen" aria-live="polite">
                  <div>
                    <span>Libros ({totalLibros})</span>
                    <span>{plata(subtotal)}</span>
                  </div>
                  <div>
                    <span>Envío</span>
                    <span>{tipo === 'RETIRO' ? 'Gratis' : !opciones?.activo ? 'A coordinar' : envio == null ? 'Poné tu CP' : plata(envio)}</span>
                  </div>
                  <div className="total">
                    <span>Total</span>
                    <span>{plata(subtotal + (envio || 0))}</span>
                  </div>
                </div>

                <p className="err" role="alert" ref={refErr}>
                  {err}
                </p>
                <button className="btn b-rojo ancho" type="submit" disabled={!totalLibros || enviando}>
                  {enviando ? 'Enviando el pedido…' : 'Hacer el pedido'}
                </button>
                <p className="aviso">El precio del envío es el de Correo Argentino. Miguel confirma el pedido y te avisa cómo pagar.</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
