"use client"

import { Check } from "lucide-react"

export type Plan = {
  slug: string; name: string; description?: string
  price_month: number; price_year: number; features: string[]; highlighted: boolean
}

export const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 })

export const FALLBACK_PLANS: Plan[] = [
  { slug: "inicial", name: "Inicial", description: "Autônomo / testar", price_month: 0, price_year: 0, highlighted: false,
    features: ["1 número de WhatsApp", "50 leads/mês", "2 membros", "Funil até 4 etapas", "Caixa de conversas", "Histórico de 30 dias"] },
  { slug: "starter", name: "Starter", description: "Pequeno negócio", price_month: 8900, price_year: 85400, highlighted: false,
    features: ["1 número de WhatsApp", "500 leads/mês", "3 membros", "Funil ilimitado", "Captura automática de leads", "Respostas rápidas"] },
  { slug: "pro", name: "Pro", description: "Equipe de vendas / PME", price_month: 24900, price_year: 239000, highlighted: true,
    features: ["3 números de WhatsApp", "Leads ilimitados", "10 membros + distribuição", "Automações por etapa", "Insights com IA", "Integração Meta Ads", "API de integração"] },
  { slug: "enterprise", name: "Enterprise", description: "Operação / multi-equipe", price_month: 69900, price_year: 671000, highlighted: false,
    features: ["Números ilimitados", "Membros ilimitados", "Marca própria (white-label)", "SSO e auditoria", "Webhooks e API ampliada", "Onboarding assistido (SLA)"] },
]

export function CycleToggle({ cycle, setCycle }: { cycle: "month" | "year"; setCycle: (c: "month" | "year") => void }) {
  return (
    <div className="inline-flex items-center gap-1 p-1 rounded-full border border-secondary bg-surface-secondary">
      <button onClick={() => setCycle("month")} className={`px-5 py-1.5 rounded-full text-sm transition ${cycle === "month" ? "bg-brand-primary text-on-brand font-medium" : "text-text-secondary hover:text-text-primary"}`}>Mensal</button>
      <button onClick={() => setCycle("year")} className={`px-5 py-1.5 rounded-full text-sm transition flex items-center gap-1.5 ${cycle === "year" ? "bg-brand-primary text-on-brand font-medium" : "text-text-secondary hover:text-text-primary"}`}>
        Anual <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-brand-tertiary text-brand-primary">−20%</span>
      </button>
    </div>
  )
}

export function PlanCards({
  plans, cycle, currentSlug, onSelect, busy, ctaLabel,
}: {
  plans: Plan[]; cycle: "month" | "year"; currentSlug?: string
  onSelect: (slug: string) => void; busy?: string | null; ctaLabel?: (p: Plan) => string
}) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
      {plans.map((p) => {
        const price = cycle === "year" ? p.price_year : p.price_month
        const isCurrent = currentSlug === p.slug
        const free = p.slug === "inicial"
        return (
          <div key={p.slug} className={`relative flex flex-col rounded-xl border p-6 bg-surface-bg ${p.highlighted ? "border-brand-primary shadow-lg" : "border-secondary"}`}>
            {p.highlighted && <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[11px] font-semibold px-3 py-1 rounded-full bg-brand-tertiary border border-brand-primary/30 text-brand-primary">Mais popular</span>}
            <h3 className="font-display font-semibold text-xl text-text-primary">{p.name}</h3>
            {p.description && <p className="text-xs text-text-tertiary mt-1">{p.description}</p>}
            <div className="mt-3 flex items-end gap-1">
              <span className="text-4xl font-bold text-text-primary">{free ? "R$ 0" : brl(cycle === "year" ? Math.round(price / 12) : price)}</span>
              {!free && <span className="text-text-tertiary text-sm mb-1">/mês</span>}
            </div>
            {!free && cycle === "year" && <p className="text-xs text-text-tertiary mt-1">{brl(price)} cobrado anualmente</p>}
            {free && <p className="text-xs text-text-tertiary mt-1">7 dias grátis no nível Pro</p>}
            <button onClick={() => onSelect(p.slug)} disabled={isCurrent || busy === p.slug}
              className={`mt-5 w-full py-2.5 rounded-md text-sm font-medium font-ui transition disabled:cursor-not-allowed ${isCurrent ? "bg-bg-subtle text-text-tertiary" : p.highlighted ? "bg-brand-primary text-on-brand hover:bg-brand-hover" : "border border-primary text-text-primary hover:bg-bg-hover"}`}
              style={isCurrent ? { backgroundColor: "var(--bg-subtle)" } : undefined}>
              {busy === p.slug ? "Aguarde…" : isCurrent ? "Plano atual" : ctaLabel ? ctaLabel(p) : free ? "Começar grátis" : "Assinar"}
            </button>
            <ul className="mt-6 space-y-2.5 text-sm flex-1">
              {p.features.map((f, i) => (<li key={i} className="flex gap-2 text-text-secondary"><Check className="h-4 w-4 text-success shrink-0 mt-0.5" /><span>{f}</span></li>))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}
