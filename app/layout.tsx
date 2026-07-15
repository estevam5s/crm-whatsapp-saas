import "./globals.css"
import ChatWidgetMount from "@/components/ChatWidgetMount";
import { Funnel_Display, Montserrat, Inter } from "next/font/google"
import type React from "react"
import { AuthProvider } from "@/contexts/auth-context"

const display = Funnel_Display({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-display" })
const body = Montserrat({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body" })
const ui = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-ui" })

export const metadata = {
  title: "ZapFunil — CRM para WhatsApp",
  description:
    "Conecte o WhatsApp da sua equipe, transforme conversas em leads e organize o funil de vendas. CRM de WhatsApp em português. Comece grátis.",
  metadataBase: new URL("https://crm-whatsapp-saas.vercel.app"),
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable} ${ui.variable}`}>
      <body className="font-body antialiased">
        <AuthProvider>{children}</AuthProvider>
      <ChatWidgetMount appName="ZapFunil" accent="#10b981" /></body>
    </html>
  )
}
