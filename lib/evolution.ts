// Integração com Evolution API (gateway WhatsApp open-source, padrão no Brasil).
// Permite o pareamento por QR Code real — a Evolution roda o socket do WhatsApp
// (Baileys) num servidor sempre-online e expõe REST + QR. Vercel (serverless) não
// roda esse socket, por isso usamos um gateway externo para o fluxo de QR.
//
// Configuração: o usuário informa a URL base + API key da sua instância Evolution,
// ou definimos via env EVOLUTION_API_URL / EVOLUTION_API_KEY.

export type EvoCreds = { url: string; key: string }

export function envEvolution(): EvoCreds | null {
  const url = process.env.EVOLUTION_API_URL || ""
  const key = process.env.EVOLUTION_API_KEY || ""
  if (!url || !key) return null
  return { url: url.replace(/\/+$/, ""), key }
}

function headers(key: string) {
  return { "Content-Type": "application/json", apikey: key }
}

// fetch com timeout (evita travar a função serverless num gateway lento/inacessível)
async function fetchT(url: string, init: RequestInit = {}, ms = 12000): Promise<Response> {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), ms)
  try {
    return await fetch(url, { ...init, signal: ctrl.signal })
  } finally {
    clearTimeout(t)
  }
}

// Cria (ou reaproveita) a instância e retorna o QR Code em base64.
export async function createInstance(creds: EvoCreds, instanceName: string, webhookUrl?: string) {
  const base = creds.url.replace(/\/+$/, "")
  const body: any = {
    instanceName,
    qrcode: true,
    integration: "WHATSAPP-BAILEYS",
  }
  if (webhookUrl) {
    body.webhook = { url: webhookUrl, byEvents: false, base64: true, events: ["MESSAGES_UPSERT"] }
  }
  const res = await fetchT(`${base}/instance/create`, { method: "POST", headers: headers(creds.key), body: JSON.stringify(body) })
  const json = await res.json().catch(() => ({}))
  if (res.ok) {
    const qr = json?.qrcode?.base64 || null
    return { ok: true, qr, raw: json }
  }
  // se já existe, tenta conectar p/ obter o QR
  if (res.status === 403 || res.status === 409 || /already in use|exists/i.test(JSON.stringify(json))) {
    return connectInstance(creds, instanceName)
  }
  return { ok: false, error: json?.response?.message || json?.message || `Evolution ${res.status}` }
}

// Obtém o QR de uma instância existente.
export async function connectInstance(creds: EvoCreds, instanceName: string) {
  const base = creds.url.replace(/\/+$/, "")
  const res = await fetchT(`${base}/instance/connect/${encodeURIComponent(instanceName)}`, { headers: headers(creds.key) })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) return { ok: false, error: json?.message || `Evolution ${res.status}` }
  const qr = json?.base64 || json?.qrcode?.base64 || null
  return { ok: true, qr, raw: json }
}

// Estado da conexão: "open" (conectado), "connecting", "close".
export async function connectionState(creds: EvoCreds, instanceName: string): Promise<string> {
  const base = creds.url.replace(/\/+$/, "")
  try {
    const res = await fetchT(`${base}/instance/connectionState/${encodeURIComponent(instanceName)}`, { headers: headers(creds.key) })
    const json = await res.json().catch(() => ({}))
    return json?.instance?.state || json?.state || "close"
  } catch {
    return "close"
  }
}

// Envia mensagem de texto via Evolution.
export async function evoSendText(creds: EvoCreds, instanceName: string, number: string, text: string): Promise<string> {
  const base = creds.url.replace(/\/+$/, "")
  const res = await fetchT(`${base}/message/sendText/${encodeURIComponent(instanceName)}`, {
    method: "POST", headers: headers(creds.key),
    body: JSON.stringify({ number: number.replace(/\D/g, ""), text }),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json?.message || `Evolution ${res.status}`)
  return json?.key?.id || ""
}

export async function logoutInstance(creds: EvoCreds, instanceName: string) {
  const base = creds.url.replace(/\/+$/, "")
  try { await fetchT(`${base}/instance/logout/${encodeURIComponent(instanceName)}`, { method: "DELETE", headers: headers(creds.key) }) } catch { /* noop */ }
}
