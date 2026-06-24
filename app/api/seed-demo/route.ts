import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest } from "@/lib/saas"

export const dynamic = "force-dynamic"

// Popula a conta com dados de exemplo (contatos, conversas, leads) p/ o usuário
// ver o CRM funcionando antes de conectar o WhatsApp. Idempotente por contato.
const DEMO = [
  { wa: "5511988887766", name: "Rebeca Ferreira", stage: "novo", last: "Oi! Vi o anúncio de vocês 🙂", msgs: ["Oi! Vi o anúncio de vocês 🙂", "Queria saber mais sobre os planos"] },
  { wa: "5511977776655", name: "Denise Lopes", stage: "em_conversa", last: "Pode me mandar os valores?", msgs: ["Boa tarde!", "Pode me mandar os valores?"] },
  { wa: "5511966665544", name: "Marcelo Dias", stage: "qualificado", last: "Fechou, vou apresentar pra equipe", msgs: ["Gostei da proposta", "Fechou, vou apresentar pra equipe"] },
  { wa: "5511955554433", name: "Ariel Imóveis", stage: "proposta", last: "Me manda a proposta por escrito", msgs: ["Bom dia", "Me manda a proposta por escrito"] },
  { wa: "5511944443322", name: "João Santos", stage: "ganho", last: "Perfeito, pode emitir 🎉", msgs: ["Topei!", "Perfeito, pode emitir 🎉"] },
]

export async function POST(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const db = createAdminClient()

  // se já tem leads, não duplica
  const { count } = await db.from("leads").select("id", { count: "exact", head: true }).eq("user_id", user.id)
  if ((count || 0) > 0) return NextResponse.json({ ok: true, skipped: true })

  for (const d of DEMO) {
    const { data: contact } = await db.from("contacts").upsert(
      { user_id: user.id, wa_id: d.wa, name: d.name, phone: d.wa },
      { onConflict: "user_id,wa_id" }
    ).select("id").single()
    if (!contact) continue

    const { data: conv } = await db.from("conversations").insert({
      user_id: user.id, contact_id: contact.id, last_message: d.last,
      last_message_at: new Date().toISOString(), unread: d.stage === "novo" ? 1 : 0,
    }).select("id").single()

    if (conv) {
      let i = 0
      for (const m of d.msgs) {
        await db.from("messages").insert({
          user_id: user.id, conversation_id: conv.id,
          direction: i % 2 === 0 ? "in" : "out", body: m, status: "delivered",
          created_at: new Date(Date.now() - (d.msgs.length - i) * 60000).toISOString(),
        })
        i++
      }
    }

    await db.from("leads").insert({
      user_id: user.id, contact_id: contact.id, conversation_id: conv?.id,
      name: d.name, phone: d.wa, stage: d.stage,
      value: Math.floor(Math.random() * 500000),
    })
  }

  return NextResponse.json({ ok: true, seeded: DEMO.length })
}
