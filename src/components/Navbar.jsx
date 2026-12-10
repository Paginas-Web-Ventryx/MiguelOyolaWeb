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
        <li><a href="#nuevo">Nuevo libro</a></li>
        <li><a href="#libros">Libros</a></li>
        <li><a href="#autor">El autor</a></li>
        <li><a href="#pedido">Envíos</a></li>
      </ul>
      <div className="nav-der">
        <button type="button" className="btn cuenta-btn" onClick={onCuenta} aria-label="Mi cuenta">
          <span className="t">Mi </span>cuenta
        </button>
        <a className="btn b-rojo pedbtn" href="#pedido">
          <span className="t">Mi </span>pedido <b>{totalLibros}</b>
        </a>
      </div>
    </nav>
  );
}

