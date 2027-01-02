<script lang="ts">
  import Icon from "./Icon.svelte";
  import Plus from "@lucide/svelte/icons/plus";
  import Check from "@lucide/svelte/icons/check";
  import Package from "@lucide/svelte/icons/package";
  import { type Entry, nameOf, capabilityName } from "./catalog";
  import { apps, slug } from "./site";
  import { toggle, draft, result, removeWithDependents } from "./state";
  export let p: Entry;
  export let detail = false;
  $: selected = $draft.ids.includes(p.id);
  $: parents = ($result.reasons[p.id] || [])
    .filter((i) => i !== "selected")
    .map(nameOf);
  $: index = apps.findIndex((a) => slug(a[0]) === p.id);
</script>

<div class:pluginCard={!detail} class:chosen={selected || parents.length > 0}>
  {#if !detail}
    <a class="appTitle" href={"/applications/" + p.id + "/"}>
      {#if index >= 0}<Icon i={index} />{:else}<Package />{/if}<span>
        <small>{p.category}</small><b>{p.name}</b>
      </span>
    </a>
    <p>{p.description}</p>
    <small>{p.availability} · {p.license}</small>
  {:else}
    <h3>Plugin details</h3>
    <p>
      {p.publisher.name} · {p.publisher.type} · {p.license} · {p.pricingModel}
    </p>
    <p>
      {p.availability} · {p.version || "Version unverified"}. Target and CPU
      compatibility require local verification.
    </p>
    <p>
      Provides · {Object.keys(p.provides || {})
        .map(capabilityName)
        .join(", ") || "None"}<br />Consumes · {p.needs
        ?.map((n) => capabilityName(n.id) + (n.optional ? " (optional)" : ""))
        .join(", ") || "None"}
    </p>
  {/if}
  {#each [false, true] as optional}
    {@const links = p.needs?.filter((n) => !!n.optional === optional) || []}
    {#if links.length || detail}<small>
        {optional ? "Optional" : "Requires"} · {#each links as n, i}{i
            ? ", "
            : ""}<a class="link" href={"/applications/" + n.id + "/"}>
            {nameOf(n.id)}
          </a>{:else}None{/each}
      </small>{/if}
  {/each}
  {#if parents.length}<small>Required by {parents.join(", ")}</small>{/if}
  <button
    class="selectApp"
    class:on={selected}
    aria-label={(selected ? "Remove " : "Add ") + p.name}
    on:click={() => toggle(p.id)}
  >
    {#if selected}<Check size={16} /> Selected · Remove{:else if parents.length}Keep
      explicitly{:else}<Plus size={16} /> Add to installation{/if}
  </button>
  {#if parents.length && !selected}<button
      class="small"
      on:click={() => removeWithDependents(p.id)}
    >
      Remove with dependents
    </button>{/if}
  {#if detail}<div class="row">
      <a class="link" href="/marketplace/">Marketplace</a><a
        class="link"
        href="/build/"
      >
        Resume installation →
      </a>
    </div>{/if}
</div>
