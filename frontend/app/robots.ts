import type { MetadataRoute } from "next";
import { SITE_URL } from "@taskShivManager/lib/siteConfig";

const PUBLIC_PATHS = [
  "/",
  "/features",
  "/pricing",
  "/security",
  "/privacy",
  "/terms",
  "/refund-policy",
  "/login",
  "/signup",
  "/llms.txt",
  "/llms-full.txt",
];

const PRIVATE_PATHS = [
  "/dashboard",
  "/createTask",
  "/assignedTask",
  "/editTask",
  "/team",
  "/analytics",
  "/settings",
  "/api/",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: PUBLIC_PATHS,
        disallow: PRIVATE_PATHS,
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "PerplexityBot",
          "Google-Extended",
        ],
        allow: PUBLIC_PATHS,
        disallow: PRIVATE_PATHS,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
