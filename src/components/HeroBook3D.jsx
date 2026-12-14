import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { plata } from '../data/libros';
import { useLibro, useLibrosPublicados } from '../precios';

function fondoPuzzle(c, W, H, base) {
  c.fillStyle = base;
  c.fillRect(0, 0, W, H);
  const p = W / 6.5;
  c.strokeStyle = '#00000088';
  c.lineWidth = Math.max(2, W / 260);
  for (let y = 0; y < H + p; y += p) {
    for (let x = 0; x < W + p; x += p) {
      const par = ((x / p + y / p) | 0) % 2;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + p * 0.38, y);
      c.arc(x + p * 0.5, y - (par ? 1 : -1) * p * 0.06, p * 0.13, Math.PI, 0, par === 0);
      c.lineTo(x + p, y);
      c.moveTo(x, y);
      c.lineTo(x, y + p * 0.38);
      c.arc(
        x + (((x / p) | 0) % 2 ? 1 : -1) * p * 0.06,
        y + p * 0.5,
        p * 0.13,
        -Math.PI / 2,
        Math.PI / 2,
        ((y / p) | 0) % 2 === 0
      );
      c.lineTo(x, y + p);
      c.stroke();
    }
  }
  const g = c.createRadialGradient(W * 0.5, H * 0.45, W * 0.1, W * 0.5, H * 0.5, W * 0.9);
  g.addColorStop(0, '#ffffff10');
  g.addColorStop(1, '#00000060');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}

function pintarTapa(cv2, img) {
  const c = cv2.getContext('2d');
  const W = cv2.width;
  const H = cv2.height;
  if (img.complete && img.naturalWidth) {
    c.drawImage(img, 0, 0, W, H);
    return true;
  }
  fondoPuzzle(c, W, H, '#2c2d31');
  c.textAlign = 'center';
  c.fillStyle = '#e3262b';
  c.font = `800 ${W * 0.06}px Montserrat, sans-serif`;
  c.fillText('CUANDO', W / 2, H * 0.25);
  c.fillStyle = '#fff';
  c.font = `800 ${W * 0.105}px Montserrat, sans-serif`;
  c.fillText('DIOS RESPONDE', W / 2, H * 0.31);
  c.fillStyle = '#e3262b';
  c.font = `800 ${W * 0.06}px Montserrat, sans-serif`;
  c.fillText('SIN RESPONDER', W / 2, H * 0.36);
  c.font = `700 ${W * 0.045}px Montserrat, sans-serif`;
  c.fillText('M I G U E L   O Y O L A', W / 2, H * 0.95);
  return false;
}

function pintarLomo(cv2) {
  const c = cv2.getContext('2d');
  const W = cv2.width;
  const H = cv2.height;
  c.fillStyle = '#232428';
  c.fillRect(0, 0, W, H);
  const g = c.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#00000070');
  g.addColorStop(0.25, '#ffffff12');
  g.addColorStop(0.8, '#00000010');
  g.addColorStop(1, '#00000070');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.save();
  c.translate(W / 2, 0);
  c.rotate(Math.PI / 2);
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  const t = W * 0.3;
  c.font = `800 ${t}px Montserrat, sans-serif`;
  c.fillStyle = '#e3262b';
  c.fillText('CUANDO', H * 0.07, 0);
  let x = H * 0.07 + c.measureText('CUANDO ').width;
  c.fillStyle = '#fff';
  c.fillText('DIOS RESPONDE', x, 0);
  x += c.measureText('DIOS RESPONDE ').width;
  c.fillStyle = '#e3262b';
  c.fillText('SIN RESPONDER', x, 0);
  c.font = `700 ${t * 0.8}px Montserrat, sans-serif`;
  c.textAlign = 'right';
  c.fillStyle = '#e3262b';
  c.fillText('MIGUEL OYOLA', H * 0.93, 0);
  c.restore();
}

