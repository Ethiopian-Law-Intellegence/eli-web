import type { MetadataRoute } from "next";
import { fetchPublicCorpusDocuments } from "@/lib/public-laws";

const SITE_URL = "https://seberai.com";

export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/cassation`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/proclamations`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/library`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  const docs = await fetchPublicCorpusDocuments();
  const lawEntries: MetadataRoute.Sitemap = docs.map((doc) => ({
    url: `${SITE_URL}/laws/${encodeURIComponent(doc.doc_code)}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: doc.hierarchy_level <= 2 || doc.hierarchy_level === 5 ? 0.8 : 0.7,
  }));

  return [...staticEntries, ...lawEntries];
}
