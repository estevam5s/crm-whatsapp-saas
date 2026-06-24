import { NextResponse } from "next/server"
import QRCode from "qrcode"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, getAccessForUser, siteUrl } from "@/lib/saas"
import { resolveCreds, checkCreds } from "@/lib/whatsapp"

export const dynamic = "force-dynamic"

// GET — lista conexões do usuário
export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const db = createAdminClient()
  const { data } = await db.from("wa_connections").select("id,label,channel,phone,status,phone_number_id,qr_token,connected_at,created_at").eq("user_id", user.id).order("created_at")
  return NextResponse.json({ connections: data || [] })
}

// POST — cria conexão. body.channel = cloud_api | qr
export async function POST(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const acc = await getAccessForUser(user.id, user.email)
  const limits: any = acc.limits || {}
  const db = createAdminClient()

  // gating: nº de números de WhatsApp
  const max = limits.wa_numbers ?? 1
  if (max !== -1) {
    const { count } = await db.from("wa_connections").select("id", { count: "exact", head: true }).eq("user_id", user.id)
    if ((count || 0) >= max) {
      return NextResponse.json({ error: `Limite de números do plano atingido (${max}). Faça upgrade.`, code: "LIMIT" }, { status: 402 })
    }
  }

  const body = await req.json().catch(() => ({}))
  const channel = body.channel === "qr" ? "qr" : "cloud_api"

  if (channel === "cloud_api") {
    const phoneNumberId = (body.phone_number_id || "").trim()
    const token = (body.cloud_token || "").trim()
    const creds = resolveCreds({ phone_number_id: phoneNumberId, cloud_token: token })
    if (!creds) return NextResponse.json({ error: "Informe o Phone Number ID e o token do WhatsApp Cloud API." }, { status: 400 })
    const check = await checkCreds(creds)
    if (!check.ok) return NextResponse.json({ error: `Não foi possível validar: ${check.error}` }, { status: 400 })
    const { data, error } = await db.from("wa_connections").insert({
      user_id: user.id, label: body.label || "WhatsApp Oficial", channel: "cloud_api",
      phone: check.display || null, phone_number_id: phoneNumberId, cloud_token: token,
      status: "connected", connected_at: new Date().toISOString(),
    }).select("id,label,channel,phone,status").single()
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    return NextResponse.json({ connection: data, message: "WhatsApp conectado via API oficial." })
  }

  // canal QR — gera token de pareamento e QR (requer worker externo p/ pareamento real)
  const qrToken = crypto.randomUUID()
  const pairUrl = `${siteUrl()}/api/whatsapp/pair/${qrToken}`
  const qrDataUrl = await QRCode.toDataURL(pairUrl, { width: 300, margin: 1, color: { dark: "#0a080f", light: "#ffffff" } })
  const { data, error } = await db.from("wa_connections").insert({
    user_id: user.id, label: body.label || "Meu WhatsApp", channel: "qr",
    status: "pending", qr_token: qrToken,
  }).select("id,label,channel,status,qr_token").single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ connection: data, qr: qrDataUrl, pair_url: pairUrl })
}

// DELETE — remove conexão
export async function DELETE(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const id = new URL(req.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })
  await createAdminClient().from("wa_connections").delete().eq("id", id).eq("user_id", user.id)
  return NextResponse.json({ ok: true })
}
