/** Meta tags every content route sets in its own head(). */
export function seo(title: string, description: string) {
  const full = `${title} | TukarMart`;
  return [
    { title: full },
    { name: "description", content: description },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
