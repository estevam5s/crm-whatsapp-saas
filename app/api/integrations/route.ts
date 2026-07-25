import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, getAccessForUser } from "@/lib/saas"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const db = createAdminClient()
  const { data } = await db.from("integrations").select("*").eq("user_id", user.id).order("created_at")
  return NextResponse.json({ integrations: data || [] })
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const acc = await getAccessForUser(user.id, user.email)
  if (!(acc.limits as any)?.meta_ads && !acc.isAdmin) {
    return NextResponse.json({ error: "Integrações estão disponíveis no plano Pro.", code: "LOCKED" }, { status: 402 })
  }
  const db = createAdminClient()
  const body = await req.json().catch(() => ({}))
  const { data, error } = await db.from("integrations").insert({
    user_id: user.id, kind: body.kind || "meta_ads", name: body.name || "Conta principal",
    config: body.config || {}, status: "active",
  }).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ integration: data })
}

export async function DELETE(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const id = new URL(req.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })
  await createAdminClient().from("integrations").delete().eq("id", id).eq("user_id", user.id)
  return NextResponse.json({ ok: true })
}
