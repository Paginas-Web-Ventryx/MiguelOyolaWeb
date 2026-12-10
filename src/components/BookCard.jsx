import { memo, useState } from 'react';
import { plata } from '../data/libros';
import { useLibro } from '../precios';

export const BookCard = memo(function BookCard({ libro, onVer, onAgregar }) {
  const [agregado, setAgregado] = useState(false);
  const { precio, sinStock } = useLibro(libro.id);

  const handleAgregar = () => {
    onAgregar(libro.id);
    setAgregado(true);
    setTimeout(() => setAgregado(false), 1200);
  };

  return (
    <article className="libro">
      <div className="acento" style={{ background: libro.color }} />
      <div className="foto" onClick={() => onVer(libro)}>
        {libro.nuevo && <span className="tag">Nuevo</span>}
        <img
          src={encodeURI(libro.foto)}
          alt={`Libro ${libro.titulo}, de Miguel Oyola`}
          loading="lazy"
        />
        <span className="ver-chip">Ver detalle</span>
      </div>
      <div className="cuerpo">
        <h3 onClick={() => onVer(libro)}>{libro.titulo}</h3>
        <span className="sub">{libro.sub}</span>
        <div className="pie">
          <b>{plata(precio)}</b>
          <button type="button" className="btn b-rojo" onClick={handleAgregar} disabled={sinStock} title={sinStock ? 'Sin stock por ahora' : 'Agregar al pedido'}>
            {sinStock ? 'Sin stock' : agregado ? '¡Agregado!' : 'Agregar'}
          </button>
        </div>
      </div>
    </article>
  );
});

