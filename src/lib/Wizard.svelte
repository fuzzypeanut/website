<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import { draft, result, notice, toggle, removeWithDependents } from "./state";
  import {
    stages,
    profiles,
    modes,
    hosts,
    targets,
    services,
    initial,
    issues,
    applyPreset,
    active,
    valid,
  } from "./model";
  import { parse, shared, exportDraft } from "./blueprint";
  import { presets, nameOf, source } from "./catalog";
  import { since, status } from "./release";
  import Selection from "./Selection.svelte";
  import Cloud from "@lucide/svelte/icons/cloud";
  import Server from "@lucide/svelte/icons/server";
  import Network from "@lucide/svelte/icons/network";
  import Check from "@lucide/svelte/icons/check";
  import { hosting, visibleServices, providers } from "./model";
  import Market from "./Market.svelte";
  import Settings from "./Settings.svelte";
  import Review from "./Review.svelte";
  import Export from "./Export.svelte";
  export let stage: number;
  let error = "",
    pending: ReturnType<typeof initial> | undefined;
  $: step = stage || $draft.step;
  $: errors = issues($draft);
  $: group = Object.keys(hosts).find((g) => hosts[g].includes($draft.host))!;
  $: if (stage && stage !== $draft.step && typeof window !== "undefined")
    $draft.step = stage;
  function downloadDraft() {
    try {
      const file = exportDraft($draft);
      if (
        !confirm(
          "This file can reveal private infrastructure. Download it to a trusted device?",
        )
      )
        return;
      const a = document.createElement("a");
      a.download = "fuzzypeanut-draft.json";
      a.href =
        "data:application/json;charset=utf-8," + encodeURIComponent(file);
      a.click();
      error = "";
    } catch {
      error = "Correct invalid settings before saving a draft.";
    }
  }
  function go(n: number) {
    error = "";
    goto("/build/" + n + "/");
  }
  function host(v: string) {
    $notice = "";
    $draft.host = v;
    if (!targets(v).includes($draft.target)) {
      $draft.target = targets(v)[0];
      $notice = v + " requires " + $draft.target + ".";
    }
  }
  function profile(key: string) {
    const old = profiles[$draft.profile];
    if ($draft.host === old[2] && !$draft.ids.length) host(profiles[key][2]);
    $draft.profile = key;
  }
  function start() {
    if (confirm("Clear this plan and start again?")) {
      $draft = initial();
      $notice = "";
      go(1);
    }
  }
  function accept() {
    if (pending) {
      const destination = pending.step;
      $draft = pending;
      pending = undefined;
      $notice = "";
      go(destination);
    }
  }
  async function load(file?: File) {
    if (!file) return;
    pending = undefined;
    try {
      if (file.size > 50000) throw Error();
      pending = parse(await file.text());
      window.scrollTo(0, 0);
      error = "";
    } catch {
      error = "Invalid planning file. Your current draft is unchanged.";
    }
  }
  onMount(() => {
    if (location.hash.startsWith("#share=")) {
      try {
        pending = shared(location.hash.slice(7));
      } catch {
        error = "Invalid share link.";
      }
    }
  });
</script>

