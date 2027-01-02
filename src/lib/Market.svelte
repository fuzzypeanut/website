<script lang="ts">
  import { categories, plugins, capabilityName } from "./catalog";
  import Plugin from "./Plugin.svelte";

  let query = "",
    sort = "Name",
    filters: Record<string, string> = {};
  const groups: Record<string, string[]> = {
    Category: categories,
    Publisher: ["First-party", "Community", "Commercial"],
    License: [...new Set(plugins.map((p) => p.license))],
    Pricing: ["Free", "Commercial"],
    Compatibility: ["Qualified", "Unverified"],

    Status: [
      "Available",
      "Development preview",
      "Experimental",
      "Planned",
      "Unsupported",
    ],
  };
  $: shown = plugins
    .filter((p) => {
      const data: Record<string, string[]> = {
        Category: [p.category],
        Publisher: [p.publisher.type],
        License: [p.license],
        Pricing: [p.pricingModel],
        Compatibility: [p.qualified ? "Qualified" : "Unverified"],
        Target: p.targets || [],
        CPU: p.arches || [],
        Status: [p.availability],
      };
      return (
        [
          p.name,
          p.category,
          p.description,
          p.scope,
          p.publisher.name,
          ...p.tags,
          ...Object.keys(p.provides || {}).map(capabilityName),
          ...(p.needs?.map((n) => n.id) || []),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase().trim()) &&
        Object.entries(filters).every(([k, v]) => !v || data[k].includes(v))
      );
    })
    .sort((a, b) =>
      sort === "Name"
        ? a.name.localeCompare(b.name)
        : a.category.localeCompare(b.category),
    );
</script>

<label>
  Search plugins<input
    type="search"
    placeholder="Search by name, description or category…"
    bind:value={query}
  />
</label>
<details>
  <summary>Filters and sorting · {shown.length} results</summary>
  <div class="fields">
    {#each Object.entries(groups) as [k, values]}<label>
        {k}<select
          value={filters[k]}
          on:change={(e) => (filters[k] = e.currentTarget.value)}
        >
          <option value="">All</option>{#each values as v}<option>
              {v}
            </option>{/each}
        </select>
      </label>{/each}
    <label>
      Sort by<select bind:value={sort}>
        <option>Name</option><option>Category</option>
      </select>
    </label>
  </div>
</details>
{#if query || Object.values(filters).some(Boolean)}<button
    class="small"
    on:click={() => {
      filters = {};
      query = "";
    }}
  >
    Clear filters
  </button>{/if}
<div class="grid">
  {#each shown as p (p.id)}<Plugin {p} />{:else}<p role="status">
      No matching listings. Try fewer filters.
    </p>{/each}
</div>
