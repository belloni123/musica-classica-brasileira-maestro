import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { ComposerAvatar } from "@/components/catalog/composer-avatar";
import { createClient } from "@/lib/supabase/server";
import { composerEntryName, composerLifeSpan } from "@/lib/catalog/composers";
import { WorkTitle } from "@/components/catalog/work-title";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export default async function PublicComposerPage({ params }: PageProps) {
  const { slug } = await params;


    const supabase = await createClient();
    const publicColumns = "id,display_name,canonical_name,entry_name,birth_date,birth_date_text,birth_year,birth_city,birth_state,death_date,death_date_text,death_year,death_city,short_biography,long_biography";
    const withPhoto = await supabase
      .from("composers")
      .select(`${publicColumns},photo_path`)
      .eq("slug", slug)
      .eq("publication_status", "published")
      .maybeSingle();
    const withoutPhoto = withPhoto.error?.code === "42501"
      ? await supabase.from("composers").select(publicColumns)
        .eq("slug", slug).eq("publication_status", "published").maybeSingle()
      : null;
    const error = withoutPhoto ? withoutPhoto.error : withPhoto.error;
    const composer = (withoutPhoto?.data ?? withPhoto.data) as (typeof withPhoto.data) | null;

    if (error) throw new Error("Não foi possível consultar o compositor.");
    if (!composer) notFound();
    const { data: works, error: worksError } = await supabase.from("works")
      .select("id,display_title,slug,composition_year_start").eq("composer_id", composer.id)
      .eq("publication_status", "published").order("display_title").limit(100);
    if (worksError) throw new Error("Não foi possível carregar as obras.");

    return (
      <div className="grid gap-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <ComposerAvatar
            className="h-36 w-36 sm:h-44 sm:w-44"
            name={composer.display_name}
            src={!withoutPhoto && composer.photo_path
              ? supabase.storage.from("composer-photos").getPublicUrl(composer.photo_path).data.publicUrl
              : null}
          />
          <div className="max-w-3xl">
            <p className="mb-3 text-sm text-[var(--accent)]">Compositor</p>
            <h1 className="text-3xl font-semibold leading-tight text-[var(--foreground-strong)] sm:text-4xl md:text-5xl">
              {composerEntryName(composer)}
            </h1>
            {composerLifeSpan(composer) ? (
              <p className="mt-4 text-lg text-[var(--muted-foreground)]">{composerLifeSpan(composer)}</p>
            ) : null}
          </div>
        </div>
        <Card className="max-w-4xl">
          <h2 className="text-2xl font-normal">Biografia</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[var(--muted-foreground)]">
            {composer.long_biography ?? composer.short_biography ?? "Biografia não informada."}
          </p>
        </Card>
        <section className="grid gap-3"><h2 className="text-2xl">Obras publicadas</h2>
          {works?.map(work => <Link href={`/obras/${work.slug}`} key={work.id}><Card><WorkTitle title={work.display_title} /></Card></Link>)}
          {!works?.length && <p>Nenhuma obra publicada deste compositor.</p>}
          <Link className="underline" href={`/buscar?compositor=${encodeURIComponent(composer.display_name)}`}>Pesquisar todas as obras</Link>
        </section>
      </div>
    );
}
