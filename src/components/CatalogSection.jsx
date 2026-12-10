import { useMemo, useState } from 'react';
import { CATS, norm } from '../data/libros';
import { useLibrosPublicados } from '../precios';
import { BookCard } from './BookCard';
import { BookModal } from './BookModal';

export function CatalogSection({ onAgregar }) {
  const [catActiva, setCatActiva] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [libroModal, setLibroModal] = useState(null);
  const LIBROS = useLibrosPublicados();

  const conteos = useMemo(() => {
    const map = { todos: LIBROS.length };
    for (const l of LIBROS) map[l.cat] = (map[l.cat] || 0) + 1;
    return map;
  }, [LIBROS]);

  const librosFiltrados = useMemo(() => {
    const q = norm(busqueda.trim());
    return LIBROS.filter(
      (l) =>
        (catActiva === 'todos' || l.cat === catActiva) &&
        (!q || norm(`${l.titulo} ${l.sub} ${l.desc}`).includes(q))
    );
  }, [LIBROS, catActiva, busqueda]);

  return (
    <section className="band" id="libros">
      <div className="wrap">
        <div className="cab rv">
          <div>
            <span className="over">Catálogo completo</span>
            <h2>Los libros de Miguel</h2>
            <p>
              Dieciocho libros para leer, subrayar y regalar. Cada uno a $10.000. Filtrá por tema,
              tocá cualquiera para ver su detalle y sumalos a tu pedido.
            </p>
          </div>
          <a className="btn b-ghost" href="#pedido">
            Ir a mi pedido
          </a>
        </div>

        <div className="cat-bar rv">
          <div className="filtros" role="tablist" aria-label="Filtrar libros por tema">
            {Object.entries(CATS).map(([k, label]) => (
              <button
                key={k}
                type="button"
                className={`filtro${catActiva === k ? ' activo' : ''}`}
                role="tab"
                aria-selected={catActiva === k}
                onClick={() => setCatActiva(k)}
              >
                {label}
                <em>({conteos[k] || 0})</em>
              </button>
            ))}
          </div>

          <div className="buscar-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              className="buscar"
              type="search"
              placeholder="Buscar libro..."
              aria-label="Buscar libro por título o tema"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </div>

        <div className="grid">
          {librosFiltrados.length ? (
            librosFiltrados.map((l) => (
              <BookCard
                key={l.id}
                libro={l}
                onVer={setLibroModal}
                onAgregar={onAgregar}
              />
            ))
          ) : (
            <p className="sin-res">
              No encontramos libros con esa búsqueda. Probá con otro título o limpiá el filtro.
            </p>
          )}
        </div>
      </div>

      <BookModal
        libro={libroModal}
        onClose={() => setLibroModal(null)}
        onAgregar={onAgregar}
      />
    </section>
  );
}

