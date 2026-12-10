import { useCallback, useEffect, useState } from 'react';
import { alCambiarSesion, haySesion, miPerfil } from '../ventryx';

/** Sesión del cliente y su perfil (nombre, correo, si confirmó el correo). `perfil` es null sin sesión. */
export function useCuenta() {
  const [conSesion, setConSesion] = useState(haySesion);
  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(haySesion);
  // Entrando (correo o Google): compartido entre la sección de pedido y «Mi cuenta», así el cargador se ve en las dos.
  const [ingresando, setIngresando] = useState(false);

  const recargar = useCallback(async () => {
    if (!haySesion()) {
      setPerfil(null);
      setCargando(false);
      return null;
    }
    setCargando(true);
    try {
      const p = await miPerfil();
      setPerfil(p);
      return p;
    } catch {
      setPerfil(null);
      return null;
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => alCambiarSesion(() => setConSesion(haySesion())), []);
  useEffect(() => {
    recargar();
  }, [conSesion, recargar]);

  return { perfil, cargando, recargar, ingresando, setIngresando };
}
