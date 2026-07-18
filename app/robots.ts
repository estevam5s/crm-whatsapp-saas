import type { MetadataRoute } from 'next'
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: '*', allow: '/', disallow: ['/app', '/api', '/2fa'] }, sitemap: 'https://crm-whatsapp-saas-jade.vercel.app/sitemap.xml' } }
