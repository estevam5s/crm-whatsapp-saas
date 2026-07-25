// Integração com o WhatsApp via API oficial da Meta (WhatsApp Cloud API).
// Envio: POST graph.facebook.com/v21.0/<PHONE_NUMBER_ID>/messages
// Recebimento: webhook (app/api/whatsapp/webhook) — Meta envia as mensagens.

const GRAPH = "https://graph.facebook.com/v21.0"

export type CloudCreds = { phoneNumberId: string; token: string }

// Resolve credenciais: da conexão (por usuário) ou do ambiente (fallback global).
export function resolveCreds(conn?: { phone_number_id?: string | null; cloud_token?: string | null } | null): CloudCreds | null {
  const phoneNumberId = conn?.phone_number_id || process.env.WHATSAPP_PHONE_NUMBER_ID || ""
  const token = conn?.cloud_token || process.env.WHATSAPP_CLOUD_TOKEN || ""
  if (!phoneNumberId || !token) return null
  return { phoneNumberId, token }
}

// Envia mensagem de texto. Retorna o id da mensagem ou lança erro.
export async function sendText(creds: CloudCreds, to: string, body: string): Promise<string> {
  const res = await fetch(`${GRAPH}/${creds.phoneNumberId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${creds.token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: to.replace(/\D/g, ""),
      type: "text",
      text: { preview_url: true, body },
    }),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json?.error?.message || `WhatsApp API ${res.status}`)
  return json?.messages?.[0]?.id || ""
}

// Verifica se as credenciais são válidas consultando o número.
export async function checkCreds(creds: CloudCreds): Promise<{ ok: boolean; display?: string; error?: string }> {
  try {
    const res = await fetch(`${GRAPH}/${creds.phoneNumberId}?fields=display_phone_number,verified_name`, {
      headers: { Authorization: `Bearer ${creds.token}` },
    })
    const json = await res.json()
    if (!res.ok) return { ok: false, error: json?.error?.message || `HTTP ${res.status}` }
    return { ok: true, display: json?.display_phone_number || json?.verified_name }
  } catch (e: any) {
    return { ok: false, error: e.message }
  }
}

// Normaliza número para wa_id (somente dígitos, com DDI).
export function toWaId(phone: string): string {
  let d = (phone || "").replace(/\D/g, "")
  if (d.length <= 11 && !d.startsWith("55")) d = "55" + d
  return d
}
