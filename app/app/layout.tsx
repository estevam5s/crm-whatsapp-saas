"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"
import {
  LayoutDashboard, MessageCircle, KanbanSquare, Link2, Megaphone, Users,
  CreditCard, Shield, LogOut, Loader2, Menu, X, Home, PanelLeft, PanelLeftClose,
} from "lucide-react"
import { isAdminEmail, hasValidProof } from "@/lib/tfa"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin, sub, signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => { try { setCollapsed(localStorage.getItem("zapfunil-sidebar-collapsed") === "1") } catch {} }, [])
  const toggleCollapsed = () => setCollapsed((p) => { const n = !p; try { localStorage.setItem("zapfunil-sidebar-collapsed", n ? "1" : "0") } catch {} ; return n })

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=" + encodeURIComponent(pathname))
    // 2FA Telegram (SecSaaS): admin valida o código antes de acessar a área
    else if (!loading && user && isAdminEmail(user.email) && !hasValidProof())
      router.replace(`/2fa?email=${encodeURIComponent(user.email || "")}&redirect=${encodeURIComponent(pathname)}`)
  }, [loading, user, router, pathname])

  const needs2fa = !!user && isAdminEmail(user.email) && !hasValidProof()
  if (loading || !user || needs2fa) {
    return <div className="min-h-screen bg-surface-bg grid place-items-center"><Loader2 className="size-6 text-brand-primary animate-spin" /></div>
  }

  const nav = [
    { href: "/app", label: "Painel", icon: LayoutDashboard },
    { href: "/app/conversas", label: "Conversas", icon: MessageCircle },
    { href: "/app/funil", label: "Funil", icon: KanbanSquare },
    { href: "/app/conexao", label: "Conexão", icon: Link2 },
    { href: "/app/integracoes", label: "Integrações", icon: Megaphone },
    { href: "/app/time", label: "Time", icon: Users },
    { href: "/app/billing", label: "Planos", icon: CreditCard },
    ...(isAdmin ? [{ href: "/app/admin", label: "Admin", icon: Shield }] : []),
  ]

  const planLabel = isAdmin ? "Enterprise" : sub?.trial_active ? "Teste Pro" : (sub?.plan?.name || "Inicial")

  const rowCls = (active: boolean) =>
    `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-ui transition ${collapsed ? "lg:justify-center lg:gap-0 lg:px-0" : ""} ${active ? "bg-brand-primary text-on-brand" : "text-text-secondary hover:text-text-primary hover:bg-bg-subtle"}`

  return (
    <div className="min-h-screen bg-brand-tertiary/40 flex">
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 ${collapsed ? "w-60 lg:w-16" : "w-60"} bg-surface-bg border-r border-secondary flex flex-col transition-all ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className={`h-14 flex items-center border-b border-secondary ${collapsed ? "lg:justify-center lg:px-0 justify-between px-5" : "justify-between px-5"}`}>
          <Link href="/" className="flex items-center gap-2 text-text-primary font-semibold">
            <img src="/brand-logo.png" alt="ZapFunil" className="size-7 rounded-lg object-contain shrink-0" /> {!collapsed && "ZapFunil"}
          </Link>
          <button onClick={toggleCollapsed} title={collapsed ? "Mostrar rotas" : "Esconder rotas"} aria-label={collapsed ? "Mostrar rotas" : "Esconder rotas"} className={`hidden lg:flex text-text-tertiary hover:text-text-primary ${collapsed ? "lg:hidden" : ""}`}><PanelLeftClose className="size-5" /></button>
          <button onClick={() => setOpen(false)} className="lg:hidden text-text-tertiary"><X className="size-5" /></button>
        </div>
        {collapsed && (
          <button onClick={toggleCollapsed} title="Mostrar rotas" aria-label="Mostrar rotas" className="mx-auto mt-2 hidden lg:grid size-9 place-items-center rounded-md text-text-tertiary hover:bg-bg-subtle hover:text-text-primary"><PanelLeft className="size-5" /></button>
        )}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto overscroll-contain">
          {nav.map((n) => {
            const active = pathname === n.href
            return (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} title={collapsed ? n.label : undefined} className={rowCls(active)}>
                <n.icon className="size-[18px] shrink-0" /> {!collapsed && n.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-3 border-t border-secondary space-y-1">
          {!collapsed && sub?.trial_active && !isAdmin && (
            <div className="mb-1 rounded-lg bg-brand-tertiary border border-brand-primary/20 px-3 py-2">
              <p className="text-xs text-brand-primary font-medium">Teste Pro ativo</p>
              <Link href="/app/billing" className="text-[11px] text-brand-primary hover:underline">Assinar para manter →</Link>
            </div>
          )}
          {!collapsed && (
            <div className="px-3 py-2 rounded-md bg-bg-subtle mb-1">
              <p className="text-xs text-text-tertiary truncate">{user.email}</p>
              <p className="text-xs text-brand-primary font-medium mt-0.5">Plano: {planLabel}</p>
            </div>
          )}
          <Link href="/" title={collapsed ? "Voltar ao site" : undefined} className={rowCls(false)}>
            <Home className="size-[18px] shrink-0" /> {!collapsed && "Voltar ao site"}
          </Link>
          <button onClick={() => { signOut(); router.push("/") }} title={collapsed ? "Sair" : undefined} className={`w-full ${rowCls(false)}`}>
            <LogOut className="size-[18px] shrink-0" /> {!collapsed && "Sair"}
          </button>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden h-14 flex items-center gap-3 px-5 border-b border-secondary bg-surface-bg">
          <button onClick={() => setOpen(true)} className="text-text-secondary"><Menu className="size-6" /></button>
          <span className="font-semibold text-text-primary">ZapFunil</span>
        </header>
        <main className="flex-1 min-h-0 overflow-y-auto bg-brand-tertiary/30">{children}</main>
      </div>
    </div>
  )
}
