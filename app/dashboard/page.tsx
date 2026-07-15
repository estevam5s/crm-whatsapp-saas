import { redirect } from "next/navigation"

// Compat: alguns links/históricos apontam para /dashboard. O painel real é /app.
export default function DashboardRedirect() {
  redirect("/app")
}
