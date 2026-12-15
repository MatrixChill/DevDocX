import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { LibraryItemDetail } from "@/components/library/item-detail";
import {
  LIBRARY_BY_ID,
  LIBRARY_ITEMS,
  descriptionFor,
  promptForLibraryItem,
  relatedLibrary,
} from "@/lib/library";
import "../../library.css";
import "../../item.css";
import "../../demo-lab.css";
import "@/app/styles/designlab.css";

type Params = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return LIBRARY_ITEMS.map((item) => ({ id: item.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const item = LIBRARY_BY_ID.get(id);
  if (!item) return { title: "Resource not found" };
  const locale = (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
  const description = descriptionFor(item, locale).text;
  return {
    title: item.sourceName === "DevDocX" || item.sourceName === item.name ? item.name : `${item.name} · ${item.sourceName}`,
    description: description.slice(0, 300),
    alternates: { canonical: `/library/item/${item.id}` },
    openGraph: {
      title: `${item.name} · DevDocX`,
      description: description.slice(0, 300),
      type: "article",
    },
  };
}

export default async function LibraryItemPage({ params }: Params) {
  const { id } = await params;
  const item = LIBRARY_BY_ID.get(id);
  if (!item) notFound();

  const related = relatedLibrary(item, 4);
  const prompts = {
    pt: promptForLibraryItem({ item, locale: "pt" }),
    en: promptForLibraryItem({ item, locale: "en" }),
  };

  return <LibraryItemDetail item={item} related={related} prompts={prompts} />;
}
