import { Plus, Save, Trash2 } from "lucide-react";
import { addWorkRecording, removeWorkRecording, updateWorkRecording } from "@/app/admin/obras/recording-actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export type WorkRecordingRow = {
  id: string;
  url: string | null;
  description: string | null;
  sort_order: number | null;
};

function RecordingFields({ row }: { row?: WorkRecordingRow }) {
  return (
    <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_5rem]">
      <label className="grid gap-1 text-sm">
        <span className="font-medium">Link</span>
        <Input name="url" type="url" required placeholder="https://www.youtube.com/watch?v=..." defaultValue={row?.url ?? ""} />
      </label>
      <label className="grid gap-1 text-sm">
        <span className="font-medium">Descrição (opcional)</span>
        <Input name="description" maxLength={500} placeholder="Ex.: Orquestra Sinfônica Brasileira / regente (ano)" defaultValue={row?.description ?? ""} />
      </label>
      <label className="grid gap-1 text-sm">
        <span className="font-medium">Ordem</span>
        <Input name="sort_order" type="number" min={1} max={99} defaultValue={row?.sort_order ?? 1} />
      </label>
    </div>
  );
}

export function WorkRecordingsSection({ rows, workId }: { rows: WorkRecordingRow[]; workId: string }) {
  const addAction = addWorkRecording.bind(null, workId);

  return (
    <Card className="grid gap-5">
      <div>
        <h2 className="text-lg font-semibold">Gravações</h2>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Links para ouvir a obra (YouTube, Spotify ou outro site). A descrição aparece ao lado do link na página da obra; deixe em branco se não quiser texto. A ordem define qual gravação aparece primeiro.
        </p>
      </div>

      {rows.length > 0 ? (
        <div className="grid gap-4">
          {rows.map(row => (
            <div className="grid gap-3 rounded-md border border-[var(--border)] p-3" key={row.id}>
              <form action={updateWorkRecording.bind(null, workId, row.id)} className="grid gap-3">
                <RecordingFields row={row} />
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" type="submit" variant="secondary">
                    <Save size={14} aria-hidden="true" />
                    Salvar gravação
                  </Button>
                </div>
              </form>
              <form action={removeWorkRecording.bind(null, workId, row.id)}>
                <Button size="sm" type="submit" variant="ghost">
                  <Trash2 size={14} aria-hidden="true" />
                  Remover gravação
                </Button>
              </form>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-[var(--muted-foreground)]">Nenhuma gravação cadastrada.</p>
      )}

      <form action={addAction} className="grid gap-3 border-t border-[var(--border)] pt-4">
        <h3 className="text-sm font-semibold">Adicionar gravação</h3>
        <RecordingFields />
        <div>
          <Button size="sm" type="submit">
            <Plus size={14} aria-hidden="true" />
            Adicionar
          </Button>
        </div>
      </form>
    </Card>
  );
}
