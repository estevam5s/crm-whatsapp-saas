"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  MessageCircle, ArrowRight, Check, Zap, Users, KanbanSquare, Bot, BarChart3, ShieldCheck,
  Smartphone, Star, ChevronDown, AlertTriangle,
} from "lucide-react"
import { HomePricing } from "@/components/home-pricing"
import { ScrollFX } from "@/components/landing/scroll-fx"
import { FeedbackWidget } from "@/components/feedback-widget"

const PROBLEMS = [
  "Conversas importantes se perdem no meio de centenas de chats",
  "A equipe não registra os leads — fica tudo na cabeça",
  "Você não sabe em que etapa cada cliente parou",
  "Sem relatório, é impossível saber o que está convertendo",
]

const STEPS = [
  { n: "01", icon: Smartphone, title: "Conecte o WhatsApp", desc: "Cada vendedor conecta o número em segundos pela API oficial da Meta." },
  { n: "02", icon: MessageCircle, title: "As conversas viram leads", desc: "Toda conversa entra na caixa unificada e vira um lead automaticamente." },
  { n: "03", icon: KanbanSquare, title: "Gerencie o funil", desc: "Arraste o lead pelas etapas e acompanhe o resultado em tempo real." },
]

const FEATURES = [
  { icon: MessageCircle, title: "Caixa de conversas unificada", desc: "Todos os atendimentos da equipe em um só lugar, organizados por contato." },
  { icon: KanbanSquare, title: "Funil de vendas visual", desc: "Arraste leads entre etapas (kanban) e veja onde cada negócio está." },
  { icon: Zap, title: "Captura automática de leads", desc: "Cada nova conversa vira um lead no funil, sem digitar nada." },
  { icon: Bot, title: "Insights com IA", desc: "Resumo da conversa e sugestão da próxima ação para fechar mais rápido." },
  { icon: Users, title: "Equipe e distribuição", desc: "Convide vendedores e distribua os atendimentos automaticamente." },
  { icon: BarChart3, title: "Relatórios por vendedor", desc: "Acompanhe conversões, tempo de resposta e desempenho de cada um." },
]

const STATS = [
  { v: "3x", l: "mais leads convertidos", s: "vs. gestão por planilha" },
  { v: "5min", l: "para conectar o WhatsApp", s: "sem instalar nada" },
  { v: "100%", l: "das conversas registradas", s: "nada se perde" },
  { v: "0", l: "planilhas necessárias", s: "tudo no painel" },
]

const TESTIMONIALS = [
  { q: "Parei de cobrar relatório da equipe. Agora vejo tudo no funil em tempo real.", n: "Renata M.", r: "Gestora comercial" },
  { q: "Conectamos 4 vendedores em 10 minutos. As conversas viram lead sozinhas.", n: "Carlos A.", r: "Dono de imobiliária" },
  { q: "O resumo com IA me diz qual cliente atender primeiro. Fechei 30% mais.", n: "Júlia P.", r: "Consultora de vendas" },
]

const FAQ = [
  { q: "Preciso instalar algo no celular da equipe?", a: "Não. A conexão é feita pela API oficial do WhatsApp (Meta), direto pelo painel." },
  { q: "É seguro? Respeita as regras do WhatsApp?", a: "Sim. Usamos a WhatsApp Cloud API oficial da Meta, em conformidade com os Termos de Serviço e a LGPD." },
  { q: "Posso testar antes de pagar?", a: "Sim. São 7 dias grátis com acesso ao nível Pro, sem cartão de crédito." },
  { q: "Como funciona a cobrança?", a: "Preço fixo por conta (não por usuário no Pro). Cancele quando quiser, com reembolso de 7 dias." },
]

