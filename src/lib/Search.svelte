<script lang="ts">
  import Search from "@lucide/svelte/icons/search";
  import X from "@lucide/svelte/icons/x";
  import Arrow from "@lucide/svelte/icons/arrow-right";
  import { goto } from "$app/navigation";
  import { afterNavigate } from "$app/navigation";
  import { apps, solutions, articles, headings, sections, slug } from "./site";
  export let dismissMenu: () => void;
  let panel: HTMLDialogElement,
    field: HTMLInputElement,
    query = "";
  const entries = [
    ...Object.entries(headings).map(([key, [name, desc]]) => ({
      name,
      group: "Site",
      href: "/" + key + "/",
      body: [desc, ...(sections[key] || []).flat()].join(" "),
    })),
    ...[
      ["applications", apps],
      ["solutions", solutions],
      ["docs", articles],
    ].flatMap(([key, items]) =>
      (items as string[][]).map(([name, ...text], i) => ({
        name,
        group: headings[String(key)][0],
        href:
          key === "docs" && !i ? "/docs/" : "/" + key + "/" + slug(name) + "/",
        body: text.join(" "),
      })),
    ),
  ];
  $: words = query.toLowerCase().trim().split(/\s+/);
  $: results = entries
    .filter((e) =>
      words.every((word) =>
        (e.name + " " + e.body + " " + e.group).toLowerCase().includes(word),
      ),
    )
    .sort(
      (a, b) =>
        Number(b.name.toLowerCase().includes(words[0])) -
        Number(a.name.toLowerCase().includes(words[0])),
    );
  function show() {
    dismissMenu();
    query = "";
    panel.showModal();
    field.focus();
  }
  afterNavigate(() => panel?.close());
</script>

<svelte:window
  on:keydown={(e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      show();
    }
  }}
/>
<div role="search" class="finder">
  <button
    aria-label="Search FuzzyPeanut"
    aria-haspopup="dialog"
    aria-keyshortcuts="Control+k Meta+k"
    on:click={show}
  >
    <Search size={20} />
  </button>
  <dialog bind:this={panel} aria-label="Search FuzzyPeanut">
    <form
      on:submit|preventDefault={() => {
        if (results.length) {
          panel.close();
          goto(results[0].href);
        }
      }}
    >
      <Search size={20} />
      <input
        type="search"
        aria-label="Search the site"
        placeholder="Search pages and guides"
        bind:value={query}
        bind:this={field}
      />
      <button
        type="button"
        aria-label="Close search"
        on:click={() => panel.close()}
      >
        <X size={21} />
      </button>
    </form>
    <div class="matches">
      <div class="label" role="status">
        {query.trim() ? results.length + " results" : "Explore FuzzyPeanut"}
      </div>
      {#each results as item}<a href={item.href} on:click={() => panel.close()}>
          <span><small>{item.group}</small>{item.name}</span><Arrow size={18} />
        </a>{:else}<p>
          Try an application name or a topic like “hosting”.
        </p>{/each}
    </div>
  </dialog>
</div>

<style>
  dialog {
    color: var(--ink);
    background: var(--paper);
    width: min(92%, 610px);
    padding: 0;
    border: 1px solid var(--rule);
    border-radius: 9px;
    margin: 10vh auto;
    max-height: 80dvh;
  }
  dialog::backdrop {
    background: #171715a8;
  }
  form,
  a {
    display: flex;
    gap: 14px;
    align-items: center;
    padding: 14px 20px;
    border-bottom: 1px solid var(--rule);
  }
  input {
    flex: 1;
    min-width: 0;
    background: none;
    border: none;
    color: inherit;
    font: inherit;
  }
  .matches {
    max-height: 58dvh;
    overflow: auto;
    padding: 16px 20px;
  }
  a {
    justify-content: space-between;
    font-weight: 650;
    padding-inline: 4px;
  }
  small {
    display: block;
    color: var(--muted);
    font-size: 12px;
    font-weight: 500;
  }
  @media (max-width: 1180px) {
    .finder {
      margin-left: auto;
    }
  }
  @media (max-width: 360px) {
    button {
      padding: 5px;
    }
  }
</style>
