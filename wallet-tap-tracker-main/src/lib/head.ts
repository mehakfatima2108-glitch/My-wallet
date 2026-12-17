/** Title and share tags for one screen. */
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} — MY WALLET` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} — MY WALLET` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
