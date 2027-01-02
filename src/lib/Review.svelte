<script lang="ts">
  import { draft, result } from "./state";
  import {
    active,
    secrets,
    visibleServices,
    providers,
    hosting,
  } from "./model";
  import { nameOf } from "./catalog";
  export let go: (i: number) => void;
</script>

<div role="group" class="architecture" aria-label="Deployment architecture">
  <strong>Users</strong><span>↓</span>
  <div>HTTPS · {$draft.settings.ingress} · {$draft.settings.exposure}</div>
  <span>↓</span>
  <div class="foundation">FuzzyPeanut · {$draft.host} · {$draft.target}</div>
  <span>↓</span>
  <div class="nodes">
    {#each $result.items as p}<b>
        {nameOf(p.id)}{#each p.needs?.filter((n) => !n.optional) || [] as n}
          → {nameOf(n.id)}{/each}
      </b>{/each}
  </div>
  <span>↓</span>
  <div class="nodes">
    {#each visibleServices($draft) as [k, v]}{#if v !== "No AI"}
        {@const local =
          providers.find((p) => p.category === k && p.name === v)?.bundled ||
          v === "Local inference"}
        <b class:external={!local}>
          {v}<small>{local ? "Local / bundled" : "External"} · {k}</small>
        </b>{/if}{/each}
  </div>
</div>
{#each [["Profile", $draft.profile + " · " + $draft.mode], ["Selected", $draft.ids
      .map(nameOf)
      .join(", ")], ["Dependencies", $result.items
      .filter((i) => !$draft.ids.includes(i.id))
      .map((i) => nameOf(i.id))
      .join(", ") || "None"], ["Hosting", hosting.find( (h) => h.options.includes($draft.host) )?.name + " · " + $draft.host + " · " + $draft.target], ["Foundation and providers", Object.entries($draft.services)
      .filter(([k]) => k !== "Mail transport" || $draft.ids.includes("mail"))
      .map(([k, v]) => k + " — " + v)
      .join(" · ")], ["Configuration", ""]] as [title, body], i}
  <h3>
    {title} <button class="small" on:click={() => go(i + 1)}>Edit</button>
  </h3>
  {#if i === 5}<dl class="reviewFields">
      {#each active($draft) as [k, f]}<div>
          <dt>{f.label}</dt>
          <dd>
            {$draft.settings[k] ||
              (f.kind === "boolean" ? "No" : "Decide locally")}
          </dd>
        </div>{/each}
    </dl>{:else}<p>{body}</p>{/if}
{/each}
<h3>Compatibility review</h3>
<p>
  {#if $result.errors.length}Incompatible · {$result.errors.join(" ")}{:else}No
    conflicts in the planning catalog. {$result
      .unqualified.length
      ? "Unqualified components · " +
        $result.unqualified.map(nameOf).join(", ") +
        "."
      : ""}{/if}
</p>
<p>
  Optional integrations · {$result.optional.map(nameOf).join(", ") ||
    "None outstanding"}
</p>
<p>
  Keep internal APIs, database, cache and broker private. Deny unapproved
  outbound traffic. Confirm provider connectivity locally.
</p>
<h3>Requires local configuration</h3>
<p>
  Supply local references for {secrets($draft)
    .map((s) => s.type)
    .join(", ")}. Confirm DNS, HTTPS, private service access, volume
  persistence, allowed egress and a tested restore procedure.
</p>
<h3>Manual action</h3>
<p>
  The blueprint is a planning document. Provision infrastructure yourself and
  check each release, source and architecture before installation. No measured
  cost or sizing estimate is available.
</p>
