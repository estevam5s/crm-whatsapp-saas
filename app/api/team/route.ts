import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, getAccessForUser } from "@/lib/saas"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const db = createAdminClient()
  const { data } = await db.from("team_members").select("*").eq("owner_id", user.id).order("created_at")
  return NextResponse.json({ members: data || [] })
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const acc = await getAccessForUser(user.id, user.email)
  const limits: any = acc.limits || {}
  const db = createAdminClient()

  const max = limits.members ?? 2
  if (max !== -1) {
    const { count } = await db.from("team_members").select("id", { count: "exact", head: true }).eq("owner_id", user.id)
    // +1 porque o próprio owner conta como 1 membro
    if ((count || 0) + 1 >= max) {
      return NextResponse.json({ error: `Limite de membros do plano atingido (${max}). Faça upgrade.`, code: "LIMIT" }, { status: 402 })
    }
  }

  const body = await req.json().catch(() => ({}))
  if (!body.name) return NextResponse.json({ error: "Nome obrigatório" }, { status: 400 })
  const { data, error } = await db.from("team_members").insert({
    owner_id: user.id, name: body.name, email: body.email || null, phone: body.phone || null,
    role: body.role || "corretor", status: "pendente", invite_token: crypto.randomUUID(),
  }).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ member: data })
}

export async function DELETE(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const id = new URL(req.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })
  await createAdminClient().from("team_members").delete().eq("id", id).eq("owner_id", user.id)
  return NextResponse.json({ ok: true })
}
