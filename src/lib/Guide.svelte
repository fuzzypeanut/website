<script lang="ts">
  import { articles, slug } from "./site";
  export let index: number;
  $: article = articles[index];
  const url = (i: number) =>
    i === 0 ? "/docs/" : "/docs/" + slug(articles[i][0]) + "/";
</script>

<div class="wrap guide">
  <aside>
    <strong class="label">Documentation</strong>{#each articles as a, i}<a
        href={url(i)}
        aria-current={index === i ? "page" : undefined}
      >
        {a[0]}
      </a>{/each}
  </aside>
  <article>
    <a href="/docs/">Documentation</a> / Guide {index + 1}
    <h1>{article[0]}</h1>
    <p class="lead">{article[1]}</p>
    {#each [2, 4] as i}<h2 id={slug(article[i])}>{article[i]}</h2>
      <p>{article[i + 1]}</p>{/each}
    {#if index === 1}<pre><code
          >Contacts → Mail
         → Calendar</code
        ></pre>{:else if index === 3}<a href="/applications/">
        Browse applications →
      </a>{:else if index === 6}<a href="/developers/">
        Explore developer resources →
      </a>{/if}
    <nav class="next">
      {#if index}<a href={url(index - 1)}>
          ← {articles[index - 1][0]}
        </a>{/if}{#if index < 6}<a href={url(index + 1)}>
          {articles[index + 1][0]} →
        </a>{/if}
    </nav>
  </article>
  <nav class="toc">
    <strong class="label">On this page</strong>{#each [2, 4] as i}<a
        href={"#" + slug(article[i])}
      >
        {article[i]}
      </a>{/each}
  </nav>
</div>
