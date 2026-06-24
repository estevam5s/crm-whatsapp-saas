import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest } from "@/lib/saas"
import { connectionState, connectInstance } from "@/lib/evolution"

export const dynamic = "force-dynamic"

// GET ?id=<connection> — verifica o estado da conexão na Evolution.
// Retorna { status: "pending"|"connected", qr?: <novo base64> }
export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const id = new URL(req.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })

  const db = createAdminClient()
  const { data: conn } = await db.from("wa_connections").select("id,session,status").eq("id", id).eq("user_id", user.id).maybeSingle()
  if (!conn) return NextResponse.json({ error: "Conexão não encontrada" }, { status: 404 })
  const s: any = conn.session || {}
  if (s.provider !== "evolution") return NextResponse.json({ status: conn.status })

  const creds = { url: s.url, key: s.key }
  const state = await connectionState(creds, s.instance)

  if (state === "open") {
    await db.from("wa_connections").update({ status: "connected", connected_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", id)
    return NextResponse.json({ status: "connected" })
  }

  // ainda não conectou — devolve um QR novo (a Evolution rotaciona o QR)
  let qr: string | null = null
  try { const r = await connectInstance(creds, s.instance); qr = r.qr || null } catch { /* noop */ }
  return NextResponse.json({ status: "pending", qr })
}
