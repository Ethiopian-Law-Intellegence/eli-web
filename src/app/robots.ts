import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const publicAllow = ["/", "/about", "/contact", "/privacy", "/terms", "/library", "/cassation", "/proclamations", "/laws/", "/llms.txt"];
  const privateDisallow = ["/api/", "/s/", "/research/", "/app/", "/settings/"];
  return {
    rules: [
      {
        userAgent: "*",
        allow: publicAllow,
        disallow: privateDisallow,
      },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "Google-Extended",
        ],
        allow: publicAllow,
        disallow: privateDisallow,
      },
    ],
    sitemap: "https://seberai.com/sitemap.xml",
    host: "https://seberai.com",
  };
}
