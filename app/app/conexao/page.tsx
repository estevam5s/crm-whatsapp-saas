"use client"

import { useEffect, useState, useCallback, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { authFetch } from "@/contexts/auth-context"
import { Smartphone, Loader2, CheckCircle2, Trash2, QrCode, KeyRound, X, Plug, Zap, Server, RefreshCw } from "lucide-react"

type Conn = { id: string; label: string; channel: string; phone: string | null; status: string; phone_number_id: string | null; connected_at: string | null }
type ModalKind = null | "managed" | "own" | "cloud"

function ConexaoInner() {
  const params = useSearchParams()
  const welcome = params.get("welcome")
  const [conns, setConns] = useState<Conn[]>([])
  const [loading, setLoading] = useState(true)
  const [managedAvailable, setManagedAvailable] = useState<boolean | null>(null)
  const [modal, setModal] = useState<ModalKind>(null)

  const load = useCallback(async () => {
    const [rc, rg] = await Promise.all([authFetch("/api/whatsapp/connection"), authFetch("/api/whatsapp/gateway")])
    if (rc.ok) setConns((await rc.json()).connections || [])
    if (rg.ok) setManagedAvailable(!!(await rg.json()).managed)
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
          <p className="text-sm text-text-secondary mt-1">Escolha uma das três formas abaixo para começar a receber conversas.</p>
        </div>
      )}

      {loading ? (
        <div className="grid place-items-center py-20"><Loader2 className="size-6 text-brand-primary animate-spin" /></div>
      ) : (
        <>
          {conns.length > 0 && (
            <div className="mt-6 space-y-3">
              {conns.map((c) => (
                <div key={c.id} className="rounded-xl border border-secondary bg-surface-bg p-5 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`size-11 rounded-xl grid place-items-center ${c.status === "connected" ? "bg-success-muted" : "bg-warning/10"}`}>
                      <Smartphone className={`size-5 ${c.status === "connected" ? "text-success" : "text-warning"}`} />
                    </div>
                    <div>
                      <p className="font-medium text-text-primary flex items-center gap-2">{c.label}
                        {c.status === "connected" && <span className="text-xs px-2 py-0.5 rounded-full bg-success-muted text-success">conectado</span>}
                        {c.status === "pending" && <span className="text-xs px-2 py-0.5 rounded-full bg-warning/15 text-warning">aguardando leitura</span>}
                      </p>
                      <p className="text-sm text-text-tertiary">{c.phone || c.phone_number_id || "—"} · {c.channel === "cloud_api" ? "API oficial" : "QR Code"}</p>
                    </div>
                  </div>
                  <button onClick={() => remove(c.id)} className="p-2 rounded-lg hover:bg-bg-subtle text-text-tertiary hover:text-danger"><Trash2 className="size-4" /></button>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 grid sm:grid-cols-3 gap-4">
            {/* 1 — Cloud API oficial */}
            <button onClick={() => setModal("cloud")} className="relative rounded-xl border border-brand-primary/40 bg-surface-bg p-6 text-left hover:shadow-sm transition flex flex-col">
              <span className="absolute top-4 right-4 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-tertiary text-brand-primary">Recomendado</span>
              <div className="size-11 rounded-xl bg-brand-tertiary grid place-items-center mb-4"><KeyRound className="size-5 text-brand-primary" /></div>
              <h3 className="font-display font-semibold text-text-primary">API oficial (Cloud API)</h3>
              <p className="text-sm text-text-secondary mt-1 flex-1">Conecte seu número via WhatsApp Business Cloud API da Meta. Estável e oficial — ideal para produção.</p>
            </button>

            {/* 2 — QR rápida (gerenciada) */}
            <button onClick={() => setModal("managed")} className="relative rounded-xl border border-secondary bg-surface-bg p-6 text-left hover:border-brand-primary/30 hover:shadow-sm transition flex flex-col">
              <span className="absolute top-4 right-4 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-success-muted text-success">Mais fácil</span>
              <div className="size-11 rounded-xl bg-brand-tertiary grid place-items-center mb-4"><Zap className="size-5 text-brand-primary" /></div>
              <h3 className="font-display font-semibold text-text-primary">QR Code (conexão rápida)</h3>
              <p className="text-sm text-text-secondary mt-1 flex-1">Escaneie um QR Code estilo WhatsApp Web. Sem configuração — a plataforma cuida do servidor.</p>
              {managedAvailable === false && <span className="mt-2 text-[11px] text-warning">Requer configuração do administrador</span>}
            </button>

            {/* 3 — QR Evolution própria */}
            <button onClick={() => setModal("own")} className="rounded-xl border border-secondary bg-surface-bg p-6 text-left hover:border-brand-primary/30 hover:shadow-sm transition flex flex-col">
              <div className="size-11 rounded-xl bg-bg-subtle grid place-items-center mb-4"><Server className="size-5 text-text-tertiary" /></div>
              <h3 className="font-display font-semibold text-text-primary">QR Code (Evolution própria)</h3>
              <p className="text-sm text-text-secondary mt-1 flex-1">Já tem uma instância Evolution API? Informe a URL e a key para parear seu número por QR.</p>
            </button>
          </div>

          <p className="mt-4 text-xs text-text-tertiary">
            As três opções enviam e recebem mensagens de verdade. A <strong>conexão rápida</strong> e a <strong>Evolution própria</strong> usam o gateway Evolution API (QR estilo WhatsApp Web); a <strong>API oficial</strong> usa a Cloud API da Meta.
          </p>
        </>
      )}

      {(modal === "managed" || modal === "own") && (
        <QrModal mode={modal} onClose={() => setModal(null)} onDone={() => { setModal(null); load() }} />
      )}
      {modal === "cloud" && <CloudModal onClose={() => setModal(null)} onDone={() => { setModal(null); load() }} />}
    </div>
  )
}

function QrModal({ mode, onClose, onDone }: { mode: "managed" | "own"; onClose: () => void; onDone: () => void }) {
  // managed → começa direto na geração; own → pede URL/key primeiro
  const [step, setStep] = useState<"form" | "loading" | "qr" | "done">(mode === "managed" ? "loading" : "form")
  const [url, setUrl] = useState(""); const [key, setKey] = useState("")
  const [qr, setQr] = useState<string | null>(null)
  const [connId, setConnId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const start = useCallback(async (u?: string, k?: string) => {
    setError(null); setStep("loading")
    const r = await authFetch("/api/whatsapp/connection", {
      method: "POST",
      body: JSON.stringify({ channel: "qr", mode, label: mode === "managed" ? "WhatsApp (conexão rápida)" : "Meu WhatsApp", evolution_url: u, evolution_key: k }),
    })
    const d = await r.json()
    if (!r.ok || !d.qr) { setError(d.error || "Não foi possível gerar o QR Code."); setStep(mode === "managed" ? "loading" : "form"); return }
    setQr(d.qr); setConnId(d.connection?.id || null); setStep("qr")
  }, [mode])

  // managed: dispara automaticamente ao abrir
  useEffect(() => { if (mode === "managed") start() }, [mode, start])

  // poll de status enquanto exibe o QR (a Evolution rotaciona o QR ~a cada 20s)
  useEffect(() => {
    if (step !== "qr" || !connId) return
    const t = setInterval(async () => {
      const r = await authFetch(`/api/whatsapp/qr-status?id=${connId}`)
      if (r.ok) {
        const d = await r.json()
        if (d.status === "connected") { setStep("done"); clearInterval(t); setTimeout(onDone, 1400) }
        else if (d.qr) setQr(d.qr)
      }
    }, 3500)
    return () => clearInterval(t)
  }, [step, connId, onDone])

  return (
    <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4" onClick={onClose}>
      <div className="relative w-full max-w-md rounded-2xl border border-secondary bg-surface-bg p-8 text-center" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4"><X className="size-5 text-text-tertiary" /></button>
        <div className="size-12 rounded-xl bg-brand-tertiary grid place-items-center mx-auto mb-4"><Smartphone className="size-6 text-brand-primary" /></div>
        <h2 className="font-display font-semibold text-xl text-text-primary">Conecte seu WhatsApp</h2>

        {step === "form" && (
          <>
            <p className="text-sm text-text-secondary mt-2">Informe os dados da sua instância <strong>Evolution API</strong> para gerar o QR Code.</p>
            {error && <p className="mt-4 text-sm text-danger bg-danger-muted border border-danger/20 rounded-md px-3 py-2">{error}</p>}
            <div className="mt-4 space-y-3 text-left">
              <label className="block"><span className="text-xs text-text-secondary mb-1.5 block">URL da Evolution API</span>
                <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://sua-evolution.com" className="inp" /></label>
              <label className="block"><span className="text-xs text-text-secondary mb-1.5 block">API key</span>
                <input value={key} onChange={(e) => setKey(e.target.value)} type="password" placeholder="sua-api-key" className="inp" /></label>
            </div>
            <button onClick={() => start(url, key)} disabled={!url || !key} className="btn-primary w-full py-2.5 rounded-md text-sm mt-5 disabled:opacity-50">
              <QrCode className="size-4" /> Gerar QR Code
            </button>
          </>
        )}

        {step === "loading" && (
          <div className="py-10">
            {error ? (
              <>
                <p className="text-sm text-danger bg-danger-muted border border-danger/20 rounded-md px-3 py-2 text-left">{error}</p>
                <button onClick={() => start()} className="btn-primary w-full py-2.5 rounded-md text-sm mt-4"><RefreshCw className="size-4" /> Tentar novamente</button>
              </>
            ) : (
              <>
                <Loader2 className="size-8 text-brand-primary animate-spin mx-auto" />
                <p className="text-sm text-text-secondary mt-4">Gerando QR Code seguro…</p>
              </>
            )}
          </div>
        )}

        {step === "qr" && (
          <>
            <p className="text-sm text-text-secondary mt-2">Escaneie o QR Code com o WhatsApp do celular.</p>
            <div className="my-5 grid place-items-center">
              {qr ? <img src={qr} alt="QR Code do WhatsApp" className="size-[250px] rounded-xl border border-secondary" />
                : <div className="size-[250px] grid place-items-center"><Loader2 className="size-8 text-brand-primary animate-spin" /></div>}
            </div>
            <ol className="text-xs text-text-tertiary text-left space-y-1 max-w-[260px] mx-auto">
              <li>1. Abra o WhatsApp no celular</li>
              <li>2. Toque em <strong>Menu (⋮)</strong> → <strong>Aparelhos conectados</strong></li>
              <li>3. Toque em <strong>Conectar aparelho</strong> e aponte para a tela</li>
            </ol>
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-text-tertiary"><Loader2 className="size-3 animate-spin" /> Aguardando leitura… (o QR atualiza sozinho)</div>
          </>
        )}

        {step === "done" && (
          <div className="py-10">
            <div className="size-14 rounded-full bg-success-muted grid place-items-center mx-auto mb-3"><CheckCircle2 className="size-7 text-success" /></div>
            <p className="font-medium text-text-primary">WhatsApp conectado! 🎉</p>
            <p className="text-sm text-text-secondary mt-1">Suas conversas vão aparecer na caixa de entrada.</p>
          </div>
        )}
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
