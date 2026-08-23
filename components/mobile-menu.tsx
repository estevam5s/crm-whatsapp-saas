"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { MessageCircle, Menu, X } from "lucide-react"
import { supabase } from "@/lib/supabase"

const LINKS = [
  { href: "#como", label: "Como funciona" },
  { href: "#beneficios", label: "Benefícios" },
  { href: "#planos", label: "Planos" },
]

// Menu hamburguer FULL-SCREEN para o mobile (ocupa a tela toda).
export function MobileMenu() {
  const [open, setOpen] = useState(false)
  const [authed, setAuthed] = useState<boolean | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setAuthed(!!data.session))
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [open])

  const close = () => setOpen(false)

  return (
    <div className="md:hidden">
      <button type="button" aria-label="Abrir menu" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-lg text-text-primary">
        <Menu className="size-6" />
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex min-h-dvh w-full flex-col bg-surface-bg px-4 py-3 sm:px-6">
          <div className="flex h-14 items-center justify-between">
            <Link href="/" onClick={close} className="font-body text-lg font-semibold text-text-primary flex items-center gap-1.5">
              <span className="grid size-7 place-items-center rounded-lg bg-brand-primary"><MessageCircle className="size-4 text-on-brand" /></span>
              ZapFunil
            </Link>
            <button type="button" aria-label="Fechar menu" onClick={close} className="grid size-12 place-items-center rounded-full text-text-primary hover:bg-secondary/40">
              <X className="size-8" strokeWidth={2.5} />
            </button>
          </div>

          <div className="flex flex-1 flex-col justify-between pb-8 pt-12">
            <nav className="flex flex-col gap-8">
              {LINKS.map((l) => (
                <a key={l.href} href={l.href} onClick={close} className="text-4xl font-semibold leading-none text-text-primary transition-opacity hover:opacity-70">
                  {l.label}
                </a>
              ))}
            </nav>
            <div className="flex flex-col gap-3">
              {authed ? (
                <Link href="/app" onClick={close} className="btn-primary flex h-16 items-center justify-center rounded-2xl text-xl">Dashboard</Link>
              ) : (
                <>
                  <Link href="/login" onClick={close} className="flex h-14 items-center justify-center rounded-2xl border border-secondary text-lg font-medium text-text-primary">Entrar</Link>
                  <Link href="/login?mode=signup" onClick={close} className="btn-primary flex h-16 items-center justify-center rounded-2xl text-xl">Começar grátis</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
