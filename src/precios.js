import { createContext, useContext } from 'react';
import { CONFIG } from './data/libros';

/** Precio y stock de Ventryx por id de libro (null mientras carga). */
export const CatalogoContext = createContext(null);

/** Precio de Ventryx; mientras carga (o si no responde), el de la página. */
export function useLibro(id) {
  const info = useContext(CatalogoContext)?.[id];
  return { precio: info?.precio || CONFIG.precio, sinStock: !!info?.sinStock };
}
