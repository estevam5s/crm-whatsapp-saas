"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { authFetch } from "@/contexts/auth-context"
import { Plus, Loader2, X, GripVertical, KanbanSquare, Link2 } from "lucide-react"

type Lead = { id: string; name: string; phone: string | null; stage: string; value: number; note: string | null }

const STAGES = [
  { key: "novo", label: "Novo", color: "#7d2dae" },
  { key: "em_conversa", label: "Em conversa", color: "#3b82f6" },
  { key: "qualificado", label: "Qualificado", color: "#eab308" },
  { key: "proposta", label: "Proposta enviada", color: "#f97316" },
  { key: "ganho", label: "Fechado ganho", color: "#187839" },
  { key: "perdido", label: "Fechado perdido", color: "#dc0c0c" },
]
const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 })

export default function FunilPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [dragId, setDragId] = useState<string | null>(null)
  const [showNew, setShowNew] = useState(false)

  const load = useCallback(async () => {
    const r = await authFetch("/api/leads")
    if (r.ok) setLeads((await r.json()).leads || [])
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  async function move(id: string, stage: string) {
    setLeads((ls) => ls.map((l) => l.id === id ? { ...l, stage } : l))
    await authFetch("/api/leads", { method: "PATCH", body: JSON.stringify({ id, stage }) })
  }

  async function createLead(name: string, phone: string, stage: string) {
    const r = await authFetch("/api/leads", { method: "POST", body: JSON.stringify({ name, phone, stage }) })
    if (r.ok) { setShowNew(false); load() }
    else alert((await r.json()).error || "Erro")
  }

  if (loading) return <div className="grid place-items-center py-20"><Loader2 className="size-6 text-brand-primary animate-spin" /></div>

  return (
    <div className="px-6 py-8">
      <div className="flex items-center justify-between mb-6 max-w-content mx-auto">
        <div>
          <h1 className="font-display font-semibold text-2xl text-text-primary">Funil de vendas</h1>
          <p className="text-sm text-text-tertiary mt-1">Arraste um card para mover o lead entre etapas.</p>
        </div>
        <button onClick={() => setShowNew(true)} className="btn-primary text-sm px-4 py-2 rounded-md"><Plus className="size-4" /> Novo lead</button>
      </div>

      {leads.length === 0 && (
        <div className="max-w-content mx-auto rounded-xl border border-secondary bg-surface-bg p-10 text-center mb-6">
          <div className="size-12 rounded-xl bg-brand-tertiary grid place-items-center mx-auto mb-4"><KanbanSquare className="size-6 text-brand-primary" /></div>
          <h2 className="font-display font-semibold text-text-primary">Seu funil está vazio</h2>
          <p className="text-sm text-text-secondary mt-1 max-w-md mx-auto">Conecte o WhatsApp para capturar leads automaticamente das conversas, ou adicione um lead manualmente.</p>
          <div className="flex items-center justify-center gap-3 mt-5">
            <Link href="/app/conexao" className="btn-primary inline-flex px-4 py-2 rounded-md text-sm"><Link2 className="size-4" /> Conectar WhatsApp</Link>
            <button onClick={() => setShowNew(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-primary text-text-primary text-sm hover:bg-bg-hover"><Plus className="size-4" /> Novo lead</button>
          </div>
        </div>
      )}

      <div className="flex gap-4 overflow-x-auto pb-4">
        {STAGES.map((s) => {
          const items = leads.filter((l) => l.stage === s.key)
          return (
            <div key={s.key} onDragOver={(e) => e.preventDefault()} onDrop={() => dragId && move(dragId, s.key)}
              className="w-72 shrink-0 rounded-xl bg-bg-faint border border-secondary">
              <div className="flex items-center justify-between px-4 py-3 border-b border-secondary">
                <span className="flex items-center gap-2 text-sm font-medium text-text-primary"><span className="size-2 rounded-full" style={{ background: s.color }} /> {s.label}</span>
                <span className="text-xs text-text-tertiary bg-surface-bg rounded-full px-2 py-0.5">{items.length}</span>
              </div>
              <div className="p-2 space-y-2 min-h-[120px]">
                {items.map((l) => (
                  <div key={l.id} draggable onDragStart={() => setDragId(l.id)} onDragEnd={() => setDragId(null)}
                    className="group bg-surface-bg rounded-lg border border-secondary p-3 cursor-grab active:cursor-grabbing hover:border-brand-primary/30 hover:shadow-sm transition">
                    <div className="flex items-start gap-2">
                      <GripVertical className="size-3.5 text-text-tertiary/40 mt-0.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-text-primary truncate">{l.name}</p>
                        {l.phone && <p className="text-xs text-text-tertiary">{l.phone}</p>}
                        {l.value > 0 && <p className="text-xs text-success font-medium mt-1">{brl(l.value)}</p>}
                      </div>
                    </div>
                  </div>
                ))}
                {items.length === 0 && <p className="text-xs text-text-tertiary/60 text-center py-6">Arraste leads aqui</p>}
              </div>
            </div>
          )
        })}
      </div>

      {showNew && <NewLeadModal onClose={() => setShowNew(false)} onCreate={createLead} />}
    </div>
  )
}

function NewLeadModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, phone: string, stage: string) => void }) {
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [stage, setStage] = useState("novo")
  return (
    <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-xl border border-secondary bg-surface-bg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4"><h2 className="font-display font-semibold text-lg text-text-primary">Novo lead</h2><button onClick={onClose} className="text-text-tertiary hover:text-text-primary"><X className="size-5" /></button></div>
        <div className="space-y-3">
          <label className="block"><span className="text-xs text-text-secondary mb-1.5 block">Nome</span><input value={name} onChange={(e) => setName(e.target.value)} className="inp" autoFocus /></label>
          <label className="block"><span className="text-xs text-text-secondary mb-1.5 block">Telefone</span><input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(11) 99999-0000" className="inp" /></label>
          <label className="block"><span className="text-xs text-text-secondary mb-1.5 block">Etapa</span>
            <select value={stage} onChange={(e) => setStage(e.target.value)} className="inp">{STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select></label>
        </div>
        <div className="mt-5 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-md border border-primary text-text-secondary text-sm hover:bg-bg-hover">Cancelar</button>
          <button onClick={() => name.trim() && onCreate(name.trim(), phone.trim(), stage)} className="btn-primary px-5 py-2 rounded-md text-sm">Criar lead</button>
        </div>
      </div>
    </div>
  )
}
