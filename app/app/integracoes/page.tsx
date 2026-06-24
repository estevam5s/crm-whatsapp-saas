"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { useAuth, authFetch } from "@/contexts/auth-context"
import { Megaphone, Loader2, Trash2, Lock, Plus, X } from "lucide-react"

type Integ = { id: string; kind: string; name: string; status: string; config: any }

export default function IntegracoesPage() {
  const { sub, isAdmin } = useAuth()
  const [list, setList] = useState<Integ[]>([])
  const [loading, setLoading] = useState(true)
  const [show, setShow] = useState(false)

  const allowed = isAdmin || !!(sub?.limits as any)?.meta_ads

  const load = useCallback(async () => {
    const r = await authFetch("/api/integrations")
    if (r.ok) setList((await r.json()).integrations || [])
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  async function remove(id: string) {
    await authFetch(`/api/integrations?id=${id}`, { method: "DELETE" }); load()
  }

  return (
    <div className="max-w-content mx-auto px-6 py-8">
      <h1 className="font-display font-semibold text-2xl text-text-primary">Integrações</h1>
      <p className="text-sm text-text-tertiary mt-1">Conecte plataformas de anúncios e configure o rastreio de conversões.</p>

      {!allowed ? (
        <div className="mt-8 rounded-xl border border-secondary bg-surface-bg p-10 text-center">
          <div className="size-12 rounded-xl bg-bg-subtle grid place-items-center mx-auto mb-4"><Lock className="size-6 text-text-tertiary" /></div>
          <h2 className="font-display font-semibold text-text-primary">Integrações no plano Pro</h2>
          <p className="text-sm text-text-secondary mt-1 max-w-md mx-auto">Conecte o Meta Ads para rastrear conversões e importar campanhas direto no funil.</p>
          <Link href="/app/billing" className="btn-primary inline-flex px-5 py-2.5 rounded-md text-sm mt-5">Fazer upgrade</Link>
        </div>
      ) : loading ? (
        <div className="grid place-items-center py-20"><Loader2 className="size-6 text-brand-primary animate-spin" /></div>
      ) : (
        <>
          <div className="mt-6 rounded-xl border border-secondary bg-surface-bg p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="size-11 rounded-xl bg-brand-tertiary grid place-items-center"><Megaphone className="size-5 text-brand-primary" /></div>
                <div><h3 className="font-display font-semibold text-text-primary">Meta Ads</h3><p className="text-sm text-text-secondary">Rastreie conversões e leia campanhas do Meta.</p></div>
              </div>
              <button onClick={() => setShow(true)} className="btn-primary text-sm px-4 py-2 rounded-md"><Plus className="size-4" /> Conectar</button>
            </div>
          </div>

          {list.length > 0 && (
            <div className="mt-4 space-y-2">
              {list.map((i) => (
                <div key={i.id} className="rounded-xl border border-secondary bg-surface-bg p-4 flex items-center justify-between">
                  <div><p className="font-medium text-text-primary text-sm">{i.name}</p><p className="text-xs text-text-tertiary">{i.kind} · {i.status}</p></div>
                  <button onClick={() => remove(i.id)} className="p-2 rounded-lg hover:bg-bg-subtle text-text-tertiary hover:text-danger"><Trash2 className="size-4" /></button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {show && <MetaModal onClose={() => setShow(false)} onDone={() => { setShow(false); load() }} />}
    </div>
  )
}

function MetaModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [name, setName] = useState("Conta principal"); const [pixel, setPixel] = useState(""); const [token, setToken] = useState("")
  const [saving, setSaving] = useState(false); const [error, setError] = useState<string | null>(null)
  async function save() {
    setError(null); setSaving(true)
    const r = await authFetch("/api/integrations", { method: "POST", body: JSON.stringify({ kind: "meta_ads", name, config: { pixel_id: pixel, token } }) })
    const d = await r.json(); setSaving(false)
    if (!r.ok) { setError(d.error || "Erro"); return }
    onDone()
  }
  return (
    <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-xl border border-secondary bg-surface-bg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4"><h2 className="font-display font-semibold text-lg text-text-primary">Conectar Meta Ads</h2><button onClick={onClose} className="text-text-tertiary hover:text-text-primary"><X className="size-5" /></button></div>
        {error && <p className="mb-3 text-sm text-danger bg-danger-muted rounded-md px-3 py-2">{error}</p>}
        <div className="space-y-3">
          <label className="block"><span className="text-xs text-text-secondary mb-1.5 block">Nome</span><input value={name} onChange={(e) => setName(e.target.value)} className="inp" /></label>
          <label className="block"><span className="text-xs text-text-secondary mb-1.5 block">Pixel ID</span><input value={pixel} onChange={(e) => setPixel(e.target.value)} className="inp" /></label>
          <label className="block"><span className="text-xs text-text-secondary mb-1.5 block">Token (Conversions API)</span><input value={token} onChange={(e) => setToken(e.target.value)} type="password" className="inp" /></label>
        </div>
        <button onClick={save} disabled={saving} className="btn-primary w-full py-2.5 rounded-md text-sm mt-5 disabled:opacity-50">{saving ? <Loader2 className="size-4 animate-spin" /> : "Salvar conexão"}</button>
      </div>
    </div>
  )
}
