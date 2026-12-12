import type { MetadataRoute } from "next";
import { getArticlePath, publicPages, SITE_URL } from "@/lib/site-metadata";
import { slugify } from "@/lib/slug";
import { createAnonServerClient } from "@/lib/supabase/server";
import type { Publication } from "@/lib/supabase/types";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = Object.entries(publicPages)
    .filter(([, page]) => !("noIndex" in page))
    .map(([path]) => ({ url: new URL(path, SITE_URL).href }));

  const { data, error } = await createAnonServerClient()
    .from("publications")
    .select("title, slug, updated_at")
    .not("content", "is", null)
    .order("updated_at", { ascending: false })
    .returns<Pick<Publication, "title" | "slug" | "updated_at">[]>();
  if (error) throw new Error(`Could not load publications for sitemap: ${error.message}`);

  const articles = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const article of data ?? []) {
    const slug = article.slug?.trim() || slugify(article.title);
    if (!slug) continue;

    const url = new URL(getArticlePath(slug), SITE_URL).href;
    if (articles.has(url)) continue;

    const modified = new Date(article.updated_at);
    articles.set(url, Number.isNaN(modified.getTime()) ? { url } : { url, lastModified: modified });
  }

  return [...pages, ...articles.values()];
}
