import { test, expect } from "@playwright/test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve, extname } from "node:path";
const root = "https://fuzzypeanut.org";
test.beforeEach(async ({ page }) => {
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== root) return route.abort();
    const path = resolve(
      "dist",
      "." + url.pathname + (url.pathname.endsWith("/") ? "index.html" : ""),
    );
    if (!path.startsWith(resolve("dist") + "/") || !existsSync(path))
      return route.fulfill({ status: 404 });
    await route.fulfill({
      path,
      contentType: (
        {
          ".html": "text/html",
          ".css": "text/css",
          ".js": "application/javascript",
          ".woff2": "font/woff2",
          ".webp": "image/webp",
        } as Record<string, string>
      )[extname(path)],
    });
  });
  page.on("pageerror", (error) => {
    throw error;
  });
});
test("all local links resolve", () => {
  for (const file of readdirSync("dist", {
    recursive: true,
    encoding: "utf8",
  }).filter((f) => f.endsWith("index.html"))) {
    const html = readFileSync("dist/" + file, "utf8");
    expect(html).toContain("<h1");
    for (const [, href] of html.matchAll(/href="(\/[^"#]*)/g))
      expect(existsSync("dist" + href), file + " → " + href).toBeTruthy();
  }
});
test("product discovery and guides", async ({ page }) => {
  await page.goto(root);
  await page.getByText("Explore Applications").click();
  await page.locator(".suite a").first().click();
  await expect(page.locator("h1")).toHaveText("Mail");
  await page.getByText("Application documentation").click();
  await page.locator(".next a").last().click();
  await expect(page.locator("h1")).toHaveText("Infrastructure concepts");
});
test("mobile navigation and persisted theme", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto(root);
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Toggle dark theme").click();
  await page.getByLabel("Toggle navigation").click();
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("Toggle navigation")).toBeFocused();
  await page.getByLabel("Toggle navigation").click();
  await page.getByText("Marketplace", { exact: true }).first().click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
test("responsive pages", async ({ page }) => {
  for (const width of [1440, 1100, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 950 });
    for (const path of [
      "/",
      "/applications/spreadsheets/",
      "/docs/",
      "/marketplace/",
      "/build/",
      "/developers/",
      "/solutions/consultants/",
    ]) {
      await page.goto(root + path);
      await page.evaluate(() => document.fonts.ready);
      if (width === 1440)
        await page.screenshot({
          path: "test-results/desktop" + path.replaceAll("/", "-") + ".png",
          fullPage: true,
        });
      if (path === "/" && width !== 320)
        await page.screenshot({ path: "test-results/home" + width + ".png" });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path + width,
      ).toBeLessThanOrEqual(width);
    }
  }
});
test("site search by title, content and keyboard", async ({ page }) => {
  await page.goto(root);
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("Control+k");
  const input = page.getByRole("searchbox");
  await expect(input).toBeFocused();
  await input.fill("no such result 123");
  await expect(page.getByRole("status")).toHaveText("0 results");
  await input.fill("IMAP");
  await page.getByRole("dialog").getByRole("link", { name: /Mail/ }).click();
  await expect(page.locator("h1")).toHaveText("Mail");
  await page.getByLabel("Search FuzzyPeanut", { exact: true }).first().click();
  await input.fill("Self-hosting");
  await input.press("Enter");
  await expect(page.locator("h1")).toHaveText("Self-hosting");
});
test("missing nested addresses retain styling on static hosts", async ({
  page,
}) => {
  for (const [width, file] of [
    [390, "index.html"],
    [768, "404.html"],
  ] as const) {
    await page.setViewportSize({ width, height: 850 });
    await page.route("**/old/address", (route) =>
      route.fulfill({ path: "dist/" + file, contentType: "text/html" }),
    );
    await page.goto(root + "/old/address");
    await expect(page.locator("h1")).toHaveText("We couldn’t find that page.");
    await expect(page.locator(".bar")).toHaveCSS("display", "flex");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
});
test("desktop menu shortcuts and mobile More", async ({ page }) => {
  await page.goto(root);
  await page.waitForLoadState("networkidle");
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const [name, label] of [
    ["Products", "Calendar"],
    ["Businesses", "Enterprises"],
    ["Developers", "Rust template ↗"],
    ["Resources", "Self-hosting"],
  ]) {
    const trigger = nav.getByRole("button", { name, exact: true });
    await trigger.click();
    await expect(
      nav.getByRole("link", { name: label, exact: true }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
  await page.setViewportSize({ width: 390, height: 850 });
  await page.getByLabel("Toggle navigation").click();
  await nav.getByRole("button", { name: "More" }).click();
  await nav.getByRole("link", { name: "Roadmap" }).click();
  await expect(page.locator("h1")).toHaveText("Roadmap");
});
test("mobile app shortcuts operate independently of site navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto(root);
  const more = page.locator(".related-row summary");
  await more.click();
  const shortcuts = page.locator(".related-row details > div");
  await expect(shortcuts).toHaveCSS("width", "160px");
  await expect(shortcuts).toHaveCSS("height", "128px");
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
  await more.click();
  await page.getByText("Developer templates", { exact: true }).click();
  await expect(page.locator("#templates")).toBeInViewport();
});
test("short mobile menus scroll independently and close on resize", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 470 });
  await page.goto(root);
  await page.waitForLoadState("networkidle");
  const nav = page.getByRole("navigation", { name: "Main" });
  const trigger = page.getByLabel("Toggle navigation");
  await trigger.click();
  await nav.getByRole("button", { name: "Products" }).click();
  const lastApp = nav.getByText("Presentations", { exact: true });
  await lastApp.scrollIntoViewIfNeeded();
  await expect(lastApp).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toEqual(0);
  await page.keyboard.press("Escape");
  await expect(nav.getByRole("button", { name: "Products" })).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(nav).toBeVisible();
});
test("mobile footer groups work with keyboard and reopen on desktop", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(root);
  await page.waitForLoadState("networkidle");
  const footer = page.getByRole("contentinfo");
  const resources = footer.locator("summary").filter({ hasText: "Resources" });
  await resources.focus();
  await page.keyboard.press("Enter");
  await expect(footer.getByRole("link", { name: "FAQ" })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(footer.getByRole("link", { name: "FAQ" })).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(footer.getByRole("link", { name: "FAQ" })).toBeVisible();
});
test("application list adapts from tablet to phone", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto(root);
  await page.waitForLoadState("networkidle");
  const list = page.getByRole("list", { name: "Native applications" });
  await expect(list.getByRole("link")).toHaveCount(7);
  const columns = () =>
    list.evaluate(
      (node) =>
        new Set(
          [...node.children].map((item) => item.getBoundingClientRect().left),
        ).size,
    );
  expect(await columns()).toBe(2);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await columns()).toBe(1);
  await list.getByRole("link", { name: /Presentations/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Presentations",
  );
});
for (const advanced of [false, true])
  test(
    advanced ? "cloud and managed database" : "household and export",
    async ({ page }) => {
      await page.goto(root + "/build/");
      await page.waitForFunction(() => localStorage.plan);
      let step = 1;
      const next = async () => {
        await page.getByRole("button", { name: /^Next/ }).click();
        await page.waitForURL("**/build/" + ++step + "/");
      };
      if (advanced) await page.getByText("Let me customize").click();
      await next();
      await next();
      await next();
      if (advanced) {
        await page.getByRole("button", { name: /DigitalOcean/ }).click();
        await page
          .getByRole("combobox", { name: "Infrastructure" })
          .selectOption("Droplets");
      }
      await next();
      if (advanced)
        await page
          .getByRole("combobox", { name: "PostgreSQL" })
          .selectOption("Amazon RDS for PostgreSQL");
      await next();
      if (advanced)
        await page.getByLabel("PostgreSQL hostname").fill("db.private");
      await page.getByLabel("Application hostname").fill("https://bad");
      await expect(page.getByRole("button", { name: /^Next/ })).toBeDisabled();
      await page.getByLabel("Application hostname").fill("suite.example.org");
      await next();
      await page.reload();
      await expect(page.locator(".architecture")).toContainText(
        advanced ? "Amazon RDS" : "Bundled PostgreSQL",
      );
      await next();
      await expect(page.getByText("Blueprint ready")).toBeVisible();
      const command = page.getByLabel("Installation command");
      if (advanced) {
        await expect(command).toHaveCount(0);
        await expect(page.getByRole("main")).toContainText(
          "This release cannot use Amazon RDS for PostgreSQL",
        );
      } else
        await expect(command).toContainText("FP_APP_HOST=suite.example.org");
      if (advanced)
        await page.screenshot({
          path: "test-results/wizard.png",
          fullPage: true,
        });
      const download = page.waitForEvent("download");
      await page.getByText("Download blueprint").click();
      const file = await (await download).path();
      await page.getByText("Share configuration").click();
      await expect(page.getByLabel("Share link")).not.toHaveValue(
        /private|example/,
      );
      page.once("dialog", (dialog) => dialog.accept());
      await page.getByText("Start over").click();
      await page.getByLabel("Import blueprint").setInputFiles(file!);
      await page.getByText("Load plan").click();
      await expect(page.locator("details pre")).toContainText(
        "suite.example.org",
      );
    },
  );
