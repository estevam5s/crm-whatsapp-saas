import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, getAccessForUser } from "@/lib/saas"

export const dynamic = "force-dynamic"

export const STAGES = ["novo", "em_conversa", "qualificado", "proposta", "ganho", "perdido"] as const

// GET -> todos os leads do usuário (para o kanban)
export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const db = createAdminClient()
  const { data } = await db.from("leads").select("*").eq("user_id", user.id).order("position")
  return NextResponse.json({ leads: data || [] })
}

// POST -> cria lead (com gating de leads/mês)
export async function POST(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const acc = await getAccessForUser(user.id, user.email)
  const limits: any = acc.limits || {}
  const db = createAdminClient()

  const max = limits.leads_month ?? 50
  if (max !== -1) {
    const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0)
    const { count } = await db.from("leads").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", start.toISOString())
    if ((count || 0) >= max) {
      return NextResponse.json({ error: `Limite de leads do plano atingido (${max}/mês). Faça upgrade.`, code: "LIMIT" }, { status: 402 })
    }
  }

  const body = await req.json().catch(() => ({}))
  if (!body.name) return NextResponse.json({ error: "Nome obrigatório" }, { status: 400 })
  const { data, error } = await db.from("leads").insert({
    user_id: user.id, name: body.name, phone: body.phone || null,
    stage: STAGES.includes(body.stage) ? body.stage : "novo",
    value: Math.round((body.value || 0)), note: body.note || null,
  }).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ lead: data })
}

// PATCH -> move de etapa / edita
export async function PATCH(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  if (!body.id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })
  const db = createAdminClient()
  const patch: any = { updated_at: new Date().toISOString() }
  for (const k of ["name", "phone", "stage", "value", "note", "position"]) if (body[k] !== undefined) patch[k] = body[k]
  const { data, error } = await db.from("leads").update(patch).eq("id", body.id).eq("user_id", user.id).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ lead: data })
}

export async function DELETE(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const id = new URL(req.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })
  await createAdminClient().from("leads").delete().eq("id", id).eq("user_id", user.id)
  return NextResponse.json({ ok: true })
}
