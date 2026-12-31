export default function sitemap() {
  const base = process.env.BETTER_AUTH_URL || "http://localhost:3000";
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, priority: 1 },
    { url: `${base}/browse`, lastModified: now, priority: 0.9 },
    { url: `${base}/categories`, lastModified: now, priority: 0.8 },
    { url: `${base}/about`, lastModified: now, priority: 0.5 },
    { url: `${base}/contact`, lastModified: now, priority: 0.5 },
    { url: `${base}/become-seller`, lastModified: now, priority: 0.6 },
    { url: `${base}/signup`, lastModified: now, priority: 0.6 },
    { url: `${base}/login`, lastModified: now, priority: 0.4 },
  ];
}
