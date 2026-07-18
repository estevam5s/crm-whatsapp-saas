import "./globals.css"
import ChatWidgetMount from "@/components/ChatWidgetMount";
import { CookieConsent } from "@/components/cookie-consent";
import { Funnel_Display, Montserrat, Inter } from "next/font/google"
import type React from "react"
import type { Metadata } from "next"
import { AuthProvider } from "@/contexts/auth-context"
import { createAdminClient } from "@/lib/supabase"

const display = Funnel_Display({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-display" })
const body = Montserrat({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body" })
const ui = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-ui" })

const SITE = "https://crm-whatsapp-saas-jade.vercel.app"
const DESC = "Conecte o WhatsApp da sua equipe, transforme conversas em leads e organize o funil de vendas. CRM de WhatsApp em português. Comece grátis."
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "ZapFunil — CRM para WhatsApp", template: "%s · ZapFunil" },
  description: DESC,
  keywords: ["CRM WhatsApp", "funil de vendas WhatsApp", "gestão de leads WhatsApp", "vendas pelo WhatsApp", "atendimento WhatsApp"],
  manifest: "/manifest.webmanifest",
  openGraph: { type: "website", locale: "pt_BR", url: SITE, siteName: "ZapFunil", title: "ZapFunil — CRM para WhatsApp", description: DESC, images: [{ url: `${SITE}/icon.png`, width: 1200, height: 630, alt: "ZapFunil" }] },
  twitter: { card: "summary_large_image", title: "ZapFunil — CRM para WhatsApp", description: DESC, images: [`${SITE}/icon.png`] },
  robots: { index: true, follow: true },
}

async function brandCss(): Promise<string> {
  try {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return ""
    const { data } = await createAdminClient().from("brand_settings").select("*").eq("id", 1).maybeSingle()
    if (!data) return ""
    const v: string[] = []
    const map: Record<string, string> = { logo_site_px: "--logo-site", logo_login_px: "--logo-login", logo_dashboard_px: "--logo-dashboard", logo_admin_px: "--logo-admin", favicon_px: "--favicon-size" }
    for (const [col, cssvar] of Object.entries(map)) if ((data as any)[col]) v.push(`${cssvar}:${(data as any)[col]}px`)
    return v.length ? `:root{${v.join(";")}}` : ""
  } catch { return "" }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const css = await brandCss()
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable} ${ui.variable}`}>
      {css && <head><style dangerouslySetInnerHTML={{ __html: css }} /></head>}
      <body className="font-body antialiased">
        <AuthProvider>{children}</AuthProvider>
      <ChatWidgetMount appName="ZapFunil" accent="#10b981" /><CookieConsent /></body>
    </html>
  )
}
