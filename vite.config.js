import { defineConfig } from 'vite'

export default defineConfig({
  root: '.',
  // GitHub Pages отдаёт сайт из подпути /dobrorobot/ — все пути к ассетам
  // должны быть относительными к нему, иначе на проде ничего не загрузится
  base: '/dobrorobot/',
  build: {
    outDir: 'dist'
  }
})
