import type { ReactNode } from "react";
import { safeExternalUrl } from "@/lib/catalog/types";

/** Link to another site: blue, underlined and marked with ↗ so visitors can tell it is clickable. */
export function ExternalLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return <a className={`external-link ${className}`.trim()} href={href} target="_blank" rel="noopener noreferrer">
    {children}<span className="sr-only"> (abre em outra aba)</span>
  </a>;
}

/** Plain text in which web addresses become clickable links. */
export function TextWithLinks({ text }: { text: string }) {
  return <>{text.split(/(https?:\/\/[^\s<>()]+[^\s<>().,;:!?"'])/g).map((part, index) => {
    const href = index % 2 === 1 ? safeExternalUrl(part) : null;
    return href ? <ExternalLink key={index} href={href} className="break-all">{part}</ExternalLink> : part;
  })}</>;
}
