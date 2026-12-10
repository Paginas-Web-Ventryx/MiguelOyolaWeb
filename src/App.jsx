import { useCallback, useEffect, useMemo, useState } from 'react';
import { LIBROS } from './data/libros';
import { useLocalStorageState } from './hooks/useLocalStorageState';
import { useScrollReveal } from './hooks/useScrollReveal';
import { useCuenta } from './hooks/useCuenta';
import { cargarCatalogo, verificarCorreo } from './ventryx';
import { CatalogoContext, publicado } from './precios';
import { Navbar } from './components/Navbar';
import { HeroBook3D } from './components/HeroBook3D';
import { Marquee } from './components/Marquee';
import { NewBookSection } from './components/NewBookSection';
import { CatalogSection } from './components/CatalogSection';
import { AuthorSection } from './components/AuthorSection';
import { OrderSection } from './components/OrderSection';
import { MiCuenta } from './components/MiCuenta';
import { Footer } from './components/Footer';

export function App() {
  useScrollReveal();
  const [cant, setCant] = useLocalStorageState('mo-pedido', {});
  const [catalogo, setCatalogo] = useState(null);
  const cuenta = useCuenta();
  const [cuentaAbierta, setCuentaAbierta] = useState(false);
  const [pestana, setPestana] = useState(null); // null = la que corresponda (el pedido si hay libros elegidos)
  const [aviso, setAviso] = useState(null);
  const [tokenClave, setTokenClave] = useState(null);

  // Precio y stock de cada libro salen de Ventryx (si no responde, se muestran los de la página y no se puede pedir).
  // Al volver a la pestaña se vuelve a pedir: un cambio hecho en Ventryx se ve sin recargar (si falla, queda el que había).
  useEffect(() => {
    cargarCatalogo().then(setCatalogo).catch(() => setCatalogo({}));
    const alVolver = () => document.visibilityState === 'visible' && cargarCatalogo().then(setCatalogo).catch(() => {});
    document.addEventListener('visibilitychange', alVolver);
    return () => document.removeEventListener('visibilitychange', alVolver);
  }, []);

  // Enlaces de los correos: /cuenta/verificar?token= → ?verificar=, /restablecer-clave?token= → ?restablecer= (vercel.json).
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const verificar = q.get('verificar');
    const restablecer = q.get('restablecer');
    if (!verificar && !restablecer) return;
    history.replaceState(null, '', location.pathname);
    setCuentaAbierta(true);
    if (restablecer) return setTokenClave(restablecer);
    verificarCorreo(verificar)
      .then(() => {
        setAviso({ ok: true, texto: '¡Correo confirmado! Ya podés hacer tu pedido.' });
        cuenta.recargar();
      })
      .catch((e) => setAviso({ ok: false, texto: e.message }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Libro que Miguel ocultó en Ventryx: sale del pedido guardado en este navegador.
  useEffect(() => {
    if (!catalogo || !Object.keys(catalogo).length) return;
    setCant((prev) => {
      const quedan = Object.fromEntries(Object.entries(prev).filter(([id]) => publicado(catalogo, id)));
      return Object.keys(quedan).length === Object.keys(prev).length ? prev : quedan;
    });
  }, [catalogo, setCant]);

  const totalLibros = useMemo(() => LIBROS.reduce((s, l) => s + (cant[l.id] || 0), 0), [cant]);

  const sumar = useCallback(
    (id, d = 1) => {
      const info = catalogo?.[id];
      if (d > 0 && (info?.sinStock || !publicado(catalogo, id))) return;
      const tope = typeof info?.stock === 'number' ? Math.min(50, info.stock) : 50;
      setCant((prev) => {
        const nextVal = Math.max(0, Math.min(tope, (prev[id] || 0) + d));
        if (!nextVal) {
          const { [id]: _, ...rest } = prev;
          return rest;
        }
        return { ...prev, [id]: nextVal };
      });
    },
    [setCant, catalogo],
  );

  const handleLoQuiero = useCallback(() => {
    sumar('cuando', 1);
    document.getElementById('pedido')?.scrollIntoView({ behavior: 'smooth' });
  }, [sumar]);

  const cerrarCuenta = useCallback(() => {
    setCuentaAbierta(false);
    setAviso(null);
    setTokenClave(null);
  }, []);

  return (
    <CatalogoContext.Provider value={catalogo}>
      <Navbar totalLibros={totalLibros} onCuenta={() => { setPestana(null); setCuentaAbierta(true); }} />
      <HeroBook3D onLoQuiero={handleLoQuiero} />
      <Marquee />
      <main>
        <NewBookSection onAgregar={(id) => sumar(id, 1)} />
        <CatalogSection onAgregar={(id) => sumar(id, 1)} />
        <AuthorSection />
        <OrderSection cant={cant} totalLibros={totalLibros} onSumar={sumar} catalogo={catalogo} cuenta={cuenta} onVerMisPedidos={() => { setPestana('pedidos'); setCuentaAbierta(true); }} />
      </main>
      <Footer />
      <MiCuenta
        abierta={cuentaAbierta}
        onCerrar={cerrarCuenta}
        cuenta={cuenta}
        aviso={aviso}
        tokenClave={tokenClave}
        pestanaInicial={pestana}
        cant={cant}
        totalLibros={totalLibros}
        onSumar={sumar}
        onIrAlPedido={() => {
          cerrarCuenta();
          document.getElementById('pedido')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onClaveLista={(texto) => {
          setTokenClave(null);
          setAviso({ ok: true, texto });
        }}
      />
    </CatalogoContext.Provider>
  );
}
export default App;
