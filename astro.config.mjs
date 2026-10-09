import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://iberdrola.luckyfox.design',
  output: 'static',
  build: { inlineStylesheets: 'never' },
});
