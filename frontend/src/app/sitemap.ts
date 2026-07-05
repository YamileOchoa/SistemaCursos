import type { MetadataRoute } from "next";
import { listCourses } from "@/lib/api";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/courses`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/login`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/register`, changeFrequency: "yearly", priority: 0.3 },
  ];

  try {
    const courses = await listCourses();
    const courseRoutes: MetadataRoute.Sitemap = courses.map((c) => ({
      url: `${SITE_URL}/courses/${c.id}`,
      changeFrequency: "weekly",
      priority: 0.7,
    }));
    return [...staticRoutes, ...courseRoutes];
  } catch {
    // Si el backend no está disponible en tiempo de build, devuelve solo lo estático
    return staticRoutes;
  }
}
