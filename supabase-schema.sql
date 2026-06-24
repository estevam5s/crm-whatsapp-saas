-- ╔══════════════════════════════════════════════════════════════════╗
-- ║  ZapFunil — Schema SaaS (CRM para WhatsApp)                        ║
-- ╚══════════════════════════════════════════════════════════════════╝

create extension if not exists pgcrypto;

-- ── profiles ──────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  plan_slug text default 'inicial',
  trial_ends_at timestamptz,
  is_demo boolean default false,
  created_at timestamptz default now()
);

-- ── Planos / assinaturas / eventos ────────────────────────────────────
create table if not exists public.app_plans (
  slug text primary key,
  name text not null,
  description text,
  price_month integer not null default 0,
  price_year integer not null default 0,
  stripe_price_month text,
  stripe_price_year text,
  features jsonb default '[]'::jsonb,
  limits jsonb default '{}'::jsonb,
  highlighted boolean default false,
  sort_order integer default 0
);

create table if not exists public.app_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan_slug text not null default 'inicial',
  status text not null default 'inactive',
  stripe_customer_id text,
  stripe_subscription_id text,
  cycle text,
  current_period_end timestamptz,
  refund_eligible_until timestamptz,
  cancel_at_period_end boolean default false,
  updated_at timestamptz default now()
);

create table if not exists public.app_payment_events (
  id text primary key,
  type text,
  user_id uuid,
  created_at timestamptz default now()
);

-- ── Conexões de WhatsApp ──────────────────────────────────────────────
-- channel: cloud_api (oficial Meta) | qr (pareamento por QR — requer worker externo)
create table if not exists public.wa_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text default 'Meu WhatsApp',
  channel text default 'cloud_api',
  phone text,
  status text default 'disconnected',   -- disconnected | pending | connected
  -- Cloud API (oficial)
  phone_number_id text,
  cloud_token text,                      -- token do app Meta (System User)
  -- QR pairing (sessão)
  qr_token text,
  session jsonb default '{}'::jsonb,
  connected_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists idx_wa_user on public.wa_connections(user_id);

-- ── Contatos ──────────────────────────────────────────────────────────
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  wa_id text,                            -- número no formato wa (5511...)
  name text,
  phone text,
  avatar_url text,
  tags text[] default '{}',
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (user_id, wa_id)
);
create index if not exists idx_contacts_user on public.contacts(user_id);

-- ── Conversas ─────────────────────────────────────────────────────────
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete cascade,
  connection_id uuid references public.wa_connections(id) on delete set null,
  last_message text,
  last_message_at timestamptz default now(),
  unread integer default 0,
  created_at timestamptz default now()
);
create index if not exists idx_conv_user on public.conversations(user_id, last_message_at desc);

-- ── Mensagens ─────────────────────────────────────────────────────────
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  direction text not null default 'in',   -- in | out
  body text,
  wa_message_id text,
  status text default 'sent',             -- sent | delivered | read | failed
  created_at timestamptz default now()
);
create index if not exists idx_msg_conv on public.messages(conversation_id, created_at);

-- ── Leads (funil de vendas) ───────────────────────────────────────────
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete set null,
  conversation_id uuid references public.conversations(id) on delete set null,
  name text not null,
  phone text,
  stage text not null default 'novo',     -- novo | em_conversa | qualificado | proposta | ganho | perdido
  value integer default 0,                -- valor potencial (centavos)
  note text,
  position integer default 0,
  assigned_to uuid,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists idx_leads_user_stage on public.leads(user_id, stage, position);

-- ── Membros da equipe ─────────────────────────────────────────────────
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text,
  email text,
  phone text,
  role text default 'corretor',           -- owner | admin | corretor
  status text default 'pendente',         -- pendente | ativo
  invite_token text,
  created_at timestamptz default now()
);
create index if not exists idx_team_owner on public.team_members(owner_id);

-- ── Integrações (ex.: Meta Ads) ───────────────────────────────────────
create table if not exists public.integrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,                     -- meta_ads | webhook | ...
  name text,
  config jsonb default '{}'::jsonb,
  status text default 'inactive',
  created_at timestamptz default now()
);
create index if not exists idx_integrations_user on public.integrations(user_id);

-- ── RLS ───────────────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.app_subscriptions enable row level security;
alter table public.app_plans enable row level security;
alter table public.wa_connections enable row level security;
alter table public.contacts enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.leads enable row level security;
alter table public.team_members enable row level security;
alter table public.integrations enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "own sub" on public.app_subscriptions;
create policy "own sub" on public.app_subscriptions for select using (auth.uid() = user_id);
drop policy if exists "plans public read" on public.app_plans;
create policy "plans public read" on public.app_plans for select using (true);

