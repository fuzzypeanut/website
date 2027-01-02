<script lang="ts">
  import { since, status } from "./release";
  import { draft, result, toggle } from "./state";
  import { nameOf } from "./catalog";
  import { issues } from "./model";
  import X from "@lucide/svelte/icons/x";
  export let market = false;
</script>

<div aria-live="polite">
  <h3>Your installation</h3>
  {#each $draft.ids as id}<div class="pick">
      <strong>{nameOf(id)}</strong><small>Selected</small><button
        aria-label={"Unselect " + nameOf(id)}
        on:click={() => toggle(id)}
      >
        <X size={16} />
      </button>
    </div>{:else}<p>Choose applications to get started.</p>{/each}
  {#each $result.items.filter((p) => !$draft.ids.includes(p.id)) as p}<div
      class="pick"
    >
      <strong>{nameOf(p.id)}</strong><small>Required</small>
    </div>
    <small>
      Added for {$result.reasons[p.id].map(nameOf).join(", ")}.
    </small>{/each}
  {#if $result.optional.length}<p>
      Optional · {$result.optional.map(nameOf).join(", ")}
    </p>{/if}
  <hr />
  <p>
    {$draft.profile} · {$draft.host}<br />{$draft.target} · {$draft.settings
      .arch}<br />{$draft.services.PostgreSQL}<br />{$draft.services
      .Authentication}<br />{$draft.services.Storage}<br />{$draft.services.AI}
  </p>
  <small>{status} · {since("Unverified deployment", "Private networks only")}</small>
  {#if $draft.ids.length && issues($draft).length}<div class="warn">
      {issues($draft).join(". ")}
      <a class="link" href="/build/6/">Review settings</a>
    </div>{/if}
</div>
{#if market}<a class="btn orange" href="/build/">
    Build Your FuzzyPeanut →
  </a>{/if}
