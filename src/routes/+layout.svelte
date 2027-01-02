<script lang="ts">
  let { children } = $props();
  import "../style.css";
  import "../planner.css";
  import { resume, result } from "$lib/state";
  onMount(resume);
  import { page } from "$app/stores";
  import { afterNavigate } from "$app/navigation";
  import { onMount } from "svelte";
  import Search from "$lib/Search.svelte";
  import Sun from "@lucide/svelte/icons/sun";
  import Moon from "@lucide/svelte/icons/moon";
  import Menu from "@lucide/svelte/icons/menu";
  import X from "@lucide/svelte/icons/x";
  import Arrow from "@lucide/svelte/icons/arrow-up-right";
  import Chevron from "@lucide/svelte/icons/chevron-down";
  import Icon from "$lib/Icon.svelte";
  import { headings, apps, solutions, slug, org } from "$lib/site";
  let open = $state(false),
    dark = $state(false),
    toggle: HTMLButtonElement;
  let footerGroups: HTMLDetailsElement[] = [];
  onMount(() => {
    const compact = matchMedia("(max-width: 900px)");
    function syncFooter() {
      for (const group of footerGroups) group.open = !compact.matches;
    }
    syncFooter();
    compact.addEventListener("change", syncFooter);
    return () => compact.removeEventListener("change", syncFooter);
  });
  onMount(() => {
    dark = document.documentElement.dataset.theme === "dark";
    const mobile = matchMedia("(max-width: 1180px)");
    mobile.addEventListener("change", closeAll);
    return () => mobile.removeEventListener("change", closeAll);
  });

  let expanded = $state("");
  let mast: HTMLElement;
  const menus: Record<string, { title: string; links: string[][] }> = {
    applications: {
      title: "Products",
      links: [
          ...apps.map(([name]) => [name, "/applications/" + slug(name) + "/"]),
          ["Browse plugins", "/marketplace/"],
          ["Build your installation", "/build/"],
        ],
    },
    solutions: {
      title: "Businesses",
      links: solutions.map(([name]) => [
        name,
        "/solutions/" + slug(name) + "/",
      ]),
    },
    docs: {
      title: "Resources",
      links: [
        ["Getting started", "/docs/"],
        ["Self-hosting", "/docs/self-hosting/"],
        ["Infrastructure concepts", "/docs/infrastructure-concepts/"],
        ["Security principles", "/docs/security-principles/"],
        ["FAQ", "/faq/"],
        ["Release status", "/releases/"],
        ["Application guide", "/docs/applications/"],
        ["Plugin ecosystem", "/docs/understanding-the-plugin-ecosystem/"],
        ["Developer participation", "/docs/developer-participation/"],
        ["Project roadmap", "/roadmap/"],
      ],
    },
    developers: {
      title: "Developers",
      links: [
        ["Developer overview", "/developers/"],
        ["Plugin architecture", "/docs/understanding-the-plugin-ecosystem/"],
        ...["Rust", "Python", "TypeScript"].map((lang) => [
          lang + " template ↗",
          org + "/plugin-template-" + slug(lang),
        ]),
        ["Contributing", "/docs/developer-participation/"],
      ],
    },
    more: {
      title: "More",
      links: ["about", "roadmap", "releases", "security", "contact"].map(
        (key) => [headings[key][0], "/" + key + "/"],
      ),
    },
  };
  const projectColumns: [string, number[]][] = [
    ["Project", menus.more.links.map((_, i) => i)],
  ];
  const panels: Record<
    string,
    { columns: [string, number[]][]; feature: string[] }
  > = {
    applications: {
      columns: [
        ["Communication", [0, 1, 2]],
        ["Office & files", [3, 4, 5, 6]],
      ],
      feature: [
        "Seven native apps.",
        "See how your inbox, address book and office tools work together.",
        "Explore the suite",
        "/applications/",
      ],
    },
    docs: {
      columns: [
        ["Learn", [0, 6, 7, 1, 2]],
        ["Project resources", [3, 4, 8, 5, 9]],
      ],
      feature: [
        "Run it yourself.",
        "Understand hosting, service providers and the responsibilities of an operator.",
        "Read the guides",
        "/docs/",
      ],
    },
    solutions: {
      columns: [
        ["Personal & small teams", [0, 1, 2]],
        ["Organizations & services", [3, 4, 5]],
      ],
      feature: [
        "Your workspace.",
        "Explore what self-hosting means for a household, school or business.",
        "Compare solutions",
        "/solutions/",
      ],
    },
    developers: {
      columns: [
        ["Get involved", [0, 1, 5]],
        ["Plugin templates", [2, 3, 4]],
      ],
      feature: [
        "Build independently.",
        "Explore open-source and commercial distribution for your own applications.",
        "Explore the ecosystem",
        "/marketplace/",
      ],
    },
  };
  function closeAll() {
    expanded = "";
    open = false;
  }
  function dismissOutside(e: Event) {
    if (!mast?.contains(e.target as Node)) {
      closeAll();
      return;
    }
    if (
      expanded &&
      !(e.target as Element)
        .closest(".branch")
        ?.querySelector("#trigger-" + expanded)
    )
      expanded = "";
  }
  afterNavigate(closeAll);
  function theme() {
    dark = !dark;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try {
      localStorage.theme = document.documentElement.dataset.theme;
    } catch {}
  }
  const groups = [
    ["Product", "applications", "marketplace", "build", "solutions"],
    ["Resources", "docs", "faq", "releases", "roadmap"],
    ["Ecosystem", "developers", "community", "solutions/consultants"],
    ["Project", "about", "contact", "security"],
    ["Legal", "privacy", "terms", "licensing", "trademarks"],
  ];
