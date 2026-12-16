import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { services } from "@/content/services";
import { work } from "@/content/work";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${site.url}${path}`,
    lastModified,
    changeFrequency: "monthly",
    priority,
  });

  return [
    page("", 1),
    page("/audit", 0.9),
    page("/services", 0.8),
    ...services.map((s) => page(`/services/${s.slug}`, 0.8)),
    page("/work", 0.8),
    ...work.map((c) => page(`/work/${c.slug}`, 0.7)),
    page("/about", 0.6),
    page("/contact", 0.6),
    page("/responsible-ai", 0.5),
    page("/privacy", 0.3),
  ];
}
