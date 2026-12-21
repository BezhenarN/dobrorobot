import { defineConfig } from 'vite'

export default defineConfig({
  root: '.',
  // Относительный base — работает и в локальной разработке (сайт из корня),
  // и на GitHub Pages (сайт из подпути /dobrorobot/), без absoluta-пути
  base: './',
  build: {
    outDir: 'dist'
  }
})