function pintarContratapa(cv2, img) {
  const c = cv2.getContext('2d');
  const W = cv2.width;
  const H = cv2.height;
  if (img.complete && img.naturalWidth) {
    c.save();
    c.translate(W, 0);
    c.scale(-1, 1);
    c.drawImage(img, 0, H * 0.45, img.naturalWidth, img.naturalHeight * 0.5, 0, 0, W, H);
    c.restore();
    c.fillStyle = '#0d0d10b8';
    c.fillRect(0, 0, W, H);
  } else {
    fondoPuzzle(c, W, H, '#1f2024');
  }
  const k = W / 700;
  c.textAlign = 'left';
  c.fillStyle = '#e3262b';
  c.font = `800 ${26 * k}px Montserrat, sans-serif`;
  c.fillText('CUANDO DIOS RESPONDE', 70 * k, 170 * k);
  c.fillText('SIN RESPONDER', 70 * k, 206 * k);
  c.fillStyle = '#e9e9ec';
  c.font = `500 ${23 * k}px Lora, Georgia, serif`;
  [
    'Hay oraciones que parecen quedar sin',
    'respuesta. Pedimos, esperamos, y el',
    'silencio se hace largo.',
    '',
    'Este libro te invita a mirar el',
    'rompecabezas completo: lo que Dios',
    'hace mientras parece que no hace nada.',
  ].forEach((l, i) => c.fillText(l, 70 * k, (280 + i * 38) * k));
  c.fillStyle = '#fff';
  c.font = `700 ${22 * k}px Montserrat, sans-serif`;
  c.fillText('MIGUEL OYOLA', 70 * k, 640 * k);
  c.fillStyle = '#e3262b';
  c.fillRect(70 * k, 656 * k, 60 * k, 4 * k);
  c.fillStyle = '#fff';
  c.fillRect(W - 300 * k, H - 210 * k, 230 * k, 130 * k);
  c.fillStyle = '#111';
  for (let x = 0, i = 0; x < 200 * k; i++) {
    const w = ((i * 7) % 3 + 1) * 2.4 * k;
    if (i % 2 === 0) c.fillRect(W - 285 * k + x, H - 195 * k, w, 92 * k);
    x += w;
  }
}

function pintarPortadilla(cv2) {
  const c = cv2.getContext('2d');
  const W = cv2.width;
  const H = cv2.height;
  c.fillStyle = '#f7f3ea';
  c.fillRect(0, 0, W, H);
  const g = c.createLinearGradient(0, 0, W * 0.18, 0);
  g.addColorStop(0, '#0000002a');
  g.addColorStop(1, '#00000000');
  c.fillStyle = g;
  c.fillRect(0, 0, W * 0.18, H);
  c.textAlign = 'center';
  c.fillStyle = '#e3262b';
  c.font = `800 ${W * 0.05}px Montserrat, sans-serif`;
  c.fillText('CUANDO', W / 2, H * 0.36);
  c.fillStyle = '#16171a';
  c.font = `800 ${W * 0.085}px Montserrat, sans-serif`;
  c.fillText('DIOS RESPONDE', W / 2, H * 0.42);
  c.fillStyle = '#e3262b';
  c.font = `800 ${W * 0.05}px Montserrat, sans-serif`;
  c.fillText('SIN RESPONDER', W / 2, H * 0.47);
  c.fillStyle = '#16171a';
  c.font = `italic 500 ${W * 0.045}px Lora, Georgia, serif`;
  c.fillText('Miguel Oyola', W / 2, H * 0.6);
}

function pintarCantos(cv2, vertical) {
  const c = cv2.getContext('2d');
  const W = cv2.width;
  const H = cv2.height;
  c.fillStyle = '#efe9dc';
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < (vertical ? W : H); i += 2) {
    c.fillStyle = Math.random() < 0.5 ? '#d9d1c0' : '#f8f4ea';
    vertical ? c.fillRect(i, 0, 1, H) : c.fillRect(0, i, W, 1);
  }
}

const nuevoCanvas = (w, h, fn, ...args) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  fn(c, ...args);
  return c;
};

