"use client";

import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

// Esvazia todos os campos do formulário (textos, números, listas e caixas de marcar)
// e volta para a página de busca sem filtros.
export function clearFormFields(form: HTMLFormElement) {
  for (const element of Array.from(form.elements)) {
    if (element instanceof HTMLSelectElement) {
      const reset = element.dataset.resetValue ?? "";
      const hasReset = Array.from(element.options).some((option) => option.value === reset);
      element.value = hasReset ? reset : (element.options[0]?.value ?? "");
    } else if (element instanceof HTMLInputElement) {
      if (element.type === "checkbox") element.checked = false;
      else if (element.type === "radio") element.checked = element.hasAttribute("data-reset-checked");
      else if (!["hidden", "submit", "button", "reset"].includes(element.type)) element.value = "";
    } else if (element instanceof HTMLTextAreaElement) {
      element.value = "";
    }
  }
}

export function ClearSearchButton({ href }: { href: string }) {
  const router = useRouter();
  return (
    <Button
      aria-label="Limpar filtros"
      onClick={(event) => {
        const form = event.currentTarget.closest("form");
        if (form) clearFormFields(form);
        router.push(href);
      }}
      size="sm"
      title="Limpar filtros"
      type="button"
      variant="secondary"
    >
      <RotateCcw size={18} aria-hidden="true" />
    </Button>
  );
}
