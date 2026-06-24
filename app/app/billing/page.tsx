"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { useAuth, authFetch } from "@/contexts/auth-context"
import { PlanCards, CycleToggle, FALLBACK_PLANS, Plan } from "@/components/plan-cards"
import { CheckCircle2, CreditCard, Loader2, ShieldCheck } from "lucide-react"

function BillingInner() {
  const { sub, reload } = useAuth()
  const params = useSearchParams()
  const [plans, setPlans] = useState<Plan[]>(FALLBACK_PLANS)
  const [cycle, setCycle] = useState<"month" | "year">("month")
  const [busy, setBusy] = useState<string | null>(null)
  const [portalLoading, setPortalLoading] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    authFetch("/api/plans").then((r) => r.json()).then((d) => { if (d.plans?.length) setPlans(d.plans) }).catch(() => {})
    if (params.get("success")) { setNotice("Assinatura confirmada! Obrigado."); reload() }
    if (params.get("canceled")) setNotice("Checkout cancelado.")
  }, [params, reload])

  async function subscribe(slug: string) {
    if (slug === "inicial") return
    setBusy(slug)
    try {
      const r = await authFetch("/api/checkout", { method: "POST", body: JSON.stringify({ slug, cycle }) })
      const d = await r.json()
      if (d.url) window.location.href = d.url
      else { setNotice(d.error || "Erro ao iniciar checkout."); setBusy(null) }
    } catch { setNotice("Falha de conexão."); setBusy(null) }
  }

  async function openPortal() {
    setPortalLoading(true)
    try {
      const r = await authFetch("/api/portal", { method: "POST" })
      const d = await r.json()
      if (d.url) window.location.href = d.url
      else setNotice(d.error || "Abra uma assinatura primeiro.")
    } catch { setNotice("Falha de conexão.") } finally { setPortalLoading(false) }
  }

  // admin é tratado como Enterprise; usuários pagos usam o plano resolvido; demais "inicial"
  const currentSlug = sub?.is_admin ? "enterprise" : (sub?.plan?.slug || sub?.subscription?.plan_slug || "inicial")
  const isPaid = !sub?.is_admin && currentSlug !== "inicial" && sub?.subscription?.status && ["active", "trialing"].includes(sub.subscription.status)
  const refundUntil = sub?.subscription?.refund_eligible_until

  return (
    <div className="max-w-content mx-auto px-6 py-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display font-semibold text-2xl text-text-primary">Planos e cobrança</h1>
          <p className="text-sm text-text-tertiary mt-1">
            {sub?.is_admin ? "Conta de administrador — acesso Enterprise completo." : sub?.trial_active ? "Você está no teste gratuito com acesso ao nível Pro." : `Plano atual: ${sub?.plan?.name || "Inicial"}.`}
          </p>
        </div>
        {isPaid && (
          <button onClick={openPortal} disabled={portalLoading} className="flex items-center gap-2 px-4 py-2.5 rounded-md border border-primary text-text-primary text-sm font-medium hover:bg-bg-hover transition">
            {portalLoading ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />} Gerenciar assinatura
          </button>
        )}
      </div>

      {notice && <div className="mt-5 rounded-md border border-brand-primary/30 bg-brand-tertiary px-4 py-3 text-sm text-brand-primary flex items-center gap-2"><CheckCircle2 className="size-4" /> {notice}</div>}

      {refundUntil && new Date(refundUntil) > new Date() && (
        <div className="mt-5 rounded-md border border-success/25 bg-success-muted px-4 py-3 text-sm text-success flex items-center gap-2">
          <ShieldCheck className="size-4" /> Garantia de reembolso ativa até {new Date(refundUntil).toLocaleDateString("pt-BR")}.
        </div>
      )}

      <div className="mt-8 flex justify-center"><CycleToggle cycle={cycle} setCycle={setCycle} /></div>
      <div className="mt-10">
        <PlanCards plans={plans} cycle={cycle} currentSlug={currentSlug} onSelect={subscribe} busy={busy}
          ctaLabel={(p) => (p.slug === "inicial" ? "Grátis" : currentSlug === p.slug ? "Plano atual" : "Assinar")} />
      </div>
      <p className="mt-8 text-center text-xs text-text-tertiary">Pagamento seguro via Stripe · Garantia de reembolso de 7 dias · Sem cobrança por armazenamento</p>
    </div>
  )
}

export default function BillingPage() {
  return <Suspense fallback={<div className="grid place-items-center py-20"><Loader2 className="size-6 text-brand-primary animate-spin" /></div>}><BillingInner /></Suspense>
}
