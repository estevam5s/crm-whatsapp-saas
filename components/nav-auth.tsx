"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

/** Dashboard quando logado; Entrar + Começar grátis quando deslogado. */
export function NavAuth() {
  const [authed, setAuthed] = useState<boolean | null>(null)
  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => { if (active) setAuthed(!!data.session) })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setAuthed(!!s))
    return () => { active = false; sub.subscription.unsubscribe() }
  }, [])
  if (authed) return <Link href="/app" className="btn-primary text-xs px-3 py-1.5 min-h-8 rounded-md">Dashboard</Link>
  return (
    <>
      <Link href="/login" className="text-sm font-ui font-medium text-text-secondary hover:text-text-primary">Entrar</Link>
      <Link href="/login?mode=signup" className="btn-primary text-xs px-3 py-1.5 min-h-8 rounded-md">Começar grátis</Link>
    </>
  )
}
