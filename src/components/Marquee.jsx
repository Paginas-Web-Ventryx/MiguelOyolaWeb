export function Marquee() {
  const items = [
    'Cuando Dios responde sin responder',
    'La ley y el orden',
    'Padre Nuestro',
    'Generación Selfie',
    'Trascendentes',
    'El mejor negocio de tu vida',
    'Miguel Oyola',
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

