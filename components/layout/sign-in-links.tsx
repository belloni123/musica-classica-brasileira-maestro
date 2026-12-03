import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";

// Atalhos "Entrar · Criar conta" no alto das páginas de consulta. Somem para quem já entrou.
export async function SignInLinks() {
  if (await getCurrentUser()) return null;
  return (
    <div className="flex shrink-0 items-center gap-3 text-sm font-semibold text-[var(--catalog-blue)]">
      <Link href="/entrar">Entrar</Link>
      <span aria-hidden="true" className="text-[var(--muted-foreground)]">·</span>
      <Link href="/cadastro">Criar conta</Link>
    </div>
  );
}
