"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ChoirVoiceFields } from "@/components/forms/choir-voice-fields";
import { orchestraTypes } from "@/lib/catalog/options";
import { formatDuration } from "@/lib/catalog/duration";

export type WorkSaveFeedback = { message: string } | null;

export type ComposerOption = { id: string; display_name: string };

export type WorkFormData = {
  composer_id?: string | null;
  canonical_title?: string | null;
  display_title?: string | null;
  composition_year_start?: number | null;
  composition_year_end?: number | null;
  duration_minutes?: number | null;
  formation_type?: string | null;
  soloist_type?: string | null;
  has_soloist?: boolean | null;
  has_choir?: boolean | null;
  main_source?: string | null;
  performance_notes?: string | null;
  instrumentation_text?: string | null;
  instrumentation_review?: string | null;
  slug?: string | null;
};

export function WorkForm({ action, composers, submitLabel, work, choirVoices = [] }: {
  action: (previous: WorkSaveFeedback, formData: FormData) => Promise<WorkSaveFeedback>;
  composers: ComposerOption[];
  submitLabel: string;
  work?: WorkFormData;
  choirVoices?: string[];
}) {
  const [feedback, submit, isPending] = useActionState(action, null);
  const selectedSoloist = work?.soloist_type ?? (work?.has_soloist ? "" : "none");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    // Submit without React's automatic form reset so successive edits keep the choir selection.
    startTransition(() => submit(formData));
  }

  return <form action={submit} onSubmit={handleSubmit} className="grid gap-6">
    <Card className="grid gap-4">
      <h2 className="text-lg font-semibold">Identificação</h2>
      <label className="grid gap-2 text-sm font-medium">
        Compositor
        <select className="h-10 rounded-md border border-[var(--border)] bg-white px-3 text-sm"
          defaultValue={work?.composer_id ?? ""} name="composer_id" required>
          <option value="">Selecionar compositor</option>
          {composers.map(composer => <option key={composer.id} value={composer.id}>{composer.display_name}</option>)}
        </select>
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium">
          Título canônico
          <Input defaultValue={work?.canonical_title ?? ""} name="canonical_title" required />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Título de exibição
          <Input defaultValue={work?.display_title ?? ""} name="display_title" required />
        </label>
      </div>
    </Card>

    <Card className="grid gap-4">
      <h2 className="text-lg font-semibold">Dados musicais</h2>
      <label className="grid gap-2 text-sm font-medium">
        Ano de composição
        <Input defaultValue={work?.composition_year_start ?? work?.composition_year_end ?? ""}
          min={0} max={3000} name="composition_year_start" type="number" />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Duração
        <span className="flex items-center gap-2">
          <Input defaultValue={formatDuration(work?.duration_minutes, { roundUp: false }) ?? ""} name="duration_minutes" placeholder={"8'20\""} type="text" />
        </span>
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Meio de execução
        <select className="h-10 rounded-md border border-[var(--border)] bg-white px-3 text-sm"
          defaultValue={orchestraTypes.some(type => type === work?.formation_type) ? work?.formation_type ?? "" : ""} name="formation_type">
          <option value="">Selecionar</option>
          {orchestraTypes.map(type => <option key={type} value={type}>{type}</option>)}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Solista(s)
        <select className="h-10 rounded-md border border-[var(--border)] bg-white px-3 text-sm"
          defaultValue={selectedSoloist} name="soloist_type" required>
          {selectedSoloist === "" && <option value="">Selecionar</option>}
          <option value="none">Nenhum</option>
          <option value="vocal">Vocal</option>
          <option value="instrumental">Instrumental</option>
        </select>
      </label>
      <ChoirVoiceFields hasChoir={work?.has_choir} selectedVoices={choirVoices} />
      <label className="grid gap-2 text-sm font-medium">
        Fórmula de instrumentação
        {work?.instrumentation_review && <span className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-normal text-amber-900" role="note">
          <strong>A revisar:</strong> {work.instrumentation_review} A marca some quando você salvar a obra.
        </span>}
        <textarea
          className="min-h-24 rounded-md border border-[var(--border)] bg-white px-3 py-2 font-mono text-sm"
          defaultValue={work?.instrumentation_text ?? ""}
          name="instrumentation_text"
          placeholder={"violino solo\n2[1.picc] 2 2 2 — 4 2 3 1 — timp+2 — hp — cordas\nperc: bombo, prato"}
        />
        <span className="text-xs font-normal text-[var(--muted-foreground)]">Solistas e coro em linhas acima da fórmula; a linha &quot;perc:&quot; abaixo. Regras em docs/abreviaturas-abm.md.</span>
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Observações
        <textarea
          className="min-h-24 rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm"
          defaultValue={work?.performance_notes ?? ""}
          name="performance_notes"
          placeholder="Informações úteis para a execução da obra"
        />
      </label>
    </Card>

    <Card className="grid gap-4">
      <h2 className="text-lg font-semibold">Disponibilidade de material</h2>
      <label className="grid gap-2 text-sm font-medium">
        Link ou informação sobre o material
        <Input defaultValue={work?.main_source ?? ""} name="main_source" placeholder="https://… ou fora de catálogo" type="text" />
      </label>
    </Card>

    <div className="flex flex-wrap items-center justify-end gap-3">
      {!isPending && feedback && <p className="text-sm font-medium text-green-800" role="status">{feedback.message}</p>}
      <Button disabled={isPending} type="submit">{isPending ? "Salvando..." : submitLabel}</Button>
    </div>
  </form>;
}
