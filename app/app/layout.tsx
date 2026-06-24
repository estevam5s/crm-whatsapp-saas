"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { useAuth, authFetch } from "@/contexts/auth-context"
import {
  LayoutDashboard, MessageCircle, KanbanSquare, Link2, Megaphone, Users,
  CreditCard, Shield, LogOut, Loader2, Menu, X,
} from "lucide-react"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin, sub, signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=" + encodeURIComponent(pathname))
  }, [loading, user, router, pathname])

  // semeia dados de demonstração na primeira entrada
  useEffect(() => {
    if (user) authFetch("/api/seed-demo", { method: "POST" }).catch(() => {})
  }, [user])

  if (loading || !user) {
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

  const planLabel = sub?.trial_active ? "Teste Pro" : (sub?.plan?.name || "Inicial")

  return (
    <div className="min-h-screen bg-brand-tertiary/40 flex">
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-60 bg-surface-bg border-r border-secondary flex flex-col transition-transform ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="h-14 flex items-center justify-between px-5 border-b border-secondary">
          <Link href="/" className="flex items-center gap-2 text-text-primary font-semibold">
            <div className="size-7 rounded-lg bg-brand-primary grid place-items-center"><MessageCircle className="size-4 text-on-brand" /></div> ZapFunil
          </Link>
          <button onClick={() => setOpen(false)} className="lg:hidden text-text-tertiary"><X className="size-5" /></button>
        </div>
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {nav.map((n) => {
            const active = pathname === n.href
            return (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-ui transition ${active ? "bg-brand-primary text-on-brand" : "text-text-secondary hover:text-text-primary hover:bg-bg-subtle"}`}>
                <n.icon className="size-[18px]" /> {n.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-3 border-t border-secondary">
          {sub?.trial_active && (
            <div className="mb-2 rounded-lg bg-brand-tertiary border border-brand-primary/20 px-3 py-2">
              <p className="text-xs text-brand-primary font-medium">Teste Pro ativo</p>
              <Link href="/app/billing" className="text-[11px] text-brand-primary hover:underline">Assinar para manter →</Link>
            </div>
          )}
          <div className="px-3 py-2 rounded-md bg-bg-subtle mb-2">
            <p className="text-xs text-text-tertiary truncate">{user.email}</p>
            <p className="text-xs text-brand-primary font-medium mt-0.5">Plano: {planLabel}</p>
          </div>
          <button onClick={() => { signOut(); router.push("/") }} className="flex w-full items-center gap-3 px-3 py-2 rounded-md text-sm text-text-secondary hover:text-text-primary hover:bg-bg-subtle transition">
            <LogOut className="size-[18px]" /> Sair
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
