export function AuthorSection() {
  return (
    <section className="band autor" id="autor">
      <div className="wrap au">
        <figure className="placa rv">
          <img
            src="media/miguel-oyola.jpg"
            alt="Pastor Miguel Oyola"
            width="1024"
            height="1024"
            loading="lazy"
          />
        </figure>
        <div className="rv">
          <span className="over">El autor</span>
          <h2>Miguel Oyola</h2>
          <p className="texto" style={{ marginTop: 20 }}>
            Miguel Oyola es pastor de la iglesia <strong>Cita con la Vida</strong>. Desde el púlpito y
            desde sus libros enseña la Palabra de una manera simple y directa, para que cada persona
            pueda aplicarla en su casa, su trabajo y su familia.
          </p>
          <p className="texto">
            En sus redes comparte mensajes, devocionales y novedades de los libros.
          </p>
          <a
            className="btn b-rojo ig"
            href="https://www.instagram.com/migueloyola7/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
            </svg>
            Seguilo en @migueloyola7
          </a>
        </div>
      </div>
    </section>
  );
}