</script>

<svelte:window
  onpointerdown={dismissOutside}
  onfocusin={dismissOutside}
  onkeydown={(e) => {
    if (e.key === "Escape" && expanded) {
      document.getElementById("trigger-" + expanded)?.focus();
      expanded = "";
    } else if (e.key === "Escape" && open) {
      open = false;
      toggle.focus();
    }
  }}
/>
{#snippet brand()}<a class="brand" href="/">
    <span><img src="/logo-mark.png" alt="" /></span>FuzzyPeanut
  </a>{/snippet}
<a class="skip" href="#main">Skip to content</a>
<header bind:this={mast} class="mast" class:menuOpen={open || !!expanded}>
  <div class="wrap bar">
    {@render brand()}
    <button
      class="mobile"
      bind:this={toggle}
      aria-label="Toggle navigation"
      aria-controls="navigation"
      aria-expanded={open}
      onclick={() => (open = !open)}
    >
      {#if open}<X />{:else}<Menu />{/if}
    </button>
    <nav class:open id="navigation" aria-label="Main">
      <h2 class="visually-hidden">Navigation Menu</h2>
      {#each ["applications", "marketplace", "solutions", "docs", "developers", "community", "more"] as key}
        {@const menu = menus[key]}
        {@const panel = panels[key]}
        <div class="branch" class:extra={key === "more"}>
          {#if key !== "more"}<a
              href={"/" + key + "/"}
              aria-current={$page.url.pathname.startsWith("/" + key + "/")
                ? "page"
                : undefined}
            >
              {headings[key][0]}
            </a>{/if}
          {#if menu}
            <button
              id={"trigger-" + key}
              aria-label={menu.title}
              aria-controls={"links-" + key}
              aria-expanded={expanded === key}
              onclick={() => (expanded = expanded === key ? "" : key)}
            >
              {#if key === "more"}More{/if}<Chevron size={15} />
            </button>
            <div hidden={expanded !== key} class="drop" id={"links-" + key}>
              <div class="dropBody">
                {#each panel?.columns ?? projectColumns as [label, indices]}
                  <div class="linkGroup">
                    <strong class="label">{label}</strong>
                    {#each indices as i}
                      {@const [name, url] = menu.links[i]}
                      <a href={url} onclick={closeAll}>
                        {#if key === "applications"}<Icon {i} />{/if}{name}
                        {#if !url.startsWith("https:")}<Arrow
                            class="shortcut"
                            size={15}
                            aria-hidden="true"
                          />{/if}
                      </a>
                    {/each}
                  </div>
                {/each}
                {#if key === "applications"}
                  <div class="planLinks">
                    {#each menu.links.slice(apps.length) as [name,url]}
                      <a href={url} onclick={closeAll}>{name}<Arrow size={16}/></a>
                    {/each}
                  </div>
                {/if}
                {#if panel}
                  <div class="menuFeature">
                    <b>{panel.feature[0]}</b>
                    <p>{panel.feature[1]}</p>
                    <a href={panel.feature[3]} onclick={closeAll}>
                      {panel.feature[2]}<Arrow size={17} />
                    </a>
                  </div>
                {/if}
              </div>
            </div>
          {/if}
        </div>
      {/each}
      <a class="btn mobile" href="/build/">
        Build Your FuzzyPeanut {#if $result.items.length}<span class="count">
            {$result.items.length}
          </span>{:else}<Arrow size={18} />{/if}
      </a>
    </nav>
    <Search dismissMenu={closeAll} />
    <button
      class="theme"
      aria-label="Toggle dark theme"
      aria-pressed={dark}
      onclick={theme}
    >
      {#if dark}<Sun size={21} />{:else}<Moon size={21} />{/if}
    </button>
    <a class="btn topcta" href="/build/">
      Build Your FuzzyPeanut {#if $result.items.length}<span class="count">
          {$result.items.length}
        </span>{:else}<Arrow size={18} />{/if}
    </a>
  </div>
</header>
<main id="main">{@render children()}</main>
<footer aria-label="Footer">
  <div class="wrap foot">
    <div>
      {@render brand()}
      <p>Self-hosted. Open source. Yours.</p>
    </div>
    {#each groups as [title, ...items], i}
      <details bind:this={footerGroups[i]} open>
        <summary>{title}<Chevron size={18} /></summary>
        <nav aria-label={title}>
          <ul>
            {#each items as key}
              <li>
                <a href={"/" + key + "/"}>
                  {headings[key]?.[0] || "Consultants"}
                </a>
              </li>
            {/each}
            {#if title === "Project"}<li><a href={org}>GitHub ↗</a></li>{/if}
          </ul>
        </nav>
      </details>
    {/each}
  </div>
</footer>
