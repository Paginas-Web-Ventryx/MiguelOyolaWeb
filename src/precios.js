import { createContext, useContext, useMemo } from 'react';
import { CONFIG, LIBROS } from './data/libros';

/** Precio y stock de Ventryx por id de libro (null mientras carga, {} si Ventryx no respondió). */
export const CatalogoContext = createContext(null);

/** ¿Lo publica Ventryx? Un libro oculto en el sistema no viene en el catálogo: no se muestra ni se pide.
    Mientras carga o si Ventryx no responde, se muestran todos (el pedido igual lo valida el sistema). */
export const publicado = (catalogo, id) => !catalogo || !Object.keys(catalogo).length || !!catalogo[id];

export const useCatalogo = () => useContext(CatalogoContext);

/** Los libros que Ventryx publica, en el orden de la página. */
export function useLibrosPublicados() {
  const catalogo = useCatalogo();
  return useMemo(() => LIBROS.filter((l) => publicado(catalogo, l.id)), [catalogo]);
}

/** Precio de Ventryx; mientras carga (o si no responde), el de la página. */
export function useLibro(id) {
  const catalogo = useCatalogo();
  const info = catalogo?.[id];
  const oculto = !publicado(catalogo, id);
  return { precio: info?.precio || CONFIG.precio, sinStock: !!info?.sinStock || oculto, oculto };
}
