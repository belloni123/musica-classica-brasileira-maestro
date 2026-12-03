/**
 * Work titles may mark the name of a larger work in italics with asterisks, e.g. "Sinfonia (de *Il Guarany*)".
 * titleParts splits the title for rendering; plainTitle removes the marks for metadata, alt text and search.
 */
export type TitlePart = { text: string; italic: boolean };

export function titleParts(title: string | null | undefined): TitlePart[] {
  if (!title) return [];
  return title
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map(part => part.length > 2 && part.startsWith("*") && part.endsWith("*")
      ? { text: part.slice(1, -1), italic: true }
      : { text: part.replace(/\*/g, ""), italic: false });
}

export function plainTitle(title: string | null | undefined) {
  return titleParts(title).map(part => part.text).join("");
}
