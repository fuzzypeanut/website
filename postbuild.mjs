import { readdirSync, writeFileSync } from "node:fs";
const pages = readdirSync("dist", { recursive: true })
  .filter((file) => file.endsWith("index.html"))
  .sort();
const links = pages.map(
  (file) =>
    "<url><loc>https://fuzzypeanut.org/" +
    file.slice(0, -10).replaceAll("\\", "/") +
    "</loc></url>",
);
writeFileSync(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    links.join("\n") +
    "\n</urlset>",
);
