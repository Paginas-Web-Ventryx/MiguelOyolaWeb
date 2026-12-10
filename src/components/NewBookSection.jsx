import { useState } from 'react';
import { plata } from '../data/libros';
import { useLibro } from '../precios';

export function NewBookSection({ onAgregar }) {
  const { precio, sinStock, oculto } = useLibro('cuando');
  const [agregado, setAgregado] = useState(false);

  const handleAgregar = () => {
    onAgregar('cuando');
    setAgregado(true);
    setTimeout(() => setAgregado(false), 1200);
  };

  return (
    <section className="band nuevo-libro" id="nuevo">
      <div className="wrap nl">
        <figure className="rv">
          <img
            src="media/libro-cuando-dios.jpg"
            alt="Libro Cuando Dios responde sin responder, de Miguel Oyola, con tapa negra de rompecabezas y una pieza que falta"
            width="1000"
            height="1111"
            loading="lazy"
          />
          <figcaption>El último libro de Miguel</figcaption>
        </figure>
        <div className="rv">
          <span className="over">El nuevo libro</span>
          <h2>
            La pieza que <span>falta</span>
          </h2>
          <p className="texto" style={{ marginTop: 20 }}>
            Hay oraciones que parecen quedar sin respuesta. Pedimos, esperamos y el silencio se hace
            largo. En <em>Cuando Dios responde sin responder</em>, Miguel Oyola acompaña al lector en
            esa espera y lo invita a mirar el rompecabezas completo: lo que Dios hace mientras parece
            que no hace nada.
          </p>
          <p className="cita">El silencio de Dios no es su ausencia.</p>
          <ul className="datos">
            <li>Miguel Oyola</li>
            <li>Libro nuevo</li>
            <li>Envíos a todo el país</li>
          </ul>
          <div className="ctas">
            <button type="button" className="btn b-rojo" onClick={handleAgregar} disabled={sinStock}>
              {oculto ? 'No disponible por ahora' : sinStock ? 'Sin stock' : agregado ? '¡Agregado!' : `Agregar al pedido · ${plata(precio)}`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

