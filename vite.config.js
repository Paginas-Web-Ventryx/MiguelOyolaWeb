import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { LIBROS } from './src/data/libros.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// SEO: texto real dentro de #root para los buscadores (el mismo que muestra la página); React lo reemplaza al montar.
const textoInicial = {
  name: 'texto-inicial',
  transformIndexHtml: (html) =>
    html.replace(
      '<div id="root"></div>',
      `<div id="root"><style>@keyframes seo-ver{to{visibility:visible}}#seo-texto{visibility:hidden;animation:seo-ver 0s 8s forwards}</style><main id="seo-texto" class="wrap">
<h1>Cuando Dios responde sin responder</h1>
<p>A veces orás y parece que el cielo guarda silencio. Este libro es para ese momento: cuando la respuesta no llega como esperabas, Dios igual está obrando.</p>
<h2>Los libros de Miguel</h2>
${LIBROS.map((l) => `<h3>${esc(l.titulo)}</h3><p>${esc(l.sub)}. ${esc(l.desc)}</p>`).join('\n')}
<h2>Miguel Oyola</h2>
<p>Miguel Oyola es pastor de la iglesia Cita con la Vida. Desde el púlpito y desde sus libros enseña la Palabra de una manera simple y directa, para que cada persona pueda aplicarla en su casa, su trabajo y su familia.</p>
<p><a href="https://www.instagram.com/migueloyola7/">Instagram @migueloyola7</a></p>
</main></div>`
    ),
};

export default defineConfig({
  plugins: [react(), textoInicial],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
});

