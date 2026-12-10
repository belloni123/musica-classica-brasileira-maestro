"use server";

import { revalidatePath } from "next/cache";
import { requireEditorialWriteAccess } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { parseRecordingFormData } from "@/lib/validators/work-recording";

async function revalidateWork(workId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("works").select("slug").eq("id", workId).single();
  revalidatePath(`/admin/obras/${workId}/editar`);
  if (data?.slug) revalidatePath(`/obras/${data.slug}`);
  revalidatePath("/");
}

export async function addWorkRecording(workId: string, formData: FormData) {
  await requireEditorialWriteAccess();
  const value = parseRecordingFormData(formData);
  const supabase = await createClient();
  const { error } = await supabase.from("work_recordings").insert({ work_id: workId, ...value });
  if (error) throw new Error(`Erro ao adicionar gravação: ${error.message}`);
  await revalidateWork(workId);
}

export async function updateWorkRecording(workId: string, rowId: string, formData: FormData) {
  await requireEditorialWriteAccess();
  const value = parseRecordingFormData(formData);
  const supabase = await createClient();
  const { error } = await supabase
    .from("work_recordings")
    .update({ ...value, updated_at: new Date().toISOString() })
    .eq("id", rowId)
    .eq("work_id", workId);
  if (error) throw new Error(`Erro ao salvar gravação: ${error.message}`);
  await revalidateWork(workId);
}

export async function removeWorkRecording(workId: string, rowId: string) {
  await requireEditorialWriteAccess();
  const supabase = await createClient();
  const { error } = await supabase.from("work_recordings").delete().eq("id", rowId).eq("work_id", workId);
  if (error) throw new Error(`Erro ao remover gravação: ${error.message}`);
  await revalidateWork(workId);
}
