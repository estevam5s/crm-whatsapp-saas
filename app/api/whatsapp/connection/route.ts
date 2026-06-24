import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, getAccessForUser, siteUrl } from "@/lib/saas"
import { resolveCreds, checkCreds } from "@/lib/whatsapp"
import { envEvolution, createInstance, logoutInstance, EvoCreds } from "@/lib/evolution"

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

  // canal QR — via gateway Evolution API (QR real do WhatsApp)
  // mode = "managed" (Evolution da plataforma, via env) | "own" (instância do usuário)
  const mode = body.mode === "own" ? "own" : "managed"
  let evo: EvoCreds | null
  if (mode === "own") {
    if (!body.evolution_url || !body.evolution_key) {
      return NextResponse.json({
        error: "Informe a URL e a API key da sua instância Evolution API.",
        code: "NO_GATEWAY",
      }, { status: 400 })
    }
    evo = { url: String(body.evolution_url).replace(/\/+$/, ""), key: String(body.evolution_key) }
  } else {
    evo = envEvolution()
    if (!evo) {
      return NextResponse.json({
        error: "A conexão rápida ainda não foi habilitada nesta plataforma. Use a API oficial (Cloud API) ou conecte sua própria Evolution API.",
        code: "NO_MANAGED",
      }, { status: 400 })
    }
  }

  const instanceName = `zf_${user.id.slice(0, 8)}_${Date.now().toString(36)}`
  const webhookUrl = `${siteUrl()}/api/whatsapp/webhook`
  let result: any
  try {
    result = await createInstance(evo, instanceName, webhookUrl)
  } catch (e: any) {
    return NextResponse.json({ error: `Não foi possível acessar a Evolution API (${e.message}). Verifique a URL.`, code: "GATEWAY_ERROR" }, { status: 400 })
  }
  if (!result.ok || !result.qr) {
    return NextResponse.json({ error: result.error || "Não foi possível gerar o QR Code. Verifique a URL/key da Evolution.", code: "GATEWAY_ERROR" }, { status: 400 })
  }

  const { data, error } = await db.from("wa_connections").insert({
    user_id: user.id, label: body.label || (mode === "managed" ? "WhatsApp (conexão rápida)" : "Meu WhatsApp"), channel: "qr",
    status: "pending", qr_token: instanceName,
    session: { provider: "evolution", mode, url: evo.url, key: evo.key, instance: instanceName },
  }).select("id,label,channel,status").single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ connection: data, qr: result.qr, instance: instanceName })
}

// DELETE — remove conexão (e desconecta a instância Evolution, se houver)
export async function DELETE(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const id = new URL(req.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })
  const db = createAdminClient()
  const { data: conn } = await db.from("wa_connections").select("session").eq("id", id).eq("user_id", user.id).maybeSingle()
  const s: any = conn?.session || {}
  if (s.provider === "evolution" && s.url && s.key && s.instance) {
    try { await logoutInstance({ url: s.url, key: s.key }, s.instance) } catch { /* noop */ }
  }
  await db.from("wa_connections").delete().eq("id", id).eq("user_id", user.id)
  return NextResponse.json({ ok: true })
}