drop policy if exists "own wa" on public.wa_connections;
create policy "own wa" on public.wa_connections for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "own contacts" on public.contacts;
create policy "own contacts" on public.contacts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "own conv" on public.conversations;
create policy "own conv" on public.conversations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "own msg" on public.messages;
create policy "own msg" on public.messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "own leads" on public.leads;
create policy "own leads" on public.leads for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "own team" on public.team_members;
create policy "own team" on public.team_members for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "own integrations" on public.integrations;
create policy "own integrations" on public.integrations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ── Trigger: cria profile + subscription c/ trial 7 dias ──────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, plan_slug, trial_ends_at)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''), 'inicial', now() + interval '7 days')
  on conflict (id) do nothing;
  insert into public.app_subscriptions (user_id, plan_slug, status)
  values (new.id, 'inicial', 'trialing')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Grants (evita 42501 no PostgREST via service_role) ────────────────
grant usage on schema public to service_role, anon, authenticated;
grant all on all tables in schema public to service_role;
grant select on public.app_plans to anon, authenticated;

-- ── Seed dos planos ───────────────────────────────────────────────────
insert into public.app_plans (slug, name, description, price_month, price_year, stripe_price_month, stripe_price_year, highlighted, sort_order, features, limits)
values
  ('inicial', 'Inicial', 'Autônomo / testar', 0, 0, null, null, false, 0,
    '["1 número de WhatsApp","50 leads/mês","2 membros","Funil até 4 etapas","Caixa de conversas","Histórico de 30 dias"]'::jsonb,
    '{"wa_numbers":1,"leads_month":50,"members":2,"funnel_stages":4,"auto_capture":false,"automations":false,"ai":false,"meta_ads":false,"api":false,"history_days":30,"white_label":false}'::jsonb),
  ('starter', 'Starter', 'Pequeno negócio', 8900, 85400, 'price_1Tlw2PJ6zI3LognzUoeznv6b', 'price_1Tlw2VJ6zI3LognzGKt93DzU', false, 1,
    '["1 número de WhatsApp","500 leads/mês","3 membros","Funil ilimitado","Captura automática de leads","Etiquetas e notas","Respostas rápidas","Histórico de 12 meses"]'::jsonb,
    '{"wa_numbers":1,"leads_month":500,"members":3,"funnel_stages":-1,"auto_capture":true,"automations":false,"ai":false,"meta_ads":false,"api":false,"history_days":365,"white_label":false}'::jsonb),
  ('pro', 'Pro', 'Equipe de vendas / PME', 24900, 239000, 'price_1Tlw2YJ6zI3Lognz3nKksPy2', 'price_1Tlw2YJ6zI3LognztEa6VQ9Y', true, 2,
    '["3 números de WhatsApp","Leads ilimitados","10 membros + distribuição","Automações por etapa","Insights com IA","Integração Meta Ads","Relatórios por vendedor","API de integração","Suporte prioritário"]'::jsonb,
    '{"wa_numbers":3,"leads_month":-1,"members":10,"funnel_stages":-1,"auto_capture":true,"automations":true,"ai":true,"meta_ads":true,"api":true,"history_days":-1,"white_label":false}'::jsonb),
  ('enterprise', 'Enterprise', 'Operação / multi-equipe', 69900, 671000, 'price_1Tlw2aJ6zI3LognzbjDLrm3p', 'price_1Tlw2aJ6zI3Lognzmwgi9rrP', false, 3,
    '["Números de WhatsApp ilimitados","Membros ilimitados + permissões","Marca própria (white-label)","SSO e auditoria","Webhooks e API ampliada","Onboarding assistido (SLA)"]'::jsonb,
    '{"wa_numbers":-1,"leads_month":-1,"members":-1,"funnel_stages":-1,"auto_capture":true,"automations":true,"ai":true,"meta_ads":true,"api":true,"history_days":-1,"white_label":true}'::jsonb)
on conflict (slug) do update set
  name = excluded.name, description = excluded.description,
  price_month = excluded.price_month, price_year = excluded.price_year,
  stripe_price_month = excluded.stripe_price_month, stripe_price_year = excluded.stripe_price_year,
  highlighted = excluded.highlighted, sort_order = excluded.sort_order,
  features = excluded.features, limits = excluded.limits;

notify pgrst, 'reload schema';
