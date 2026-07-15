"use client"

import { Suspense, useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import AuthExperience from "@/components/auth-experience"

export const dynamic = "force-dynamic"

const HERO = "https://images.unsplash.com/photo-1611746872915-64382b5c76da?w=1400&q=80" // WhatsApp/vendas/chat

export default function LoginPage() {
  return <Suspense fallback={null}><Inner /></Suspense>
}

function Inner() {
  const router = useRouter()
  const params = useSearchParams()
  const next = params.get("next") || "/app"
  const { signIn, signInWithGoogle, signUp } = useAuth()
  const [mode, setMode] = useState<"login" | "register">(params.get("mode") === "signup" ? "register" : "login")
  useEffect(() => { if (params.get("mode") === "signup") setMode("register") }, [params])

  async function onLogin(email: string, password: string) {
    const { error } = await signIn(email, password)
    if (error) return typeof error === "string" ? error : "E-mail ou senha incorretos."
    router.push(next)
  }
  async function onRegister({ name, email, password }: { name: string; email: string; password: string }) {
    const { error } = await signUp(email, password, name)
    if (error) return typeof error === "string" ? error : (error as { message?: string })?.message || "Não foi possível criar a conta."
    router.push("/app/conexao?welcome=1")
  }
  async function onGoogle() { await signInWithGoogle() }

  return (
    <AuthExperience
      mode={mode}
      appName="ZapFunil"
      logoSrc="/brand-logo.png"
      siteUrl="/"
      heroImageSrc={HERO}
      heroTagline="Organize suas vendas no WhatsApp com um funil de verdade."
      accent="#16a34a"
      onLogin={onLogin}
      onRegister={onRegister}
      onGoogle={onGoogle}
      onSwitchMode={() => setMode((m) => (m === "login" ? "register" : "login"))}
    />
  )
}
