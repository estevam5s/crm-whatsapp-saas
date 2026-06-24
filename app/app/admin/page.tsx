"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth, authFetch } from "@/contexts/auth-context"
import { Users, CreditCard, Link2, MessageCircle, Loader2, Shield } from "lucide-react"

type Totals = { users: number; paid: number; events: number; connections: number; leads: number; messages: number }
type UserRow = { id: string; email: string; full_name: string | null; plan_slug: string | null; created_at: string; subscription: any }

export default function AdminPage() {
  const { isAdmin, loading } = useAuth()
  const router = useRouter()
  const [totals, setTotals] = useState<Totals | null>(null)
  const [byPlan, setByPlan] = useState<Record<string, number>>({})
  const [users, setUsers] = useState<UserRow[]>([])
  const [busy, setBusy] = useState(true)

  useEffect(() => { if (!loading && !isAdmin) router.replace("/app") }, [loading, isAdmin, router])

  useEffect(() => {
    if (!isAdmin) return
    Promise.all([
      authFetch("/api/admin?view=overview").then((r) => r.json()),
      authFetch("/api/admin?view=users").then((r) => r.json()),
    ]).then(([ov, us]) => {
      setTotals(ov.totals); setByPlan(ov.byPlan || {}); setUsers(us.users || [])
    }).finally(() => setBusy(false))
  }, [isAdmin])

  if (loading || !isAdmin) return <div className="grid place-items-center py-20"><Loader2 className="size-6 text-brand-primary animate-spin" /></div>

  const cards = [
    { label: "Usuários", value: totals?.users, icon: Users },
    { label: "Assinantes pagos", value: totals?.paid, icon: CreditCard },
    { label: "WhatsApp conectados", value: totals?.connections, icon: Link2 },
    { label: "Mensagens", value: totals?.messages, icon: MessageCircle },
  ]

  return (
    <div className="max-w-content mx-auto px-6 py-8">
      <div className="flex items-center gap-2">
        <Shield className="size-6 text-brand-primary" />
        <h1 className="font-display font-semibold text-2xl text-text-primary">Painel administrativo</h1>
      </div>
      <p className="text-sm text-text-tertiary mt-1">Visão geral do ZapFunil.</p>

      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-secondary bg-surface-bg p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-tertiary">{c.label}</span>
              <c.icon className="size-4 text-brand-primary" />
            </div>
            <p className="mt-3 text-3xl font-bold text-text-primary">{busy ? "—" : (c.value ?? 0)}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-secondary bg-surface-bg p-5">
        <h2 className="font-display font-semibold text-text-primary">Assinantes por plano</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {Object.keys(byPlan).length === 0 && <span className="text-sm text-text-tertiary">Nenhum assinante pago ainda.</span>}
          {Object.entries(byPlan).map(([slug, n]) => (
            <span key={slug} className="px-3 py-1.5 rounded-lg bg-brand-tertiary text-brand-primary text-sm capitalize">{slug}: <strong>{n}</strong></span>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-secondary bg-surface-bg overflow-hidden">
        <div className="px-5 py-4 border-b border-secondary"><h2 className="font-display font-semibold text-text-primary">Usuários ({users.length})</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-text-tertiary bg-bg-faint">
              <tr>
                <th className="px-5 py-3 font-medium">E-mail</th>
                <th className="px-5 py-3 font-medium">Nome</th>
                <th className="px-5 py-3 font-medium">Plano</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Criado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(0,0,0,0.05)]">
              {users.map((u) => (
                <tr key={u.id} className="text-text-secondary">
                  <td className="px-5 py-3 text-text-primary">{u.email}</td>
                  <td className="px-5 py-3">{u.full_name || "—"}</td>
                  <td className="px-5 py-3 capitalize">{u.subscription?.plan_slug || u.plan_slug || "inicial"}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${u.subscription?.status === "active" ? "bg-success-muted text-success" : u.subscription?.status === "trialing" ? "bg-brand-tertiary text-brand-primary" : "bg-bg-subtle text-text-tertiary"}`}>
                      {u.subscription?.status || "—"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-text-tertiary">{new Date(u.created_at).toLocaleDateString("pt-BR")}</td>
                </tr>
              ))}
              {!busy && users.length === 0 && <tr><td colSpan={5} className="px-5 py-8 text-center text-text-tertiary">Nenhum usuário.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