<div class="label">Step {step} of 8 · {status}</div>
<h1>Build Your FuzzyPeanut</h1>
<nav class="steps" aria-label="Build steps">
  {#each stages as s, i}<button
      aria-current={step === i + 1 ? "step" : undefined}
      on:click={() => go(i + 1)}
    >
      <span>{i + 1}</span>{s}
    </button>{/each}
</nav>
{#if $notice}<p role="status" class="warn">{$notice}</p>{/if}
{#if pending}<div class="warn">
    Replace your draft with this {pending.profile} plan ({pending.ids
      .map(nameOf)
      .join(", ")})? <button on:click={accept}>Load plan</button><button
      on:click={() => (pending = undefined)}
    >
      Cancel
    </button>
  </div>{/if}
<div class="planLayout">
  <div>
    <h2>
      {[
        "How will you use FuzzyPeanut?",
        "Pick your tools.",
        "Resolve dependencies",
        "Where will you run it?",
        "Infrastructure services",
        "Configure your installation",
        "Review your FuzzyPeanut",
        "Your installation",
      ][step - 1]}
    </h2>
    {#if step === 1}
      <p>
        Choose a starting point. Change any default later. Your app selections
        are preserved. An empty plan starts with the recommended preset on Next.
      </p>
      <div class="grid">
        {#each Object.entries(profiles) as [key, [desc]]}<button
            class="choice"
            aria-pressed={$draft.profile === key}
            on:click={() => profile(key)}
          >
            <b>{key}</b><small>{desc}</small>{#if $draft.profile === key}<Check
                size={18}
              />{/if}
          </button>{/each}
      </div>
      <p>Suggested preset · {profiles[$draft.profile][1]}</p>
      <h3>How much control?</h3>
      <div class="row">
        {#each modes as m}<button
            aria-pressed={m === $draft.mode}
            on:click={() => {
              $draft.mode = m;
            }}
          >
            {m}
          </button>{/each}
      </div>
      <p>
        Quick mode starts with bundled services. Switching modes keeps your
        previous choices.
      </p>
    {:else if step === 2}
      <p>
        Choose what you plan to use. This release always installs all seven
        applications, and an administrator can disable any of them afterwards.
        Presets replace application choices.
      </p>
      <div class="row">
        {#each presets as p}<button
            class="small"
            on:click={() => {
              if (p === "Custom selection") {
                if (
                  !$draft.ids.length ||
                  confirm("Clear your selection to start picking individually?")
                )
                  $draft.ids = [];
              } else $draft.ids = applyPreset(p);
            }}
          >
            {p}
          </button>{/each}
      </div>
      <Market />
    {:else if step === 3}
      {#each $result.items as p}
        {@const explicit = $draft.ids.includes(p.id)}
        {@const parents = $result.reasons[p.id].filter(
          (id) => id !== "selected",
        )}
        <div class="dependency">
          <b>{nameOf(p.id)} · {explicit ? "Selected" : "Required"}</b>
          {#each parents as parent}<p>
              {explicit
                ? nameOf(parent) + " also requires " + nameOf(p.id) + "."
                : nameOf(p.id) +
                  " was added because " +
                  nameOf(parent) +
                  " requires it."}
            </p>{/each}
          <div class="row">
            <button class="small" on:click={() => toggle(p.id)}>
              {explicit ? "Remove selection" : "Keep explicitly"}
            </button>
            {#if !explicit}<button
                class="small"
                on:click={() => removeWithDependents(p.id)}
              >
                Remove with dependents
              </button>{/if}
          </div>
        </div>{/each}
      <h3>Optional integrations</h3>
      {#each $result.optional as id}<button on:click={() => toggle(id)}>
          Add {nameOf(id)}
        </button>{:else}<p>No additional suggestions.</p>{/each}
      <p>
        Planning relationships only. Versions, provider compatibility, publisher
        trust and CPU support require local verification.
      </p>
    {:else if step === 4}
      <p>
        Use existing resources or provision them yourself. {since(
          "Every target here is unqualified.",
          "Your own hardware and existing servers are supported. Cloud services were not tested.",
        )} No cloud accounts or credentials needed.
      </p>
      <div class="grid hostsGrid">
        {#each hosting as h, i}
          <button
            class="choice"
            aria-pressed={group === h.name}
            on:click={() => {
              if (group !== h.name) host(h.options[0]);
            }}
          >
            {#if i === 0}<Server
              />{:else if h.name === "Existing infrastructure"}<Network
              />{:else}<Cloud />{/if}<b>{h.name}</b><small>{h.status}</small>
          </button>
        {/each}
      </div>
      <div class="fields">
        <label>
          Infrastructure<select
            value={$draft.host}
            on:change={(e) => host(e.currentTarget.value)}
          >
            {#each hosts[group] as h}<option>{h}</option>{/each}
          </select>
        </label>
        <label>
          Orchestration<select bind:value={$draft.target}>
            {#each targets($draft.host) as t}<option>{t}</option>{/each}
          </select>
        </label>
      </div>{:else if step === 5}
      <p>
        Proposed providers only. Check <a
          href={source + "docs/infrastructure-providers.md"}
        >
          provider boundaries
        </a> before relying on a combination. Hosting and database choices are independent.
      </p>
      {#if $draft.mode === modes[0]}<button
          on:click={() => ($draft.mode = modes[1])}
        >
          Customize services
        </button>{/if}
      <div class="fields">
        {#each visibleServices($draft) as [k, value]}
          <div class="service">
            {#if $draft.mode === modes[1] || k === "AI"}
              <label>
                {k}<select
                  {value}
                  on:change={(e) =>
                    ($draft.services[k] = e.currentTarget.value)}
                >
                  {#each services[k] as option}<option>{option}</option>{/each}
                </select>
              </label>
            {:else}<strong>{k}</strong>
              <p>{value}</p>{/if}
            <small>
              {k === "AI" && value === "No AI"
                ? "Optional · disabled"
                : providers.find((p) => p.category === k && p.name === value)
                    ?.status}
            </small>
          </div>{/each}
      </div>
      <p>
        Choose backup destinations in the next step. Credentials stay on your
        machine.
      </p>
    {:else if step === 6}{#if $draft.mode === modes[0]}<button
          class="small"
          on:click={() => ($draft.mode = modes[1])}
        >
          Show advanced settings
        </button>{/if}<Settings />
    {:else if step === 7}<Review {go} />
    {:else if !errors.length}<Export />{:else}<p>
        Resolve the problems below to export.
      </p>{/if}
    {#if errors.length && step !== 1}<div class="warn" role="alert">
        {#each errors as message}<div>{message}</div>{/each}
      </div>{/if}
    <div class="row pager">
      {#if step === 8}<button on:click={() => go(6)}>
          Return to configuration
        </button><button on:click={start}>
          Start another installation
        </button>{/if}
      {#if step > 1}<button on:click={() => go(step - 1)}>Back</button>{/if}
      {#if step < 8}<button
          class="primary"
          disabled={(step === 2 && !$draft.ids.length) ||
            (step === 6 &&
              active($draft).some(([k, f]) => !valid(f, $draft.settings[k]))) ||
            (step === 7 && !!errors.length)}
          on:click={() => {
            if (step === 1 && !$draft.ids.length)
              $draft.ids = applyPreset(profiles[$draft.profile][1]);
            go(step + 1);
          }}
        >
          Next · {stages[step]} →
        </button>{/if}
    </div>
  </div>
  <aside id="installation-summary">
    <Selection />
    <small>Saved in this browser when valid.</small>
    <label>
      Import blueprint or draft<input
        type="file"
        accept=".json"
        on:change={(e) => load(e.currentTarget.files?.[0])}
      />
    </label>
    {#if error}<p role="alert">{error}</p>{/if}
    <button class="small" on:click={downloadDraft}>Export draft</button>
    <button class="small" on:click={start}>Start over</button>
  </aside>
</div>
