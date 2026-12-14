import { useState, useEffect } from 'react';

export function Navbar({ totalLibros, onCuenta }) {
  const [solido, setSolido] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolido(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav id="nav" className={solido ? 'solido' : ''} aria-label="Principal">
      <a className="marca" href="#inicio">
        <i aria-hidden="true" />
        Miguel Oyola
      </a>
      <ul>
        <li><a href="#inicio">Nuevo libro</a></li>
        <li><a href="#libros">Libros</a></li>
        <li><a href="#autor">El autor</a></li>
        <li><a href="#pedido">Envíos</a></li>
      </ul>
      <div className="nav-der">
        <button
          type="button"
          className="btn b-rojo cuenta-btn"
          onClick={onCuenta}
          aria-label={totalLibros ? `Mi cuenta: ${totalLibros} ${totalLibros === 1 ? 'libro elegido' : 'libros elegidos'}` : 'Mi cuenta'}
          title="Tu pedido, tus pedidos anteriores y tus datos"
        >
          <span className="t">Mi </span>cuenta
          {totalLibros > 0 && <b>{totalLibros}</b>}
        </button>
      </div>
    </nav>
  );
}

