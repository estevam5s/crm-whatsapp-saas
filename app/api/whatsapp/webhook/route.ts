import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"

export const dynamic = "force-dynamic"

// Verificação do webhook (Meta faz um GET com hub.challenge)
export async function GET(req: Request) {
  const url = new URL(req.url)
  const mode = url.searchParams.get("hub.mode")
  const token = url.searchParams.get("hub.verify_token")
  const challenge = url.searchParams.get("hub.challenge")
  if (mode === "subscribe" && token && token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN) {
    return new NextResponse(challenge || "", { status: 200 })
  }
  return new NextResponse("forbidden", { status: 403 })
}

// Recebe mensagens da Meta e grava como conversa/mensagem/contato/lead
export async function POST(req: Request) {
  let payload: any
  try { payload = await req.json() } catch { return NextResponse.json({ ok: true }) }
  const db = createAdminClient()

  try {
    const entries = payload?.entry || []
    for (const entry of entries) {
      for (const change of entry?.changes || []) {
        const value = change?.value || {}
        const phoneNumberId = value?.metadata?.phone_number_id
        if (!phoneNumberId) continue

        // descobre o dono pela conexão (phone_number_id)
        const { data: conn } = await db.from("wa_connections").select("id,user_id").eq("phone_number_id", phoneNumberId).maybeSingle()
        if (!conn) continue
        const ownerId = conn.user_id as string

        const contactsMeta = value?.contacts || []
        const nameByWa: Record<string, string> = {}
        for (const c of contactsMeta) nameByWa[c?.wa_id] = c?.profile?.name || ""

        for (const m of value?.messages || []) {
          const waId = m?.from
          if (!waId) continue
          const text = m?.text?.body || m?.button?.text || `[${m?.type || "mensagem"}]`

          // upsert contato
          const { data: contact } = await db.from("contacts").upsert(
            { user_id: ownerId, wa_id: waId, name: nameByWa[waId] || waId, phone: waId, updated_at: new Date().toISOString() },
            { onConflict: "user_id,wa_id" }
          ).select("id,name").single()

          // acha/cria conversa
          let convId: string | undefined
          const { data: existing } = await db.from("conversations").select("id").eq("user_id", ownerId).eq("contact_id", contact!.id).maybeSingle()
          if (existing) {
            convId = existing.id
            await db.from("conversations").update({ last_message: text, last_message_at: new Date().toISOString(), unread: 1 }).eq("id", convId)
          } else {
            const { data: nc } = await db.from("conversations").insert({
              user_id: ownerId, contact_id: contact!.id, connection_id: conn.id,
              last_message: text, last_message_at: new Date().toISOString(), unread: 1,
            }).select("id").single()
            convId = nc?.id
          }

          // grava mensagem
          if (convId) {
            await db.from("messages").insert({
              user_id: ownerId, conversation_id: convId, direction: "in",
              body: text, wa_message_id: m?.id, status: "delivered",
            })
          }

          // captura automática de lead (se ainda não existir lead p/ esse contato)
          const { data: lead } = await db.from("leads").select("id").eq("user_id", ownerId).eq("contact_id", contact!.id).maybeSingle()
          if (!lead) {
            await db.from("leads").insert({
              user_id: ownerId, contact_id: contact!.id, conversation_id: convId,
              name: nameByWa[waId] || waId, phone: waId, stage: "novo",
            })
          }
        }
      }
    }
  } catch {
    // nunca falha o webhook (Meta reenviaria); retorna 200
  }
  return NextResponse.json({ received: true })
}
