"use client"

import { useEffect, useState } from "react"
import { PlanCards, CycleToggle, FALLBACK_PLANS, Plan } from "@/components/plan-cards"

export function HomePricing() {
  const [plans, setPlans] = useState<Plan[]>(FALLBACK_PLANS)
  const [cycle, setCycle] = useState<"month" | "year">("month")

  useEffect(() => {
    fetch("/api/plans").then((r) => r.json()).then((d) => { if (d.plans?.length) setPlans(d.plans) }).catch(() => {})
  }, [])

  return (
    <section id="planos" className="py-12 sm:py-16">
      <div className="max-w-content mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <p className="text-brand-primary mb-1 text-xs font-semibold uppercase tracking-[0.6px]">Planos e preços</p>
          <h2 className="font-display font-semibold text-[28px] text-text-primary">Simples e transparente</h2>
          <p className="text-text-secondary mt-2">7 dias grátis no nível Pro. Sem cartão. Cancele quando quiser — reembolso de 7 dias.</p>
          <div className="mt-6 flex justify-center"><CycleToggle cycle={cycle} setCycle={setCycle} /></div>
        </div>
        <PlanCards plans={plans} cycle={cycle} onSelect={() => { window.location.href = "/login?mode=signup" }} ctaLabel={(p) => (p.slug === "inicial" ? "Começar grátis" : "Assinar")} />
        <p className="text-text-tertiary text-center mt-6 max-w-[640px] mx-auto text-sm">Pagamento seguro via Stripe · Nota fiscal automática · Sem cobrança por armazenamento.</p>
      </div>
    </section>
  )
}
