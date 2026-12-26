import { createClient, type QueryParams } from "@sanity/client";
import { createImageUrlBuilder } from "@sanity/image-url";

export const client = createClient({
  projectId: "0oy97pjb",
  dataset: "production",
  apiVersion: "2025-01-01",
  // Pages are built once, so read the live data: the CDN can lag behind a fresh edit.
  useCdn: false,
  perspective: "published",
});

const builder = createImageUrlBuilder(client);
export const urlFor = (source: Parameters<typeof builder.image>[0]) =>
  builder.image(source);

/**
 * Build-time fetch. Network and query errors are rethrown so the build
 * fails and the last good deploy stays live.
 */
export async function sanityFetch<T>(
  query: string,
  params: QueryParams = {},
): Promise<T> {
  try {
    return await client.fetch<T>(query, params);
  } catch (error) {
    throw new Error(
      `[sanity] Query failed, stopping the build: ${(error as Error).message}`,
      { cause: error },
    );
  }
}

/** Drop documents without a slug, warning with the document name. */
export function withSlug<T extends { slug?: string | null }>(
  docs: T[],
  type: string,
  label: (doc: T) => string | null | undefined,
): (T & { slug: string })[] {
  return docs.filter((doc): doc is T & { slug: string } => {
    if (doc.slug) return true;
    console.warn(`[sanity] Skipping ${type} "${label(doc) ?? "untitled"}": no slug.`);
    return false;
  });
}
