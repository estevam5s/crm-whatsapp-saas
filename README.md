<div align="center">

<img src="public/brand-logo.png" alt="ZapFunil" width="130" />

# ZapFunil — CRM de WhatsApp para Transformar Conversas em Vendas

**Conecte o WhatsApp, atenda pelas conversas, mova os leads pelo funil e trabalhe em equipe — um CRM de WhatsApp direto ao ponto, com integrações e planos.**

O **ZapFunil** é um **CRM de WhatsApp** enxuto e eficiente: conecta o número, centraliza as **conversas**, organiza os leads em um **funil** e permite trabalho em **equipe** — com integrações, billing recorrente e painel administrativo.

🔗 **Produção:** [crm-whatsapp-saas-jade.vercel.app](https://crm-whatsapp-saas-jade.vercel.app)

<br/>

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)

</div>

---

## 🎯 O que é o ZapFunil

Um **CRM de WhatsApp** que foca no essencial: conversas + funil + time. Transforma o atendimento no zap em um processo comercial organizado, sem complexidade desnecessária.

## 👥 Para quem serve

- **Pequenos times de vendas** no WhatsApp.
- Negócios locais que atendem e vendem pelo zap.
- Quem quer **funil simples** e conversas organizadas.

## ✨ Funcionalidades

- **Conexão WhatsApp** — pareamento via QR Code (`/app/conexao`)
- **Conversas** — atendimento unificado (`/app/conversas`, `/api/conversations`)
- **Funil** — leads e etapas (`/app/funil`, `/api/leads`)
- **Equipe** — atendentes e distribuição (`/app/time`, `/api/team`)
- **Integrações** — (`/app/integracoes`, `/api/integrations`)
- **Webhook do WhatsApp** — (`/api/whatsapp/webhook`)
- **Billing e admin** — (`/app/billing`, `/app/admin`)

## 💳 Billing (Stripe)

`/api/checkout` → `/api/webhook` (assinado) → `/api/portal`.

## 🧰 Stack tecnológica

- **Next.js** (App Router) · **React** · **TypeScript**
- **Tailwind CSS** + **lucide-react**
- **Supabase** (Postgres, Auth, RLS)
- **Stripe** (assinaturas) · **qrcode** (pareamento)
- **Vercel** (deploy)

## 🧭 Rotas principais

- **Público**: `/`, `/login`, `/2fa`, `/legal/[doc]`
- **App**: `/app`, `/app/conversas`, `/app/funil`, `/app/conexao`, `/app/time`, `/app/integracoes`, `/app/billing`, `/app/admin`
- **API**: `/api/whatsapp/webhook`, `/api/conversations`, `/api/leads`, `/api/team`, `/api/integrations`, `/api/dashboard`, `/api/plans`, `/api/checkout`, `/api/subscription`, `/api/portal`, `/api/webhook`, `/api/admin`

## 🔐 Variáveis de ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
WHATSAPP_API_URL=...
WHATSAPP_API_KEY=...
```

## ▶️ Como rodar localmente

```bash
npm install\ncp .env.example .env.local   # preencha as variáveis\nnpm run dev
```

## 📜 Scripts

| Script | Ação |\n|---|---|\n| `npm run dev` | desenvolvimento |\n| `npm run build` | build de produção |\n| `npm run start` | sobe o build |\n| `npm run lint` | lint |

## 🛡️ Segurança

- Autenticação e isolamento de dados por conta (RLS no Supabase).\n- Webhooks de pagamento assinados; chave `service_role` restrita ao servidor.\n- 2FA quando disponível e boas práticas de headers/CSP.

## 🗺️ Roadmap

- Respostas rápidas e etiquetas
- Automação de funil
- Relatórios de atendimento
- IA para sugestão de resposta

## 📄 Licença

Projeto proprietário. Todos os direitos reservados ao autor.

---

<div align="center">
Feito com ❤ · <a href="https://crm-whatsapp-saas-jade.vercel.app">crm-whatsapp-saas-jade.vercel.app</a>
</div>
