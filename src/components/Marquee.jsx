export function Marquee() {
  const items = [
    'La ley y el orden',
    'Padre Nuestro',
    'Generación Selfie',
    'Trascendentes',
    'El mejor negocio de tu vida',
    'Soltero y sin apuro',
    'Cita con la Vida',
  ];

  return (
    <div className="cinta" aria-hidden="true">
      <div>
        {[...items, ...items].map((txt, idx) => (
          <span key={idx}>
            {idx > 0 && <em>✦</em>}
            {txt}
          </span>
        ))}
      </div>
    </div>
  );
}

