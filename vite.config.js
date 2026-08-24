import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' -> las rutas quedan relativas y funciona en GitHub Pages
// sin importar el nombre del repositorio.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: 'dist' },
})