export function HeroBook3D({ onLoQuiero, onAgregar }) {
  const { precio, sinStock, oculto } = useLibro('cuando');
  const cantidadLibros = useLibrosPublicados().length;
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const slideRef = useRef(0);
  const [sin3D, setSin3D] = useState(false);
  const [slide, setSlide] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [agregado, setAgregado] = useState(false);

  useEffect(() => {
    slideRef.current = slide;
  }, [slide]);

  useEffect(() => {
    if (pausado || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setTimeout(() => {
      setSlide((s) => (s === 0 ? 1 : 0));
    }, 4000);
    return () => clearTimeout(id);
  }, [slide, pausado]);

  const handleAgregarSlide2 = () => {
    onAgregar('cuando');
    setAgregado(true);
    setTimeout(() => setAgregado(false), 1200);
  };

  useEffect(() => {
    const hero = heroRef.current;
    const cv = canvasRef.current;
    if (!hero) return;

    const terminarIntro = () => document.body.classList.remove('cargando');
    const fallbackTimer = setTimeout(terminarIntro, 8000);

    const angosto = () => hero.clientWidth < 760;
    const lugar = () => (angosto() ? { x: 0, y: 1.3, s: 0.6 } : { x: 2.05, y: 0, s: 0.92 });

    const ubicar = () => {
      const w = hero.clientWidth;
      const h = cv && cv.isConnected ? cv.clientHeight : window.innerHeight;
      const med = h / 2 / Math.tan((17.5 * Math.PI) / 180) / 9;
      const L = lugar();
      hero.style.setProperty('--x', `${w / 2 + L.x * med}px`);
      hero.style.setProperty('--y', `${h / 2 - L.y * med}px`);
      hero.style.setProperty('--d', `${3.3 * L.s * med * 1.5}px`);
    };

    ubicar();
    window.addEventListener('resize', ubicar, { passive: true });

    const LIVIANO =
      window.matchMedia('(max-width:760px)').matches ||
      (navigator.deviceMemory || 8) < 4 ||
      !!(navigator.connection && navigator.connection.saveData);

    const noWebGL =
      (navigator.deviceMemory || 8) <= 2 ||
      (() => {
        try {
          const c = document.createElement('canvas');
          return !(c.getContext('webgl') || c.getContext('experimental-webgl'));
        } catch {
          return true;
        }
      })();

    if (noWebGL || !cv) {
      setSin3D(true);
      const t = setTimeout(terminarIntro, 600);
      return () => {
        clearTimeout(fallbackTimer);
        clearTimeout(t);
        window.removeEventListener('resize', ubicar);
      };
    }

    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const TAPA = new Image();
    TAPA.src = 'media/tapa-cuando-dios.jpg';

    const render = new THREE.WebGLRenderer({
      canvas: cv,
      antialias: !LIVIANO && window.devicePixelRatio < 2,
      alpha: true,
      powerPreference: LIVIANO ? 'low-power' : 'high-performance',
    });
    let ratio = Math.min(window.devicePixelRatio, LIVIANO ? 1.5 : 2);
    render.setPixelRatio(ratio);
    render.outputColorSpace = THREE.SRGBColorSpace;

    const escena = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    cam.position.set(0, 0, 9);
    escena.add(new THREE.HemisphereLight(0xffffff, 0x222226, 0.85));
    const sol = new THREE.DirectionalLight(0xffffff, 0.95);
    sol.position.set(3, 4, 6);
    escena.add(sol);
    const contra = new THREE.PointLight(0xe3262b, 1.5, 14);
    contra.position.set(-3.5, 1.5, -3);
    escena.add(contra);

    const aniso = render.capabilities.getMaxAnisotropy();
    const aTex = (c) => {
      const t = new THREE.CanvasTexture(c);
      t.anisotropy = Math.min(LIVIANO ? 4 : 8, aniso);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };

    const cTapa = nuevoCanvas(704, 1024, pintarTapa, TAPA);
    const cLomo = nuevoCanvas(128, 1024, pintarLomo);
    const cContra = nuevoCanvas(704, 1024, pintarContratapa, TAPA);
    const cPort = nuevoCanvas(512, 744, pintarPortadilla);
    const tTapa = aTex(cTapa);
    const tLomo = aTex(cLomo);
    const tContra = aTex(cContra);
    const tPort = aTex(cPort);
    const tCantoV = aTex(nuevoCanvas(256, 256, pintarCantos, true));
    const tCantoH = aTex(nuevoCanvas(256, 256, pintarCantos, false));

    const repintar = () => {
      pintarTapa(cTapa, TAPA);
      pintarContratapa(cContra, TAPA);
      pintarLomo(cLomo);
      pintarPortadilla(cPort);
      [tTapa, tContra, tLomo, tPort].forEach((t) => {
        t.needsUpdate = true;
      });
    };
    if (TAPA.decode) TAPA.decode().then(repintar, () => {});
    else TAPA.onload = repintar;

    if (document.fonts) {
      document.fonts
        .load('800 40px Montserrat')
        .then(() => document.fonts.load('italic 500 20px Lora'))
        .then(repintar, () => {});
    }

    const W = 2;
    const H = 2.9;
    const D = 0.34;
    const t = 0.035;
    const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0.05, ...o });
    const mOscuro = M({ color: 0x1d1e21 });
    const mPapel = M({ color: 0xf2ede2, roughness: 0.95 });

    const libro = new THREE.Group();
    const hojas = new THREE.Mesh(
      new THREE.BoxGeometry(W - 0.05, H - 0.07, D - 2 * t - 0.004),
      [
        M({ map: tCantoV, roughness: 0.95 }),
        mPapel,
        M({ map: tCantoH, roughness: 0.95 }),
        M({ map: tCantoH, roughness: 0.95 }),
        M({ map: tPort, roughness: 0.9 }),
        mPapel,
      ]
    );
    hojas.position.x = 0.025;
    libro.add(hojas);

    const contratapa = new THREE.Mesh(
      new THREE.BoxGeometry(W, H, t),
      [mOscuro, mOscuro, mOscuro, mOscuro, mOscuro, M({ map: tContra })]
    );
    contratapa.position.z = -(D / 2 - t / 2);
    libro.add(contratapa);

    const lomo = new THREE.Mesh(
      new THREE.BoxGeometry(t, H, D),
      [mOscuro, M({ map: tLomo }), mOscuro, mOscuro, mOscuro, mOscuro]
    );
    lomo.position.x = -W / 2 + t / 2;
    libro.add(lomo);

    const bisagra = new THREE.Group();
    bisagra.position.set(-W / 2, 0, D / 2 - t / 2);
    libro.add(bisagra);

    const tapa = new THREE.Mesh(
      new THREE.BoxGeometry(W, H, t),
      [mOscuro, mOscuro, mOscuro, mOscuro, M({ map: tTapa, roughness: 0.5 }), M({ color: 0x18191c })]
    );
    tapa.position.x = W / 2;
    bisagra.add(tapa);

    const grupo = new THREE.Group();
    grupo.add(libro);
    escena.add(grupo);

    const forma = new THREE.Shape();
    forma.moveTo(-0.5, -0.5);
    forma.lineTo(-0.13, -0.5);
    forma.absarc(0, -0.6, 0.164, 2.486, 0.656, false);
    forma.lineTo(0.5, -0.5);
    forma.lineTo(0.5, -0.13);
    forma.absarc(0.4, 0, 0.164, -0.915, 0.915, true);
    forma.lineTo(0.5, 0.5);
    forma.lineTo(0.13, 0.5);
    forma.absarc(0, 0.6, 0.164, -0.656, 3.797, false);
    forma.lineTo(-0.5, 0.5);
    forma.lineTo(-0.5, 0.13);
    forma.absarc(-0.4, 0, 0.164, 2.226, -2.226, true);
    forma.lineTo(-0.5, -0.5);

    const gPieza = new THREE.ExtrudeGeometry(forma, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
      curveSegments: LIVIANO ? 6 : 12,
    });
    gPieza.center();

    const mPieza = M({ color: 0x1f2024, roughness: 0.6 });
    const mRoja = M({ color: 0xe3262b, roughness: 0.45 });
    const piezas = [];
    for (let i = 0, n = LIVIANO ? 8 : 16; i < n; i++) {
      const m = new THREE.Mesh(gPieza, i === 0 ? mRoja : mPieza);
      const s = 0.28 + Math.random() * 0.32;
      m.scale.setScalar(i === 0 ? 0.42 : s);
      m.position.set((Math.random() - 0.5) * 11, (Math.random() - 0.5) * 7, -2 - Math.random() * 4);
      m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      m.userData = { v: 0.15 + Math.random() * 0.35, r: (Math.random() - 0.5) * 0.8 };
      piezas.push(m);
      escena.add(m);
    }

    let ry = 0;
    let vy = 0;
    let rx = 0;
    let arr = null;
    let movido = 0;
    let abierto = 0;
    let abrir = 0;
    let ancho = 0;
    let alto = 0;
    let visible = true;
    let fase = 'entra';
    let ti = 0;
    let salto = false;
    let rafId = 0;

    const onDown = (e) => {
      arr = { x: e.clientX, y: e.clientY };
      movido = 0;
      cv.setPointerCapture(e.pointerId);
    };
    const onMove = (e) => {
      if (!arr) return;
      const dx = e.clientX - arr.x;
      const dy = e.clientY - arr.y;
      movido += Math.abs(dx) + Math.abs(dy);
      vy = dx * 0.012;
      rx = Math.max(-0.5, Math.min(0.5, rx + dy * 0.004));
      arr = { x: e.clientX, y: e.clientY };
    };
    const onUp = () => {
      if (arr && movido < 6 && fase === 'sitio') abrir = abrir ? 0 : 1;
      arr = null;
    };
    const onCancel = () => {
      arr = null;
    };

    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onCancel);

    const visObserver = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    visObserver.observe(cv);

    const reloj = new THREE.Clock();
    const medida = { n: 0, s: 0 };
    const suave = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
    const sale = (k) => 1 - (1 - k) ** 3;

    const cuadro = () => {
      rafId = requestAnimationFrame(cuadro);
      if (!visible || slideRef.current !== 0) return;
      if (LIVIANO && fase === 'sitio' && !arr && (salto = !salto)) return;

      if (cv.clientWidth !== ancho || cv.clientHeight !== alto) {
        ancho = cv.clientWidth;
        alto = cv.clientHeight;
        render.setSize(ancho, alto, false);
        cam.aspect = ancho / alto;
        cam.updateProjectionMatrix();
        ubicar();
      }

      const dt = Math.min(0.05, reloj.getDelta());
      const tt = reloj.elapsedTime;
      if (ratio > 1) {
        medida.n++;
        medida.s += dt;
        if (medida.n === 45) {
          if (medida.s / 45 > 1 / 40) {
            ratio = Math.max(1, ratio - 0.5);
            render.setPixelRatio(ratio);
            ancho = 0;
          }
          medida.n = 0;
          medida.s = 0;
        }
      }

      const L = lugar();
      const encaje = Math.min(1, (cam.aspect * 5.67 * 0.55) / W);

      if (fase === 'entra') {
        ti += dt;
        const k = Math.min(1, ti / 0.9);
        grupo.scale.setScalar(Math.max(0.001, sale(k) * encaje));
        grupo.position.set(0, 0, 0);
        ry = quieto ? -0.35 : -0.35 - (1 - suave(Math.min(1, ti / 2.6))) * Math.PI * 3;
        abierto = quieto
          ? 0
          : Math.sin(Math.PI * Math.max(0, Math.min(1, (ti - 2.1) / 1.4))) * 1.15;
        rx = 0;
        if (ti > (quieto ? 0.5 : 3.6)) {
          fase = 'va';
          ti = 0;
          terminarIntro();
        }
      } else if (fase === 'va') {
        ti += dt;
        const k = suave(Math.min(1, ti / 1.1));
        grupo.position.set(L.x * k, L.y * k, 0);
        grupo.scale.setScalar(encaje + (L.s - encaje) * k);
        if (k >= 1) fase = 'sitio';
      } else {
        grupo.position.x += (L.x - grupo.position.x) * 0.08;
        grupo.position.y += (L.y - grupo.position.y) * 0.08;
        grupo.scale.setScalar(grupo.scale.x + (L.s - grupo.scale.x) * 0.08);
        grupo.position.y += quieto ? 0 : Math.sin(tt * 1.3) * 0.0025;
        const vaiven = -0.38 + (quieto ? 0 : Math.sin(tt * 0.6) * 0.22);
        if (!arr) {
          vy *= 0.93;
          if (Math.abs(vy) < 0.01) {
            const obj = vaiven + Math.round((ry - vaiven) / (Math.PI * 2)) * Math.PI * 2;
            ry += (obj - ry) * 0.035;
          }
          rx *= 0.95;
        }
        ry += vy;
        abierto += (abrir * 1.25 - abierto) * 0.08;
      }

      libro.rotation.y = ry;
      libro.rotation.x = rx * 0.9 + (fase === 'sitio' && !quieto ? Math.sin(tt * 0.9) * 0.04 : 0);
      bisagra.rotation.y = -abierto;

      for (const m of piezas) {
        m.position.y += dt * m.userData.v * (fase === 'entra' ? 2.2 : 1) * (quieto ? 0 : 1);
        m.rotation.x += dt * m.userData.r;
        m.rotation.y += dt * 0.3;
        if (m.position.y > 4.5) {
          m.position.y = -4.5;
          m.position.x = (Math.random() - 0.5) * 11;
        }
      }

      render.render(escena, cam);
    };
    cuadro();

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(fallbackTimer);
      window.removeEventListener('resize', ubicar);
      visObserver.disconnect();
      cv.removeEventListener('pointerdown', onDown);
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerup', onUp);
      cv.removeEventListener('pointercancel', onCancel);
      [tTapa, tLomo, tContra, tPort, tCantoV, tCantoH].forEach((tx) => tx.dispose());
      gPieza.dispose();
      render.dispose();
    };
  }, []);

  return (
    <header
      className="hero"
      id="inicio"
      ref={heroRef}
      aria-roledescription="carousel"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
    >
      <div
        className="hero-track"
        style={{ transform: `translateX(-${slide * 50}%)` }}
      >
        <div className="hero-slide hero-slide-1" aria-hidden={slide !== 0}>
          <div className="halo" aria-hidden="true" />
          {sin3D ? (
            <img
              className="tapaplana"
              src="media/tapa-cuando-dios.jpg"
              alt="Tapa del libro Cuando Dios responde sin responder"
            />
          ) : (
            <canvas
              id="escena"
              ref={canvasRef}
              aria-label="El libro Cuando Dios responde sin responder en 3D. Arrastralo para girarlo, tocalo para abrirlo."
            />
          )}

          <div className="copy">
            <span className="nuevo">Nuevo libro</span>
            <h1>
              <small>Cuando</small>Dios responde<small>sin responder</small>
            </h1>
            <p className="sub">
              A veces orás y parece que el cielo guarda silencio. Este libro es para ese momento:
              cuando la respuesta no llega como esperabas, Dios igual está obrando.
            </p>
            <div className="precio">
              <b>{plata(precio)}</b>
              <span>Envíos a todo el país</span>
            </div>
            <div className="ctas">
              <button type="button" className="btn b-rojo" onClick={onLoQuiero} disabled={sinStock}>
                {oculto ? 'No disponible' : sinStock ? 'Sin stock' : 'Lo quiero'}
              </button>
              <a className="btn b-ghost" href="#libros">
                Ver los {cantidadLibros} libros
              </a>
            </div>
          </div>

          {!sin3D && <div className="pista">Arrastralo para girarlo · tocalo para abrirlo</div>}
        </div>

        <div className="hero-slide hero-slide-2" aria-hidden={slide !== 1}>
          <div className="wrap nl">
            <figure>
              <img
                src="media/libro-cuando-dios.jpg"
                alt="Libro Cuando Dios responde sin responder, de Miguel Oyola, con tapa negra de rompecabezas y una pieza que falta"
                width="1000"
                height="1111"
                loading="lazy"
              />
            </figure>
            <div>
              <h2>
                La pieza que <span>falta</span>
              </h2>
              <p className="texto" style={{ marginTop: 18 }}>
                Hay oraciones que parecen quedar sin respuesta. Pedimos, esperamos y el silencio se
                hace largo. En <em>Cuando Dios responde sin responder</em>, Miguel Oyola invita a
                mirar el rompecabezas completo: lo que Dios hace mientras parece que no hace nada.
              </p>
              <p className="cita">El silencio de Dios no es su ausencia.</p>
              <div className="ctas">
                <button
                  type="button"
                  className="btn b-rojo"
                  onClick={handleAgregarSlide2}
                  disabled={sinStock}
                >
                  {oculto
                    ? 'No disponible'
                    : sinStock
                      ? 'Sin stock'
                      : agregado
                        ? '¡Agregado!'
                        : `Agregar al pedido · ${plata(precio)}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="car-btn prev"
        aria-label="Diapositiva anterior"
        onClick={() => setSlide((s) => (s === 0 ? 1 : 0))}
      >
        ‹
      </button>
      <button
        type="button"
        className="car-btn next"
        aria-label="Siguiente diapositiva"
        onClick={() => setSlide((s) => (s === 1 ? 0 : 1))}
      >
        ›
      </button>

      <div className="car-dots" role="tablist" aria-label="Elegir vista del nuevo libro">
        <button
          type="button"
          className={`car-dot${slide === 0 ? ' activo' : ''}`}
          aria-label="Ver libro 3D"
          aria-selected={slide === 0}
          onClick={() => setSlide(0)}
        />
        <button
          type="button"
          className={`car-dot${slide === 1 ? ' activo' : ''}`}
          aria-label="Ver reseña La pieza que falta"
          aria-selected={slide === 1}
          onClick={() => setSlide(1)}
        />
      </div>
    </header>
  );
}