test("marketplace and shared dependencies survive reload", async ({ page }) => {
  await page.goto(root + "/marketplace/");
  await page.waitForFunction(() => localStorage.plan);
  await page.getByLabel("Search plugins").fill("review");
  await page.locator("main summary").first().click();
  await page
    .getByRole("combobox", { name: "Category" })
    .selectOption("Productivity");
  await page.getByLabel("Add Documents").click();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByLabel("Add Spreadsheets").click();
  await page.reload();
  await expect(page.locator("aside")).toContainText("Files");
  await page.getByLabel("Remove Documents").click();
  await expect(page.locator("aside")).toContainText("Files");
  await page.goto(root + "/build/3/");
  await expect(
    page.getByText("Files was added because Spreadsheets requires it."),
  ).toBeVisible();
  await page.getByText("Keep explicitly").click();
  await page.locator("aside").getByLabel("Unselect Spreadsheets").click();
  await expect(page.locator("aside")).toContainText("Files");
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await page.waitForURL("**/build/2/");
  await page.goBack();
  await expect(
    page.locator("h2").filter({ hasText: "Resolve dependencies" }),
  ).toBeVisible();
});
test("mobile dark planner, revalidation and safe sharing", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(root + "/marketplace/");
  await page.waitForFunction(() => localStorage.plan);
  await page.getByLabel("Toggle dark theme").click();
  await page.getByLabel("Add Documents").click();
  await page.locator(".mobileSummary").click();
  for (let step = 1; step <= 8; step++) {
    await page.waitForURL(step === 1 ? "**/build/" : "**/build/" + step + "/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      String(step),
    ).toBe(390);
    if (step < 8) await page.locator(".pager .primary").click();
  }
  await page.getByText("Share configuration").click();
  const link = await page.getByLabel("Share link").inputValue();
  await page.getByLabel("Unselect Documents").click();
  await expect(page.getByText("Download blueprint")).toHaveCount(0);
  await page.goto(link);
  await page.getByText("Load plan").click();
  await page.waitForURL("**/build/2/");
  await expect(page.locator("aside")).toContainText("Files");
});