function Nav() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 10)
    window.addEventListener("scroll", h); return () => window.removeEventListener("scroll", h)
  }, [])
  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-surface-bg/95 backdrop-blur-xl shadow-sm" : "bg-transparent"}`}>
      <div className="max-w-content mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link href="/" className="font-body font-semibold text-text-primary text-lg flex items-center gap-1.5">
          <span className="size-7 rounded-lg bg-brand-primary grid place-items-center"><MessageCircle className="size-4 text-on-brand" /></span>
          ZapFunil
        </Link>
        <div className="hidden md:flex items-center gap-7 text-sm font-ui font-medium text-text-secondary">
          <a href="#como" className="hover:text-text-primary transition-colors">Como funciona</a>
          <a href="#beneficios" className="hover:text-text-primary transition-colors">Benefícios</a>
          <a href="#planos" className="hover:text-text-primary transition-colors">Planos</a>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-ui font-medium text-text-secondary hover:text-text-primary">Entrar</Link>
          <Link href="/login?mode=signup" className="btn-primary text-xs px-3 py-1.5 min-h-8 rounded-md">Começar grátis</Link>
        </div>
      </div>
    </nav>
  )
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-secondary">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between py-5 text-left group">
        <span className="text-text-primary font-medium text-sm">{q}</span>
        <ChevronDown className={`size-4 text-text-tertiary transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="pb-5 text-text-secondary text-sm">{a}</div>}
    </div>
  )
}

export default function Home() {
  return (
    <main className="bg-brand-tertiary min-h-screen">
      <ScrollFX />
      <Nav />

      {/* Hero */}
      <section className="relative overflow-hidden pt-8 pb-12 lg:pt-12 lg:pb-20 bg-gradient-to-b from-brand-tertiary/60 to-transparent">
        <div className="pointer-events-none absolute -top-32 left-[6%] h-80 w-[520px] rounded-full bg-emerald-400/20 blur-[130px]" />
        <div className="pointer-events-none absolute -top-16 right-[4%] h-72 w-[440px] rounded-full bg-teal-400/15 blur-[120px]" />
        <div className="relative z-10 max-w-content mx-auto px-4 lg:px-6">
          <div className="lg:flex lg:items-start lg:gap-16">
            <div className="lg:flex-1 lg:pt-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-primary/20 bg-white/70 px-3 py-1 mb-5 shadow-sm backdrop-blur dark:bg-white/5">
                <span className="text-xs font-medium text-brand-primary">CRM de WhatsApp para equipes de vendas</span>
              </div>
              <h1 className="font-display font-semibold text-text-primary text-[40px] sm:text-[44px] leading-[1.12] tracking-[-0.02em]">
                Conecte o WhatsApp.<br /><span className="text-brand-primary">O funil cuida do resto.</span>
              </h1>
              <p className="text-text-secondary text-base leading-relaxed mt-5 max-w-xl">
                Conecte o WhatsApp da equipe, transforme cada conversa em lead e acompanhe o funil de vendas
                em um painel só. Pare de perder cliente no meio do chat.
              </p>
              <div className="flex items-center gap-3 flex-wrap mt-6">
                <Link href="/login?mode=signup" className="btn-primary text-sm px-4 py-2 min-h-9 rounded-md">Começar grátis <ArrowRight className="size-4" /></Link>
                <a href="#como" className="bg-surface-bg text-text-primary border border-secondary text-sm px-4 py-2 min-h-9 rounded-md font-ui font-medium hover:bg-bg-hover transition flex items-center gap-2">Ver como funciona</a>
              </div>
              <p className="text-text-tertiary text-xs mt-3">grátis · sem cartão · setup em 5 min</p>
              <div className="flex items-center gap-3 mt-6">
                <div className="flex -space-x-2">
                  {["RM", "CA", "JP", "+"].map((a) => (
                    <div key={a} className="w-9 h-9 rounded-full bg-brand-primary text-on-brand flex items-center justify-center text-xs font-bold border-2 border-white">{a}</div>
                  ))}
                </div>
                <p className="text-sm text-text-secondary"><strong className="text-text-primary">2.400+</strong> vendedores já conectados</p>
              </div>
            </div>

            {/* Mockup */}
            <div className="w-full lg:w-[460px] lg:shrink-0 mt-10 lg:mt-0">
              <div className="bg-surface-bg rounded-xl border border-secondary shadow-2xl overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-2.5 border-b border-secondary">
                  <span className="size-2.5 rounded-full bg-danger/60" /><span className="size-2.5 rounded-full bg-warning/60" /><span className="size-2.5 rounded-full bg-success/60" />
                  <span className="ml-2 text-xs text-text-tertiary">app.zapfunil.com</span>
                </div>
                <div className="p-4 grid grid-cols-4 gap-2">
                  {["Novo", "Conversa", "Qualificado", "Proposta"].map((s, i) => (
                    <div key={s} className="bg-surface-secondary rounded-lg p-2">
                      <p className="text-[10px] font-semibold text-text-tertiary mb-2">{s}</p>
                      {Array.from({ length: 3 - (i % 2) }).map((_, j) => (
                        <div key={j} className="bg-surface-bg border border-secondary rounded-md p-2 mb-1.5">
                          <div className="h-1.5 w-12 bg-brand-primary/30 rounded mb-1" />
                          <div className="h-1 w-8 bg-text-tertiary/20 rounded" />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problema */}
      <section className="py-12 sm:py-16 bg-surface-bg">
        <div className="max-w-content mx-auto px-4 sm:px-6">
          <p className="text-text-tertiary mb-1 text-xs font-semibold uppercase tracking-[0.6px]">O problema</p>
          <h2 className="font-display font-semibold text-[24px] mb-6 text-text-primary">Se você vende pelo WhatsApp, isso soa familiar…</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {PROBLEMS.map((p) => (
              <div key={p} className="flex items-center gap-3 bg-surface-bg rounded-xl px-4 sm:px-5 py-3 sm:py-4 border border-secondary">
                <div className="w-9 h-9 rounded-lg bg-danger-muted flex items-center justify-center shrink-0"><AlertTriangle className="size-4 text-danger" /></div>
                <span className="text-sm text-text-primary">{p}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section id="como" className="py-12 sm:py-16">
        <div className="max-w-content mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <p className="text-brand-primary mb-1 text-xs font-semibold uppercase tracking-[0.6px]">Como funciona</p>
            <h2 className="font-display font-semibold text-[28px] text-text-primary">Do WhatsApp ao painel em 3 passos</h2>
            <p className="text-text-secondary mt-2">Sem instalação, sem configuração complexa.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {STEPS.map((s) => (
              <div key={s.n} className="relative bg-surface-bg rounded-xl border border-secondary p-6">
                <span className="text-brand-primary font-bold text-3xl opacity-40">{s.n}</span>
                <div className="w-10 h-10 rounded-xl bg-brand-tertiary flex items-center justify-center mt-3 mb-4"><s.icon className="size-5 text-brand-primary" /></div>
                <h3 className="font-display text-text-primary font-semibold mb-2">{s.title}</h3>
                <p className="text-text-secondary text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefícios */}
      <section id="beneficios" className="py-12 sm:py-16 bg-surface-bg">
        <div className="max-w-content mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <p className="text-brand-primary mb-1 text-xs font-semibold uppercase tracking-[0.6px]">Benefícios</p>
            <h2 className="font-display font-semibold text-[28px] text-text-primary">Tudo que sua equipe precisa para vender mais</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-surface-bg rounded-xl border border-secondary p-5 sm:p-6 hover:border-brand-primary/30 hover:shadow-sm transition-all duration-200">
                <div className="w-10 h-10 rounded-xl bg-brand-tertiary flex items-center justify-center mb-4"><f.icon className="size-5 text-brand-primary" /></div>
                <h3 className="font-display text-text-primary font-semibold text-base mb-2">{f.title}</h3>
                <p className="text-text-secondary text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Resultados */}
      <section className="py-12 sm:py-16">
        <div className="max-w-content mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <p className="text-brand-primary mb-1 text-xs font-semibold uppercase tracking-[0.6px]">Resultados</p>
            <h2 className="font-display font-semibold text-[28px] text-text-primary">Números que falam por si</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {STATS.map((s) => (
              <div key={s.l} className="text-center bg-surface-bg rounded-xl border border-secondary p-4 sm:p-6">
                <p className="text-brand-primary text-4xl font-bold">{s.v}</p>
                <p className="text-text-primary mt-2 text-sm font-medium">{s.l}</p>
                <p className="text-text-tertiary mt-1 text-xs hidden sm:block">{s.s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Depoimentos */}
      <section className="py-12 sm:py-16 bg-surface-bg">
        <div className="max-w-content mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {TESTIMONIALS.map((t) => (
              <div key={t.n} className="bg-surface-bg rounded-xl border border-secondary p-5 sm:p-6 flex flex-col">
                <div className="flex gap-0.5 mb-4">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-4 fill-warning text-warning" />)}</div>
                <p className="text-text-primary flex-1">&ldquo;{t.q}&rdquo;</p>
                <div className="flex items-center gap-3 mt-5 pt-5 border-t border-secondary">
                  <div className="w-9 h-9 rounded-full bg-brand-primary text-on-brand flex items-center justify-center text-xs font-bold">{t.n.split(" ").map((x) => x[0]).join("")}</div>
                  <div><p className="text-sm font-semibold text-text-primary">{t.n}</p><p className="text-xs text-text-tertiary">{t.r}</p></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="bg-surface-bg"><HomePricing /></div>

      {/* FAQ */}
      <section className="py-16 bg-brand-tertiary">
        <div className="max-w-[640px] mx-auto px-6">
          <h2 className="font-display font-semibold text-[28px] text-center mb-8 text-text-primary">Perguntas frequentes</h2>
          {FAQ.map((f) => <FaqItem key={f.q} {...f} />)}
        </div>
      </section>

      <footer className="border-t border-secondary bg-surface-bg">
        <div className="max-w-content mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xs">
            <Link href="/" className="font-body font-semibold text-text-primary">ZapFunil</Link>
            <p className="text-text-tertiary text-sm mt-2">CRM de WhatsApp para transformar conversas em vendas. Não substitui o atendimento humano.</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-500">🔒 SSL Secured</span>
              <span className="inline-flex items-center gap-1 rounded-full border border-brand-primary/30 bg-brand-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-brand-primary">🛡️ LGPD Compliant</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-12 gap-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-text-tertiary">Produto</p>
              <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                <li><a href="#recursos" className="hover:text-text-primary">Recursos</a></li>
                <li><a href="#como" className="hover:text-text-primary">Como funciona</a></li>
                <li><Link href="/login" className="hover:text-text-primary">Entrar</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-text-tertiary">Legal</p>
              <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                <li><Link href="/legal/termos" className="hover:text-text-primary">Termos de Uso</Link></li>
                <li><Link href="/legal/privacidade" className="hover:text-text-primary">Política de Privacidade</Link></li>
                <li><Link href="/legal/cookies" className="hover:text-text-primary">Política de Cookies</Link></li>
                <li><Link href="/legal/lgpd" className="hover:text-text-primary">LGPD</Link></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-secondary">
          <div className="max-w-content mx-auto px-4 sm:px-6 py-5 text-xs text-text-tertiary">© {new Date().getFullYear()} ZapFunil. Todos os direitos reservados. · Em conformidade com a LGPD.</div>
        </div>
      </footer>
      <FeedbackWidget />
    </main>
  )
}
