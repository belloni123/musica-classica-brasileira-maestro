import { safeExternalUrl } from "@/lib/catalog/types";

export type RecordingValues = {
  url: string;
  description: string | null;
  sort_order: number;
};

/** Lê o formulário de uma gravação: link obrigatório (http ou https), descrição e ordem opcionais. */
export function parseRecordingFormData(formData: FormData): RecordingValues {
  const rawUrl = String(formData.get("url") ?? "").trim();
  const url = safeExternalUrl(rawUrl);
  if (!url) throw new Error("Informe um link válido, começando com https://.");

  const description = String(formData.get("description") ?? "").trim();
  if (description.length > 500) throw new Error("A descrição pode ter no máximo 500 caracteres.");

  const order = Number(String(formData.get("sort_order") ?? "").trim() || "1");
  if (!Number.isInteger(order) || order < 1 || order > 99) throw new Error("A ordem deve ser um número de 1 a 99.");

  return { url, description: description || null, sort_order: order };
}
