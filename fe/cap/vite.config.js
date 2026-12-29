import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The demo shares its address (mohammoudca.github.io) with other sites, and sites on one address can read
// each other's browser storage. So the demo page may only run its own code and can't send anything out.
const demoPolicy = {
  name: 'demo-policy',
  apply: 'build',
  transformIndexHtml: () => [{
    tag: 'meta',
    injectTo: 'head-prepend',
    attrs: {
      'http-equiv': 'Content-Security-Policy',
      content: [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' data: https://fonts.gstatic.com",
        "img-src 'self' data: https:",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
      ].join('; '),
    },
  }],
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), process.env.VITE_DEMO && demoPolicy],
})
