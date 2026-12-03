import { titleParts } from "@/lib/catalog/titles";

/** Renders a work title, showing *marked* names of larger works in italics. */
export function WorkTitle({ title }: { title: string | null | undefined }) {
  return <>{titleParts(title).map((part, index) => part.italic ? <em key={index}>{part.text}</em> : <span key={index}>{part.text}</span>)}</>;
}
