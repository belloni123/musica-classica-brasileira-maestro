import Link from "next/link";
import { redirect } from "next/navigation";
import { signUp } from "@/lib/auth/actions";
import { getCurrentUser } from "@/lib/auth/session";
import { getSiteText } from "@/lib/content/site-texts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type SignUpPageProps = {
  searchParams: Promise<{ error?: string }>;
};

const errorMessages: Record<string, string> = {
  validacao: "Confira o nome e o e-mail.",
  senha: "A senha precisa ter pelo menos 10 caracteres, com letra maiúscula, letra minúscula e número.",
  confirmacao: "As duas senhas não são iguais.",
  duplicado: "Já existe uma conta com esse e-mail. Entre com ela ou use \"Esqueci minha senha\".",
  limite: "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente novamente.",
  indisponivel: "Não foi possível criar a conta agora. Tente novamente em alguns minutos.",
};

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  if (await getCurrentUser()) redirect("/minha-conta");
  const params = await searchParams;
  const errorMessage = params.error ? errorMessages[params.error] : null;
  const intro = await getSiteText("signup_intro");

  return (
    <div className="mx-auto grid w-full max-w-md gap-6">
      <div>
        <p className="mb-3 text-sm text-[var(--accent)]">Conta</p>
        <h1 className="text-4xl font-semibold leading-tight text-[var(--foreground-strong)]">Criar conta</h1>
        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[var(--muted-foreground)]">{intro}</p>
      </div>
      <Card className="p-6">
        <form action={signUp} className="grid gap-4">
          {errorMessage ? (
            <p className="rounded-md border border-[var(--border)] bg-[var(--muted)] px-3 py-2 text-sm text-[var(--foreground)]" role="alert">
              {errorMessage}
            </p>
          ) : null}
          <input autoComplete="off" className="hidden" name="company" tabIndex={-1} type="text" />
          <label className="grid gap-2 text-sm font-medium">
            Nome completo
            <Input autoComplete="name" maxLength={120} minLength={2} name="full_name" required />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            E-mail
            <Input autoComplete="email" name="email" required type="email" />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Senha
            <Input autoComplete="new-password" maxLength={128} minLength={10} name="password" required type="password" />
            <span className="text-xs font-normal text-[var(--muted-foreground)]">
              Pelo menos 10 caracteres, com letra maiúscula, letra minúscula e número.
            </span>
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Repita a senha
            <Input autoComplete="new-password" maxLength={128} minLength={10} name="confirmation" required type="password" />
          </label>
          <Button type="submit">Criar conta</Button>
          <p className="text-sm text-[var(--muted-foreground)]">
            Já tem conta?{" "}
            <Link className="font-semibold underline" href="/entrar">
              Entrar
            </Link>
          </p>
        </form>
      </Card>
    </div>
  );
}
