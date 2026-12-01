import { realpathSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Windows: terminal papkani `c:\...` (kichik harf) deb bersa, Vite bir modulni ikki xil yo'l
// bilan ko'radi va React ikki marta jamlanadi -> build'da oq ekran. Yo'lni haqiqiy ko'rinishga keltiramiz.
process.chdir(realpathSync.native(process.cwd()))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // strictPort: port band bo'lsa boshqasiga o'tib ketmaydi (aks holda CORS buziladi)
  server: { port: 5000, strictPort: true },
})