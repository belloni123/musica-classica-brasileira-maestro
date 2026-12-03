import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

// Período de testes: sem assinatura. Quem não entrou vê o convite para login;
// quem já entrou, mas ainda não tem acesso completo, é orientado a falar com a administração.
export function ContentLock({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <Card className="grid gap-4 border-dashed bg-[color-mix(in_srgb,var(--accent)_5%,var(--surface))]">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--background)] text-[var(--accent)] shadow-[var(--button-inset)]">
          <Lock size={18} aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-semibold">
            {signedIn ? "Seu acesso ainda não inclui todos os detalhes." : "Faça login para acessar detalhes."}
          </h2>
          <p className="mt-1 text-sm leading-6 text-[var(--muted-foreground)]">
            {signedIn
              ? "Fale com a administração da plataforma para liberar o acesso completo."
              : "Mais detalhes disponíveis para usuários cadastrados."}
          </p>
        </div>
      </div>
      {signedIn ? null : (
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild size="sm" variant="secondary">
            <Link href="/entrar">Entrar</Link>
          </Button>
          <span className="text-sm text-[var(--muted-foreground)]">
            Ainda não tem acesso?{" "}
            <Link className="font-semibold text-[var(--catalog-blue)] underline" href="/cadastro">
              Clique aqui.
            </Link>
          </span>
        </div>
      )}
    </Card>
  );
}
