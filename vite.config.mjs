import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function injectSearchVerificationMeta() {
  return {
    name: 'inject-search-verification-meta',
    transformIndexHtml(html) {
      const tags = [];
      const googleToken = (process.env.VITE_GOOGLE_SITE_VERIFICATION || '').trim();
      const bingToken = (process.env.VITE_BING_VERIFICATION || '').trim();
      if (googleToken) {
        tags.push({
          tag: 'meta',
          attrs: { name: 'google-site-verification', content: googleToken },
          injectTo: 'head',
        });
      }
      if (bingToken) {
        tags.push({
          tag: 'meta',
          attrs: { name: 'msvalidate.01', content: bingToken },
          injectTo: 'head',
        });
      }
      return { html, tags };
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), injectSearchVerificationMeta()],
  build: {
    sourcemap: false,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/') || id.includes('node_modules/react-router-dom')) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/gsap')) {
            return 'gsap-vendor';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    port: Number(process.env.VITE_PORT) || 5173,
    proxy: {
      '/api': {
        target: `http://localhost:${process.env.API_PORT || 3001}`,
        changeOrigin: true,
      },
    },
  },
});
