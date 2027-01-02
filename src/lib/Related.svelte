<script lang="ts">
  import Ellipsis from "@lucide/svelte/icons/ellipsis";
  let disclosure: HTMLDetailsElement;
  let trigger: HTMLElement;
  function dismiss(event: Event) {
    if (!disclosure.contains(event.target as Node)) disclosure.open = false;
  }
</script>

<svelte:window
  on:pointerdown={dismiss}
  on:focusin={dismiss}
  on:keydown={(event) => {
    if (event.key === "Escape" && disclosure.open) {
      disclosure.open = false;
      trigger.focus();
    }
  }}
/>
<details bind:this={disclosure}>
  <summary aria-label="More" bind:this={trigger}><Ellipsis /></summary>
  <div>
    <a href="/docs/applications/">Application guide</a>
    <a href="/marketplace/">Plugin marketplace</a>
    <a href="/developers/#templates">Developer templates</a>
  </div>
</details>

<style>
  details {
    display: none;
    position: relative;
  }
  summary {
    list-style: none;
    cursor: pointer;
    padding: 8px;
    border-radius: 5px;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  details[open] summary {
    background: var(--wash);
  }
  div {
    position: absolute;
    right: 0;
    top: 100%;
    width: 160px;
    max-width: calc(100vw - 32px);
    background: var(--paper);
    border: 1px solid var(--rule);
    border-top: 3px solid var(--fire);
    border-radius: 5px;
    box-shadow: 0 10px 28px #17171318;
    padding: 5px 4px;
    z-index: 1;
  }
  a {
    display: block;
    padding: 9px 4px;
    font-size: 14px;
    line-height: 20px;
    font-weight: 500;
  }
  a:hover,
  a:focus-visible {
    background: var(--wash);
  }
  @media (max-width: 760px) {
    details {
      display: block;
    }
  }
</style>
