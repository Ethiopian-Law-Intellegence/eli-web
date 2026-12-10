import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/about", "/contact", "/privacy", "/terms", "/library"],
        disallow: ["/api/", "/s/", "/research/", "/app/"],
      },
    ],
    sitemap: "https://seberai.com/sitemap.xml",
    host: "https://seberai.com",
  };
}
