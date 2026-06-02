import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/metadata";

const routes = [
  "",
  "/login",
  "/register",
  "/register/student",
  "/register/teacher",
  "/forgot-password",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return routes.map((route) => ({
    url: `${siteConfig.url}${route || "/"}`,
    lastModified: now,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
}