test("homepage columns and navigation stay aligned with selected apps", async ({
  page,
}) => {
  await page.goto(root + "/marketplace/");
  await page.waitForFunction(() => localStorage.plan);
  await page.getByLabel("Add Documents").click();
  await page.goto(root);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".topcta .count")).toHaveText("2");
  for (const width of [
    1920, 1440, 1361, 1281, 1251, 1181, 1180, 768, 390, 320,
  ]) {
    await page.setViewportSize({ width, height: 900 });
    const bar = page.locator(".mast .bar");
    const column = page.locator("main > .wrap").first();
    await expect(column).toHaveCSS("max-width", "1280px");
    const apps = page.getByRole("navigation", { name: "Explore applications" });
    await expect(apps).toHaveCSS("max-width", "1280px");
    await expect(apps.getByRole("link")).toHaveCount(7);
    expect((await apps.boundingBox())!.width).toBeCloseTo(
      (await column.boundingBox())!.width,
    );
    const content = (await column.boundingBox())!;
    const header = (await bar.boundingBox())!;
    expect(content.width).toBeLessThanOrEqual(1280);
    if (width > 360) expect(header.x).toBeCloseTo(content.x);
    const right = await bar.evaluate((el) =>
      Math.max(
        ...Array.from(el.children, (c) => c.getBoundingClientRect().right),
      ),
    );
    expect
      .soft(right, "Header at " + width)
      .toBeLessThanOrEqual(header.x + header.width + 1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
});

for (const width of [390, 768, 1440]) {
  test(`product journey screenshots at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const capture = async (name: string) => {
      await page.mouse.move(0, 0);
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        name,
      ).toBe(width);
      await page.screenshot({
        path: `test-results/visual/${name}/screenshot-${width}.png`,
        fullPage: true,
        animations: "disabled",
      });
    };
    await page.goto(root);
    await page.waitForFunction(() => localStorage.plan);
    await capture("home");
    await page.goto(root + "/marketplace/");
    await page.getByLabel("Add Documents").click();
    await expect(page.locator("aside")).toContainText("Files");
    await capture("marketplace");
    await page.goto(root + "/build/");
    await expect(page.locator("aside")).toContainText("Documents");
    await capture("profile");
    for (let step = 2; step <= 8; step++) {
      await page.locator(".pager .primary").click();
      await page.waitForURL("**/build/" + step + "/");
      if (step === 7) await capture("review");
    }
    await expect(page.getByText("Blueprint ready")).toBeVisible();
    await capture("blueprint");
  });
}
