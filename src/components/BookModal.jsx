import { useEffect, useState } from 'react';
import { CATS, plata } from '../data/libros';
import { useLibro } from '../precios';

export function BookModal({ libro, onClose, onAgregar }) {
  const [abierto, setAbierto] = useState(false);
  const [agregado, setAgregado] = useState(false);
  const { precio, sinStock } = useLibro(libro?.id);

  useEffect(() => {
    if (!libro) {
      setAbierto(false);
      return;
    }
    setAgregado(false);
    const id = requestAnimationFrame(() => setAbierto(true));
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [libro, onClose]);

  if (!libro) return null;

  const handleAgregar = () => {
    onAgregar(libro.id);
    setAgregado(true);
    setTimeout(() => setAgregado(false), 1200);
  };

  return (
    <div
      className={`modal${abierto ? ' abierto' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mTitulo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <button
          type="button"
          className="modal-cerrar"
          aria-label="Cerrar detalle"
          onClick={onClose}
        >
          ×
        </button>
        <div className="modal-foto">
          <img
            src={encodeURI(libro.foto)}
            alt={`Libro ${libro.titulo}, de Miguel Oyola`}
          />
        </div>
        <div className="modal-info">
          <span className="modal-cat">{CATS[libro.cat] || ''}</span>
          <h3 id="mTitulo">{libro.titulo}</h3>
          <span className="modal-sub">{libro.sub}</span>
          <p className="modal-desc">{libro.desc}</p>
          <div className="modal-pie">
            <b>{plata(precio)}</b>
            <button type="button" className="btn b-rojo" onClick={handleAgregar} disabled={sinStock}>
              {sinStock ? 'Sin stock' : agregado ? '¡Agregado!' : 'Agregar al pedido'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

