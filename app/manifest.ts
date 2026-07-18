import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return { name: 'ZapFunil — CRM para WhatsApp', short_name: 'ZapFunil', description: 'Organize seus leads do WhatsApp num funil de vendas visual, com automações.', start_url: '/', display: 'standalone', background_color: '#0a1410', theme_color: '#10b981', icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '/icon.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' }] }
}
