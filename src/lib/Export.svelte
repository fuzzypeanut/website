<script lang="ts">
  import { draft } from "./state";
  import { validatedBlueprint, share } from "./blueprint";
  import { installationCommand } from "./command";
  import { source } from "./catalog";
  let sharing = false,
    feedback = "";
  $: plan = validatedBlueprint($draft);
  $: install = installationCommand(plan);
  $: raw = JSON.stringify(plan, null, 2);
  $: link = sharing ? "/build/#share=" + share($draft) : "";
  $: fullLink = link ? location.origin + link : "";
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      feedback = "Copied";
    } catch {
      feedback = "Select the text below and copy manually.";
    }
  }
</script>

<h3>Installation command</h3>
{#if install.command}
  <p>
    Run this on the server, a Linux amd64 computer that runs Docker Engine with
    the containerd image store. The installer checks its own signature before it
    changes anything.
  </p>
  {#if plan.desired.settings.channel === "Development preview"}<p class="warn">
      This installs a development release. Use it for testing only, without data
      that you cannot lose. It gets no security fixes.
    </p>{/if}
  <pre class="command" aria-label="Installation command">{install.command}</pre>
  <div class="row">
    <button class="primary" on:click={() => copy(install.command!)}>
      Copy command
    </button>
  </div>
{:else}
  <p>This plan cannot be installed yet. Change these choices:</p>
  <ul class="warn">
    {#each install.problems as problem}<li>{problem}</li>{/each}
  </ul>
{/if}
<h3>Before you install</h3>
<ul>
  {#each install.notes as note}<li>{note}</li>{/each}
</ul>
<a href={source + "INSTALL.md"}>Inspect before installing ↗</a> ·
<a href={source + "contracts/installation/v1.md"}>Platform contract ↗</a>
<h3>Blueprint ready</h3>
<p>
  A record of your choices, to import here again later. The installer does not
  read it.
</p>
<p class="warn">
  The file and clipboard can reveal private infrastructure. Keep them private.
  Share links contain only the profile and explicit component IDs.
</p>
<div class="row">
  <a
    class="btn primary"
    href={"data:application/json;charset=utf-8," + encodeURIComponent(raw)}
    download="fuzzypeanut-plan.json"
  >
    Download blueprint
  </a>
  <button on:click={() => copy(raw)}>Copy blueprint</button><button
    on:click={() => {
      sharing = true;
      copy(location.origin + "/build/#share=" + share($draft));
    }}
  >
    Share configuration
  </button>
</div>
{#if link}<label>Share link<input readonly value={fullLink} /></label>{/if}
<p role="status">{feedback}</p>
<details>
  <summary>View blueprint</summary>
  <pre>{raw}</pre>
</details>
