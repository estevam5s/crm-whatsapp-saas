"use client"

import { useEffect, useState, useCallback, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { authFetch } from "@/contexts/auth-context"
import { Smartphone, Loader2, CheckCircle2, Trash2, QrCode, KeyRound, X, Plug } from "lucide-react"

type Conn = { id: string; label: string; channel: string; phone: string | null; status: string; phone_number_id: string | null; connected_at: string | null }

function ConexaoInner() {
  const params = useSearchParams()
  const welcome = params.get("welcome")
  const [conns, setConns] = useState<Conn[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<null | "qr" | "cloud">(null)

  const load = useCallback(async () => {
    const r = await authFetch("/api/whatsapp/connection")
    if (r.ok) setConns((await r.json()).connections || [])
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  async function remove(id: string) {
    if (!confirm("Desconectar este WhatsApp?")) return
    await authFetch(`/api/whatsapp/connection?id=${id}`, { method: "DELETE" })
    load()
  }

  const connected = conns.filter((c) => c.status === "connected")

  return (
    <div className="max-w-content mx-auto px-6 py-8">
      <h1 className="font-display font-semibold text-2xl text-text-primary">Conexão</h1>
      <p className="text-sm text-text-tertiary mt-1">Conecte o WhatsApp da sua equipe ao ZapFunil.</p>

      {welcome && connected.length === 0 && (
        <div className="mt-5 rounded-xl border border-brand-primary/30 bg-brand-tertiary px-5 py-4">
          <p className="font-medium text-text-primary">Bem-vindo! 🎉 Falta só conectar o WhatsApp</p>
          <p className="text-sm text-text-secondary mt-1">Escaneie o QR Code ou conecte via API oficial para começar a receber conversas.</p>
        </div>
      )}

      {loading ? (
        <div className="grid place-items-center py-20"><Loader2 className="size-6 text-brand-primary animate-spin" /></div>
      ) : (
        <>
          {connected.length > 0 && (
            <div className="mt-6 space-y-3">
              {conns.map((c) => (
                <div key={c.id} className="rounded-xl border border-secondary bg-surface-bg p-5 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`size-11 rounded-xl grid place-items-center ${c.status === "connected" ? "bg-success-muted" : "bg-bg-subtle"}`}>
                      <Smartphone className={`size-5 ${c.status === "connected" ? "text-success" : "text-text-tertiary"}`} />
                    </div>
                    <div>
                      <p className="font-medium text-text-primary flex items-center gap-2">{c.label}
                        {c.status === "connected" && <span className="text-xs px-2 py-0.5 rounded-full bg-success-muted text-success">conectado</span>}
                        {c.status === "pending" && <span className="text-xs px-2 py-0.5 rounded-full bg-warning/15 text-warning">aguardando</span>}
                      </p>
                      <p className="text-sm text-text-tertiary">{c.phone || c.phone_number_id || "—"} · {c.channel === "cloud_api" ? "API oficial" : "QR Code"}</p>
                    </div>
                  </div>
                  <button onClick={() => remove(c.id)} className="p-2 rounded-lg hover:bg-bg-subtle text-text-tertiary hover:text-danger"><Trash2 className="size-4" /></button>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 grid sm:grid-cols-2 gap-4">
            <button onClick={() => setModal("qr")} className="rounded-xl border border-secondary bg-surface-bg p-6 text-left hover:border-brand-primary/30 hover:shadow-sm transition">
              <div className="size-11 rounded-xl bg-brand-tertiary grid place-items-center mb-4"><QrCode className="size-5 text-brand-primary" /></div>
              <h3 className="font-display font-semibold text-text-primary">Conectar com QR Code</h3>
              <p className="text-sm text-text-secondary mt-1">Escaneie com o WhatsApp do celular — como o WhatsApp Web.</p>
            </button>
            <button onClick={() => setModal("cloud")} className="rounded-xl border border-secondary bg-surface-bg p-6 text-left hover:border-brand-primary/30 hover:shadow-sm transition">
              <div className="size-11 rounded-xl bg-brand-tertiary grid place-items-center mb-4"><KeyRound className="size-5 text-brand-primary" /></div>
              <h3 className="font-display font-semibold text-text-primary">API oficial (Cloud API)</h3>
              <p className="text-sm text-text-secondary mt-1">Conecte via WhatsApp Business Cloud API da Meta — recomendado para produção.</p>
            </button>
          </div>
        </>
      )}

      {modal === "qr" && <QrModal onClose={() => setModal(null)} onDone={() => { setModal(null); load() }} />}
      {modal === "cloud" && <CloudModal onClose={() => setModal(null)} onDone={() => { setModal(null); load() }} />}
    </div>
  )
}

function QrModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [qr, setQr] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    authFetch("/api/whatsapp/connection", { method: "POST", body: JSON.stringify({ channel: "qr", label: "Meu WhatsApp" }) })
      .then((r) => r.json()).then((d) => { if (d.qr) setQr(d.qr); else setError(d.error || "Erro"); setLoading(false) })
      .catch(() => { setError("Falha de conexão"); setLoading(false) })
  }, [])

  return (
    <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-secondary bg-surface-bg p-8 text-center" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute"><X className="size-5 text-text-tertiary" /></button>
        <div className="size-12 rounded-xl bg-brand-tertiary grid place-items-center mx-auto mb-4"><Smartphone className="size-6 text-brand-primary" /></div>
        <h2 className="font-display font-semibold text-xl text-text-primary">Conecte seu WhatsApp</h2>
        <p className="text-sm text-text-secondary mt-2">Escaneie o QR Code com o WhatsApp do celular.</p>
        <div className="my-6 grid place-items-center">
          {loading ? <div className="size-[260px] grid place-items-center"><Loader2 className="size-8 text-brand-primary animate-spin" /></div>
            : error ? <p className="text-sm text-danger">{error}</p>
            : qr && <img src={qr} alt="QR Code" className="size-[260px] rounded-xl border border-secondary" />}
        </div>
        <p className="text-xs text-text-tertiary">Abra WhatsApp → Menu → Aparelhos conectados → Conectar aparelho</p>
        <div className="mt-4 rounded-lg bg-bg-faint border border-secondary px-3 py-2 text-left">
          <p className="text-[11px] text-text-tertiary">O pareamento por QR multi-dispositivo exige um conector dedicado. Para uso imediato em produção, use a <strong>API oficial (Cloud API)</strong>.</p>
        </div>
        <button onClick={onDone} className="btn-primary w-full py-2.5 rounded-md text-sm mt-5">Já escaneei</button>
      </div>
    </div>
  )
}

function CloudModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [pid, setPid] = useState(""); const [token, setToken] = useState(""); const [label, setLabel] = useState("WhatsApp Oficial")
  const [saving, setSaving] = useState(false); const [error, setError] = useState<string | null>(null)

  async function save() {
    setError(null); setSaving(true)
    const r = await authFetch("/api/whatsapp/connection", { method: "POST", body: JSON.stringify({ channel: "cloud_api", phone_number_id: pid, cloud_token: token, label }) })
    const d = await r.json(); setSaving(false)
    if (!r.ok) { setError(d.error || "Erro"); return }
    onDone()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-secondary bg-surface-bg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-1"><h2 className="font-display font-semibold text-lg text-text-primary">WhatsApp Cloud API</h2><button onClick={onClose} className="text-text-tertiary hover:text-text-primary"><X className="size-5" /></button></div>
        <p className="text-sm text-text-secondary mb-4">Cole o <strong>Phone Number ID</strong> e o <strong>token</strong> do app da Meta (WhatsApp Business). Validamos a conexão na hora.</p>
        {error && <p className="mb-3 text-sm text-danger bg-danger-muted border border-danger/20 rounded-md px-3 py-2">{error}</p>}
        <div className="space-y-3">
          <label className="block"><span className="text-xs text-text-secondary mb-1.5 block">Nome da conexão</span><input value={label} onChange={(e) => setLabel(e.target.value)} className="inp" /></label>
          <label className="block"><span className="text-xs text-text-secondary mb-1.5 block">Phone Number ID</span><input value={pid} onChange={(e) => setPid(e.target.value)} placeholder="1029384756…" className="inp" /></label>
          <label className="block"><span className="text-xs text-text-secondary mb-1.5 block">Token de acesso</span><input value={token} onChange={(e) => setToken(e.target.value)} placeholder="EAAG…" type="password" className="inp" /></label>
        </div>
        <div className="mt-3 rounded-lg bg-bg-faint border border-secondary px-3 py-2">
          <p className="text-[11px] text-text-tertiary">Webhook para receber mensagens: configure no app da Meta a URL <code className="text-brand-primary">/api/whatsapp/webhook</code> com o verify token do ambiente.</p>
        </div>
        <button onClick={save} disabled={saving || !pid || !token} className="btn-primary w-full py-2.5 rounded-md text-sm mt-5 disabled:opacity-50">
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Plug className="size-4" />} Conectar
        </button>
      </div>
    </div>
  )
}

export default function ConexaoPage() {
  return <Suspense fallback={<div className="grid place-items-center py-20"><Loader2 className="size-6 text-brand-primary animate-spin" /></div>}><ConexaoInner /></Suspense>
}
