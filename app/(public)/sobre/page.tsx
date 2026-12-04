import { Card } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="grid gap-6">
      <h1 className="text-3xl font-semibold">Sobre</h1>
      <Card>
        <p className="text-sm leading-6 text-[var(--muted-foreground)]">
          Brasil Orquestral é um guia de referência para performance de repertório brasileiro
          para orquestra.
        </p>
      </Card>
    </div>
  );
}
