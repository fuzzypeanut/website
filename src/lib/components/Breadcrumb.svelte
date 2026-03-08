<script lang="ts">
  interface Crumb { label: string; href?: string; }
  let { crumbs }: { crumbs: Crumb[] } = $props();
</script>

<nav class="breadcrumb" aria-label="Breadcrumb">
  <div class="container">
    <ol>
      {#each crumbs as crumb, i}
        {#if i > 0}
          <li class="sep" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </li>
        {/if}
        <li>
          {#if crumb.href}
            <a href={crumb.href}>{crumb.label}</a>
          {:else}
            <span aria-current="page">{crumb.label}</span>
          {/if}
        </li>
      {/each}
    </ol>
  </div>
</nav>

<style>
  .breadcrumb {
    position: sticky;
    top: var(--nav-h);
    z-index: 90;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    padding: 10px 0;
    backdrop-filter: blur(8px);
  }
  ol {
    display: flex;
    align-items: center;
    list-style: none;
    gap: 4px;
    flex-wrap: wrap;
  }
  li { display: flex; align-items: center; }
  .sep { color: var(--text-faint); }
  a {
    font-size: 0.8rem;
    color: var(--text-muted);
    padding: 2px 4px;
    border-radius: 3px;
    transition: color 0.15s;
  }
  a:hover { color: var(--primary); }
  span {
    font-size: 0.8rem;
    color: var(--text);
    font-weight: 500;
    padding: 2px 4px;
  }
</style>
