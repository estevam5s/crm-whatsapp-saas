"use client"

import { useEffect, useState, useCallback } from "react"
import { useAuth, authFetch } from "@/contexts/auth-context"
import { Loader2, Trash2, UserPlus } from "lucide-react"

type Member = { id: string; name: string; email: string | null; phone: string | null; role: string; status: string }

export default function TimePage() {
  const { user } = useAuth()
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: "", phone: "", email: "", role: "corretor" })
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    const r = await authFetch("/api/team")
    if (r.ok) setMembers((await r.json()).members || [])
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  async function invite() {
    if (!form.name.trim()) return
    setError(null); setSaving(true)
    const r = await authFetch("/api/team", { method: "POST", body: JSON.stringify(form) })
    const d = await r.json(); setSaving(false)
    if (!r.ok) { setError(d.error || "Erro"); return }
    setForm({ name: "", phone: "", email: "", role: "corretor" }); load()
  }

  async function remove(id: string) {
    await authFetch(`/api/team?id=${id}`, { method: "DELETE" }); load()
  }

  return (
    <div className="max-w-content mx-auto px-6 py-8">
      <h1 className="font-display font-semibold text-2xl text-text-primary">Time</h1>
      <p className="text-sm text-text-tertiary mt-1">Gerencie seus vendedores e administradores.</p>

      <div className="mt-6 rounded-xl border border-secondary bg-surface-bg p-6">
        <h2 className="font-display font-semibold text-text-primary mb-1">Convidar para a equipe</h2>
        <p className="text-sm text-text-tertiary mb-4">O convite gera um link para o membro se cadastrar.</p>
        {error && <p className="mb-3 text-sm text-danger bg-danger-muted rounded-md px-3 py-2">{error}</p>}
        <div className="grid sm:grid-cols-2 gap-3">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nome" className="inp" />
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="WhatsApp (11) 99999-0000" className="inp" />
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="E-mail (opcional)" className="inp" />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="inp">
            <option value="corretor">Vendedor</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button onClick={invite} disabled={saving} className="btn-primary mt-4 px-5 py-2.5 rounded-md text-sm disabled:opacity-50">
          {saving ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />} Criar convite
        </button>
      </div>

      <div className="mt-6 rounded-xl border border-secondary bg-surface-bg overflow-hidden">
        <div className="px-5 py-4 border-b border-secondary"><h2 className="font-display font-semibold text-text-primary">Equipe</h2></div>
        {loading ? (
          <div className="grid place-items-center py-12"><Loader2 className="size-5 text-brand-primary animate-spin" /></div>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-text-tertiary bg-bg-faint">
              <tr><th className="px-5 py-3 font-medium">Pessoa</th><th className="px-5 py-3 font-medium">Papel</th><th className="px-5 py-3 font-medium">Status</th><th></th></tr>
            </thead>
            <tbody className="divide-y divide-[rgba(0,0,0,0.05)]">
              <tr>
                <td className="px-5 py-3"><p className="font-medium text-text-primary">{user?.email}</p><p className="text-xs text-text-tertiary">você</p></td>
                <td className="px-5 py-3"><span className="text-xs px-2 py-0.5 rounded-full bg-brand-tertiary text-brand-primary">Owner</span></td>
                <td className="px-5 py-3"><span className="text-xs text-success">ativo</span></td>
                <td></td>
              </tr>
              {members.map((m) => (
                <tr key={m.id} className="text-text-secondary">
                  <td className="px-5 py-3"><p className="font-medium text-text-primary">{m.name}</p><p className="text-xs text-text-tertiary">{m.phone || m.email || "—"}</p></td>
                  <td className="px-5 py-3 capitalize">{m.role === "corretor" ? "Vendedor" : m.role}</td>
                  <td className="px-5 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${m.status === "ativo" ? "bg-success-muted text-success" : "bg-warning/15 text-warning"}`}>{m.status === "ativo" ? "ativo" : "aguardando cadastro"}</span></td>
                  <td className="px-5 py-3 text-right"><button onClick={() => remove(m.id)} className="p-1.5 rounded hover:bg-bg-subtle text-text-tertiary hover:text-danger"><Trash2 className="size-3.5" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
