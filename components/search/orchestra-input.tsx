"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { orchestraInputKeys, parseOrchestraInput } from "@/lib/catalog/orchestra-input";
import { searchInstrumentLabels } from "@/lib/catalog/instrumentation";

// "Usar minha orquestra": lê a formação escrita livremente e preenche os campos da tabela,
// marcando "no máximo estes números". Instrumentos não mencionados ficam com 0.
export function OrchestraInput() {
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<{ read: string; unknown: string[] } | null>(null);

  function fill(form: HTMLFormElement | null) {
    if (!form) return;
    const { values, unknown } = parseOrchestraInput(text);
    if (Object.keys(values).length === 0) {
      setFeedback({ read: "", unknown: unknown.length ? unknown : [text.trim()] });
      return;
    }
    for (const key of orchestraInputKeys) {
      const field = form.elements.namedItem(`qtd_${key}`);
      if (field instanceof HTMLInputElement) field.value = String(values[key] ?? 0);
    }
    const maximum = form.querySelector<HTMLInputElement>('input[name="modo"][value="maximo"]');
    if (maximum) maximum.checked = true;
    const read = orchestraInputKeys
      .filter((key) => (values[key] ?? 0) > 0)
      .map((key) => `${searchInstrumentLabels[key].label.replace(/ \(.*\)$/, "")} ${values[key]}`)
      .join(" · ");
    setFeedback({ read, unknown });
  }

  return (
    <div className="mt-5 grid gap-2 border-t border-[var(--border)] pt-4">
      <p className="text-sm font-semibold">Usar minha orquestra</p>
      <p className="text-xs leading-5 text-[var(--muted-foreground)]">
        Em vez de preencher campo por campo, escreva aqui a formação da sua orquestra, do jeito que preferir: “2 2 2 2 — 4
        2 3 1 — timp — hp”, “3222-4231-timp+1-str” ou “2 flautas, 2 oboés, 4 trompas”. Ao clicar em Preencher, os campos acima são
        completados e a busca passa a ser “no máximo estes números”. Instrumentos que você não escrever ficam com 0.
      </p>
      <textarea
        aria-label="Formação da minha orquestra"
        className="min-h-20 rounded-sm border border-[var(--border)] bg-white px-3 py-2 text-sm"
        maxLength={500}
        onChange={(event) => setText(event.target.value)}
        placeholder="Ex.: 2 2 2 2 — 2 2 0 0 — timp"
        value={text}
      />
      <div>
        <Button
          disabled={!text.trim()}
          onClick={(event) => fill(event.currentTarget.closest("form"))}
          size="sm"
          type="button"
          variant="secondary"
        >
          Preencher
        </Button>
      </div>
      {feedback ? (
        <div aria-live="polite" className="grid gap-1 text-xs leading-5">
          {feedback.read ? <p>Entendi: {feedback.read}. Agora é só clicar em Pesquisar.</p> : null}
          {feedback.unknown.length ? (
            <p className="text-[var(--accent)]">Não reconheci: {feedback.unknown.join(", ")}.</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
