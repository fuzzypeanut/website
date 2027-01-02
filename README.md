# FuzzyPeanut website

The source of https://fuzzypeanut.org: the public pages and the installation planner.

Use Node.js 22.22 or compatible and npm. From this directory run `npm ci` (or `npm install`), then `npm run build`. Serve the contents of `dist` at the site root on a static web host with directory indexes, for example `npx serve dist`. Opening files directly from disk will not resolve site URLs. No environment variables, accounts or database are needed. Nothing is published by the build.

The site runs on Cloudflare Pages, in the project `fuzzypeanut`. A merge does not publish it. After a build, whoever has access to that account publishes `dist`:

```sh
npx wrangler pages deploy dist --project-name fuzzypeanut --branch main
```

`static/_headers` holds the security headers that Cloudflare Pages sends.

Run `npm run check` for Svelte and TypeScript checks and `npm test` for content, dependency, validation and blueprint tests. After building, install Chromium with `npx playwright install chromium` and run `npm run e2e`. Browser tests intercept requests locally and check navigation, theme persistence, responsive layouts and links. They do not test external websites.

The SvelteKit layout owns global navigation and theme preferences. Edit the application descriptions, concepts and route list in src/lib/site.ts. The catch-all page renders the matching content. Shared application icons, the suite grid and documentation navigation live in src/lib. Styling and responsive breakpoints live in src/style.css. The original supplied logo, local illustration and font are served locally. The postbuild step writes a sitemap. SvelteKit generates the fallback error page. Configure the static host to serve 404.html for unknown paths. Search runs locally and can be opened with Ctrl+K or Command+K.

## Planning an installation

The marketplace and all eight build stages share one local draft per browser origin. Export draft preserves unfinished choices. Download blueprint produces a desired configuration in the site's fuzzypeanut-blueprint/1 JSON format. Keep both files private. Import validates keys, field formats and catalog choices and checks derived blueprint data before asking to replace a draft. Share links carry only profile and explicit app IDs in a URL fragment. Never enter credentials. Secret references are local labels.

Update src/lib/catalog.ts for plugins, releases, capabilities, publisher metadata and presets. The resolver rebuilds dependencies from explicit selections, tracks parents and checks semantic ranges and compatibility. A wildcard indicates unspecified versions. Update src/lib/model.ts for profiles, hosting, orchestration, services and conditional fields. Add validation rules in validation.ts and tests in tests/planner.test.ts. Version the draft and provide migration before changing stored keys.

The JSON represents planning intent only. No deployment combination is certified here. The command adapter in command.ts writes the official installer's command for a plan, or lists the choices that the release cannot install. It offers only channels with a published installer. When a stable release is public, set its version in src/lib/release.ts: the texts about the state of the project, the channels and the command follow from it. Review legal drafts, hosting logs, project status and brand permissions with the owner before publication.

## Visual checks

After a production build, run `npm run e2e` to capture the homepage, marketplace, first setup step and completed blueprint at 390, 768 and 1440 pixels under `test-results/visual`. Use the same browser, operating system and font environment for repeat runs.

To compare full-page screenshots pixel by pixel, use Python 3 with Pillow and run `python3 tests/compare_home.py BASELINE CANDIDATE`. Each folder holds screenshot-390.png, screenshot-768.png and screenshot-1440.png.
