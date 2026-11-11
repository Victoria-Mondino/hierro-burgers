import { defineConfig } from 'vite';
import { content } from './src/content.js';
import { renderHead, renderNav, renderBuild, renderInfo, renderBox, renderFooter, logoSvg } from './src/render-html.js';

// Vuelca content.js dentro de index.html (dev y build).
// Vite reinicia el server solo cuando cambia content.js.
const injectContent = () => ({
  name: 'hierro-content',
  transformIndexHtml(html) {
    return html
      .replace('<!--HEAD-->', renderHead(content))
      .replace('<!--PRELOADER-->', logoSvg('logo-pre', 'Cargando HIERRO'))
      .replace('<!--NAV-->', renderNav(content))
      .replace('<!--BUILD-->', renderBuild(content))
      .replace('<!--INFO-->', renderInfo(content))
      .replace('<!--BOX-->', renderBox(content))
      .replace('<!--FOOTER-->', renderFooter(content));
  },
});

export default defineConfig({
  plugins: [injectContent()],
  base: './', // rutas relativas: funciona en cualquier carpeta o hosting
  server: { port: 5191 },
  build: { target: 'es2020' },
});
