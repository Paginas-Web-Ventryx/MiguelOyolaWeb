import { useEffect, useId, useRef, useState } from 'react';
import { botonGoogle, correoConfirmado, ingresar, olvideContrasena, reenviarConfirmacion, salir } from '../ventryx';

/** Ingresar / crear cuenta (correo o Google). Si ya hay sesión sin correo confirmado, muestra cómo confirmarlo. */
export function Acceso({ cuenta, titulo = 'Para pedir, ingresá a tu cuenta' }) {
  const { perfil, cargando, recargar, ingresando: enviando, setIngresando: setEnviando } = cuenta;
  const [nueva, setNueva] = useState(false);
  const [f, setF] = useState({ nombre: '', telefono: '', correo: '', contrasena: '' });
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [conGoogle, setConGoogle] = useState(false);
  const cajaGoogle = useRef(null);
  const id = useId(); // Acceso está dos veces en la página (pedido y «Mi cuenta»): ids únicos.

  useEffect(() => {
    if (perfil || cargando || enviando || !cajaGoogle.current) return;
    let vivo = true;
    botonGoogle(
      cajaGoogle.current,
      async () => {
        await recargar();
        setEnviando(false);
      },
      (m) => {
        setErr(m);
        setEnviando(false);
      },
      () => {
        setErr('');
        setEnviando(true);
      },
    ).then((hay) => vivo && setConGoogle(hay));
    return () => {
      vivo = false;
    };
  }, [perfil, cargando, enviando, recargar]);

  // Mientras entra (correo o Google) y se trae el perfil: un cargador en lugar del formulario.
  if (cargando || enviando) {
    return (
      <div className="cargador" role="status" aria-live="polite">
        <span className="giro" aria-hidden="true" />
        <p>{enviando ? 'Ingresando a tu cuenta…' : 'Revisando tu cuenta…'}</p>
      </div>
    );
  }

  if (perfil && !correoConfirmado(perfil)) {
    return (
      <div className="acceso">
        <p className="acceso-tit">Confirmá tu correo</p>
        <p>
          Te mandamos un enlace a <b>{perfil.correo}</b>. Tocalo y volvé a esta página: tu pedido queda guardado.
        </p>
        <p className="err" role="alert">{err}</p>
        {ok && <p className="ok-msg">{ok}</p>}
        <div className="acceso-acciones">
          <button type="button" className="btn b-rojo" onClick={recargar}>
            Ya lo confirmé
          </button>
          <button
            type="button"
            className="link"
            onClick={async () => {
              setErr('');
              try {
                await reenviarConfirmacion(perfil.correo);
                setOk('Listo: revisá tu correo (también el correo no deseado).');
              } catch (e) {
                setErr(e.message);
              }
            }}
          >
            Mandame el enlace de nuevo
          </button>
          <button type="button" className="link" onClick={salir}>
            Usar otra cuenta
          </button>
        </div>
      </div>
    );
  }

  const campo = (k) => ({ value: f[k], onChange: (e) => setF((v) => ({ ...v, [k]: e.target.value })) });

  const enviar = async (e) => {
    e.preventDefault();
    setErr('');
    setOk('');
    if (!f.correo.trim() || !f.contrasena) return setErr('Completá el correo y la contraseña.');
    if (nueva && (f.nombre.trim().length < 2 || f.telefono.replace(/\D/g, '').length < 8)) return setErr('Necesitamos tu nombre y un WhatsApp válido.');
    if (nueva && f.contrasena.length < 8) return setErr('La contraseña tiene que tener al menos 8 caracteres.');
    setEnviando(true);
    try {
      await ingresar({ nueva, nombre: f.nombre.trim(), correo: f.correo.trim(), telefono: f.telefono.trim(), contrasena: f.contrasena });
      await recargar();
    } catch (x) {
      setErr(x.message);
    } finally {
      setEnviando(false);
    }
  };

  const olvide = async () => {
    setErr('');
    if (!f.correo.trim()) return setErr('Escribí tu correo y tocá de nuevo.');
    try {
      await olvideContrasena(f.correo.trim());
      setOk('Si ese correo tiene cuenta, te llega un enlace para elegir una contraseña nueva.');
    } catch (x) {
      setErr(x.message);
    }
  };

  return (
    <div className="acceso">
      <p className="acceso-tit">{titulo}</p>
      <p className="acceso-bajada">Con tu cuenta ves cómo va tu pedido y el seguimiento del envío.</p>
      <div ref={cajaGoogle} className="acceso-google" />
      {conGoogle && <p className="acceso-o">o con tu correo</p>}
      <div className="seg" role="radiogroup" aria-label="Tipo de acceso">
        <button type="button" role="radio" aria-checked={!nueva} className={!nueva ? 'on' : ''} onClick={() => setNueva(false)}>
          Ya tengo cuenta
        </button>
        <button type="button" role="radio" aria-checked={nueva} className={nueva ? 'on' : ''} onClick={() => setNueva(true)}>
          Soy nuevo
        </button>
      </div>
      <form onSubmit={enviar} noValidate>
        {nueva && (
          <div className="dos">
            <div>
              <label className="l" htmlFor={id + 'ac-nombre'}>Nombre y apellido</label>
              <input className="in" id={id + 'ac-nombre'} autoComplete="name" maxLength={120} {...campo('nombre')} />
            </div>
            <div>
              <label className="l" htmlFor={id + 'ac-tel'}>WhatsApp</label>
              <input className="in" id={id + 'ac-tel'} type="tel" autoComplete="tel" maxLength={40} {...campo('telefono')} />
            </div>
          </div>
        )}
        <label className="l" htmlFor={id + 'ac-correo'}>Correo</label>
        <input className="in" id={id + 'ac-correo'} type="email" autoComplete="email" maxLength={160} {...campo('correo')} />
        <label className="l" htmlFor={id + 'ac-clave'}>Contraseña{nueva ? ' (mínimo 8 caracteres)' : ''}</label>
        <input className="in" id={id + 'ac-clave'} type="password" autoComplete={nueva ? 'new-password' : 'current-password'} maxLength={128} {...campo('contrasena')} />
        <p className="err" role="alert">{err}</p>
        {ok && <p className="ok-msg">{ok}</p>}
        <button className="btn b-rojo ancho" type="submit">
          {nueva ? 'Crear mi cuenta' : 'Ingresar'}
        </button>
        {!nueva && (
          <button type="button" className="link" onClick={olvide}>
            Me olvidé la contraseña
          </button>
        )}
      </form>
    </div>
  );
}
