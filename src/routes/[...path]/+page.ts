import { paths } from "$lib/site";
import { error } from "@sveltejs/kit";
import type { PageLoad } from "./$types";
export const prerender = true;
export const trailingSlash = "always";
export const entries = () => paths.map((path) => ({ path }));
export const load: PageLoad = ({ params }) => {
  const path = (params.path || "").replace(/\/$/, "");
  if (!paths.includes(path)) error(404);
  return { path };
};
