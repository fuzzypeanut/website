import adapter from "@sveltejs/adapter-static";
export default {
  kit: {
    paths: { relative: false },
    output: { bundleStrategy: "single" },
    adapter: adapter({ pages: "dist", assets: "dist", fallback: "404.html" }),
    // Only scripts of this site run. SvelteKit adds the hash of its own start script to each page.
    csp: {
      mode: "hash",
      directives: {
        "default-src": ["none"],
        "script-src": ["self"],
        "style-src": ["self", "unsafe-inline"],
        "img-src": ["self", "data:"],
        "font-src": ["self"],
        "connect-src": ["self"],
        "manifest-src": ["self"],
        "base-uri": ["none"],
        "form-action": ["self"],
      },
    },
    prerender: { handleMissingId: "warn" },
  },
};
