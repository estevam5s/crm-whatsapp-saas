"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useAuth, authFetch } from "@/contexts/auth-context"
import { Users, MessageCircle, Link2, TrendingUp, Loader2, ArrowRight } from "lucide-react"

const STAGE_LABELS: Record<string, string> = {
  novo: "Novo", em_conversa: "Em conversa", qualificado: "Qualificado",
  proposta: "Proposta enviada", ganho: "Fechado ganho", perdido: "Fechado perdido",
}
const STAGE_COLORS: Record<string, string> = {
  novo: "#7d2dae", em_conversa: "#3b82f6", qualificado: "#eab308",
  proposta: "#f97316", ganho: "#187839", perdido: "#dc0c0c",
}

export default function PainelPage() {
  const { sub } = useAuth()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    authFetch("/api/dashboard").then((r) => r.json()).then((d) => { setData(d); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="grid place-items-center py-20"><Loader2 className="size-6 text-brand-primary animate-spin" /></div>

  const cards = [
    { label: "Leads ativos", value: data?.active_leads ?? 0, icon: Users },
    { label: "Conversas hoje", value: data?.conversations_today ?? 0, icon: MessageCircle },
    { label: "WhatsApp conectados", value: data?.connections ?? 0, icon: Link2 },
    { label: "Total de leads", value: data?.total_leads ?? 0, icon: TrendingUp },
  ]
  const byStage = data?.by_stage || {}
  const maxStage = Math.max(1, ...Object.values(byStage).map((v) => Number(v)))

  return (
    <div className="max-w-content mx-auto px-6 py-8">
      <h1 className="font-display font-semibold text-2xl text-text-primary">Painel</h1>
      <p className="text-sm text-text-tertiary mt-1">Visão geral do seu WhatsApp e funil de vendas.</p>

      {data?.connections === 0 && (
        <Link href="/app/conexao" className="mt-6 flex items-center justify-between rounded-xl border border-brand-primary/30 bg-brand-tertiary px-5 py-4 hover:shadow-sm transition">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-lg bg-brand-primary grid place-items-center"><Link2 className="size-5 text-on-brand" /></div>
            <div>
              <p className="font-medium text-text-primary">Conecte seu WhatsApp para começar</p>
              <p className="text-sm text-text-secondary">As conversas viram leads automaticamente no funil.</p>
            </div>
          </div>
          <ArrowRight className="size-5 text-brand-primary" />
        </Link>
      )}

      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-secondary bg-surface-bg p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-tertiary">{c.label}</span>
              <div className="size-8 rounded-lg bg-brand-tertiary grid place-items-center"><c.icon className="size-4 text-brand-primary" /></div>
            </div>
            <p className="mt-3 text-3xl font-bold text-text-primary">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-secondary bg-surface-bg p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-semibold text-text-primary">Funil de vendas</h2>
            <Link href="/app/funil" className="text-sm text-brand-primary hover:underline flex items-center gap-1">Ver funil <ArrowRight className="size-3.5" /></Link>
          </div>
          <div className="space-y-3">
            {Object.keys(STAGE_LABELS).map((s) => {
              const n = Number(byStage[s] || 0)
              return (
                <div key={s} className="flex items-center gap-3">
                  <span className="w-32 text-sm text-text-secondary flex items-center gap-2 shrink-0">
                    <span className="size-2 rounded-full" style={{ background: STAGE_COLORS[s] }} /> {STAGE_LABELS[s]}
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-bg-subtle overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(n / maxStage) * 100}%`, background: STAGE_COLORS[s] }} />
                  </div>
                  <span className="w-8 text-right text-sm font-medium text-text-primary">{n}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-xl border border-secondary bg-surface-bg p-6">
          <h2 className="font-display font-semibold text-text-primary mb-1">Taxa de conversão</h2>
          <p className="text-sm text-text-tertiary mb-4">Leads fechados como ganho</p>
          <div className="flex items-end gap-2">
            <span className="text-5xl font-bold text-brand-primary">{data?.conversion ?? 0}%</span>
          </div>
          <div className="mt-6 pt-4 border-t border-secondary space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-text-secondary">Mensagens (7 dias)</span><span className="font-medium text-text-primary">{data?.messages_7d ?? 0}</span></div>
            <div className="flex justify-between"><span className="text-text-secondary">Plano atual</span><span className="font-medium text-text-primary">{sub?.trial_active ? "Teste Pro" : sub?.plan?.name || "Inicial"}</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}
