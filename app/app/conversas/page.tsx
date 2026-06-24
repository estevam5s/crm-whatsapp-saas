"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import Link from "next/link"
import { authFetch } from "@/contexts/auth-context"
import { Search, Send, Loader2, MessageCircle, Check, CheckCheck, Link2 } from "lucide-react"

type Conv = { id: string; last_message: string; last_message_at: string; unread: number; contact: { name: string; phone: string; wa_id: string } }
type Msg = { id: string; direction: "in" | "out"; body: string; status: string; created_at: string }

export default function ConversasPage() {
  const [convs, setConvs] = useState<Conv[]>([])
  const [active, setActive] = useState<Conv | null>(null)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  const loadConvs = useCallback(async () => {
    const [rc, rconn] = await Promise.all([authFetch("/api/conversations"), authFetch("/api/whatsapp/connection")])
    if (rc.ok) setConvs((await rc.json()).conversations || [])
    if (rconn.ok) { const d = await rconn.json(); setConnected((d.connections || []).some((c: any) => c.status === "connected")) }
    setLoading(false)
  }, [])
  useEffect(() => { loadConvs() }, [loadConvs])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }) }, [msgs, sending])

  async function open(c: Conv) {
    setActive(c)
    const r = await authFetch(`/api/conversations?id=${c.id}`)
    if (r.ok) setMsgs((await r.json()).messages || [])
    setConvs((cs) => cs.map((x) => x.id === c.id ? { ...x, unread: 0 } : x))
  }

  async function send() {
    const body = input.trim()
    if (!body || !active || sending) return
    setInput(""); setSending(true)
    setMsgs((m) => [...m, { id: "tmp", direction: "out", body, status: "sent", created_at: new Date().toISOString() }])
    try {
      const r = await authFetch("/api/whatsapp/send", { method: "POST", body: JSON.stringify({ conversation_id: active.id, body }) })
      const d = await r.json()
      if (r.ok) { const rr = await authFetch(`/api/conversations?id=${active.id}`); if (rr.ok) setMsgs((await rr.json()).messages || []); loadConvs() }
    } finally { setSending(false) }
  }

  const filtered = convs.filter((c) => (c.contact?.name || "").toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="h-[calc(100vh-3.5rem)] lg:h-screen flex bg-surface-bg">
      {/* lista */}
      <div className="w-full sm:w-80 border-r border-secondary flex flex-col shrink-0">
        <div className="p-3 border-b border-secondary">
          <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-bg-subtle">
            <Search className="size-4 text-text-tertiary" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar conversas…" className="w-full bg-transparent outline-none text-sm text-text-primary placeholder-text-tertiary" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="grid place-items-center py-20"><Loader2 className="size-5 text-brand-primary animate-spin" /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-10 px-4">
              <div className="size-12 rounded-xl bg-brand-tertiary grid place-items-center mx-auto mb-3"><MessageCircle className="size-6 text-brand-primary" /></div>
              <p className="text-sm text-text-secondary">{connected ? "Nenhuma conversa ainda." : "Conecte seu WhatsApp para receber conversas."}</p>
              {!connected && <Link href="/app/conexao" className="btn-primary inline-flex mt-4 px-4 py-2 rounded-md text-sm"><Link2 className="size-4" /> Conectar WhatsApp</Link>}
            </div>
          ) : filtered.map((c) => (
            <button key={c.id} onClick={() => open(c)} className={`w-full flex items-center gap-3 px-4 py-3 border-b border-secondary text-left hover:bg-bg-subtle transition ${active?.id === c.id ? "bg-bg-subtle" : ""}`}>
              <div className="size-10 rounded-full bg-brand-primary text-on-brand grid place-items-center text-sm font-semibold shrink-0">
                {(c.contact?.name || "?").slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-text-primary text-sm truncate">{c.contact?.name || c.contact?.phone}</p>
                  {c.unread > 0 && <span className="size-5 rounded-full bg-success text-white text-[10px] grid place-items-center shrink-0">{c.unread}</span>}
                </div>
                <p className="text-xs text-text-tertiary truncate">{c.last_message}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* chat */}
      <div className="hidden sm:flex flex-1 flex-col min-w-0">
        {!active ? (
          <div className="flex-1 grid place-items-center text-center">
            <div>
              <div className="size-14 rounded-2xl bg-brand-tertiary grid place-items-center mx-auto"><MessageCircle className="size-7 text-brand-primary" /></div>
              <p className="mt-4 text-text-secondary">Selecione uma conversa para começar</p>
            </div>
          </div>
        ) : (
          <>
            <div className="h-16 flex items-center gap-3 px-5 border-b border-secondary">
              <div className="size-9 rounded-full bg-brand-primary text-on-brand grid place-items-center text-sm font-semibold">{(active.contact?.name || "?").slice(0, 2).toUpperCase()}</div>
              <div><p className="font-medium text-text-primary text-sm">{active.contact?.name}</p><p className="text-xs text-text-tertiary">{active.contact?.phone}</p></div>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-2 bg-brand-tertiary/20">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.direction === "out" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[70%] rounded-2xl px-3.5 py-2 text-sm ${m.direction === "out" ? "bg-brand-primary text-on-brand rounded-br-sm" : "bg-surface-bg border border-secondary text-text-primary rounded-bl-sm"}`}>
                    <p className="whitespace-pre-wrap break-words">{m.body}</p>
                    <div className={`flex items-center gap-1 justify-end mt-0.5 text-[10px] ${m.direction === "out" ? "text-white/70" : "text-text-tertiary"}`}>
                      {new Date(m.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                      {m.direction === "out" && (m.status === "read" ? <CheckCheck className="size-3" /> : m.status === "failed" ? <span className="text-danger">!</span> : <Check className="size-3" />)}
                    </div>
                  </div>
                </div>
              ))}
              {sending && <div className="flex justify-end"><div className="rounded-2xl px-3.5 py-2 bg-brand-primary/60"><Loader2 className="size-3.5 animate-spin text-white" /></div></div>}
              <div ref={endRef} />
            </div>
            <div className="p-3 border-t border-secondary">
              <form onSubmit={(e) => { e.preventDefault(); send() }} className="flex items-center gap-2">
                <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Digite uma mensagem…" className="flex-1 px-4 py-2.5 rounded-full bg-bg-subtle border border-secondary text-sm text-text-primary placeholder-text-tertiary outline-none focus:border-brand-primary" />
                <button type="submit" disabled={sending || !input.trim()} className="size-10 rounded-full bg-brand-primary text-on-brand grid place-items-center disabled:opacity-40 hover:bg-brand-hover transition">
                  <Send className="size-4" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
