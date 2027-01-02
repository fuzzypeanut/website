<script lang="ts">
  import Market from "$lib/Market.svelte";
  import Wizard from "$lib/Wizard.svelte";
  import Plugin from "$lib/Plugin.svelte";
  import Selection from "$lib/Selection.svelte";
  import { catalog } from "$lib/catalog";
  import { since, status as stand } from "$lib/release";
  import { notice, result, draft } from "$lib/state";
  import Related from "$lib/Related.svelte";
  import {
    apps,
    solutions,
    sections,
    articles,
    headings,
    org,
    slug,
  } from "$lib/site";
  import Suite from "$lib/Suite.svelte";
  import Icon from "$lib/Icon.svelte";
  import Guide from "$lib/Guide.svelte";
  import Arrow from "@lucide/svelte/icons/arrow-right";
  import Up from "@lucide/svelte/icons/arrow-up-right";
  import Monitor from "@lucide/svelte/icons/monitor";
  import Server from "@lucide/svelte/icons/server";
  import Cloud from "@lucide/svelte/icons/cloud";
  import Network from "@lucide/svelte/icons/network";
  import Cpu from "@lucide/svelte/icons/cpu";
  import Layers from "@lucide/svelte/icons/layers";
  export let data: { path: string };
  $: path = data.path;
  $: [key, id] = path.split("/");
  $: app = apps.findIndex((a) => slug(a[0]) === id);
  $: sol = solutions.find((s) => slug(s[0]) === id);
  $: doc = Math.max(
    0,
    articles.findIndex((a) => slug(a[0]) === id),
  );
  $: [title, desc] =
    key === "docs"
      ? articles[doc]
      : sol ||
        apps[app] ||
        headings[key] || [
          "Your cloud. Without the landlord.",
          "Mail, calendars, contacts, files, office applications and an extensible plugin ecosystem. Self-hosted. Open source. Yours.",
        ];
  $: canonical = "https://fuzzypeanut.org/" + (path ? path + "/" : "");
</script>

<svelte:head>
  <title>{title} | FuzzyPeanut</title><meta
    name="description"
    content={desc}
  /><link rel="canonical" href={canonical} /><meta
    property="og:title"
    content={title + " | FuzzyPeanut"}
  /><meta property="og:description" content={desc} /><meta
    property="og:url"
    content={canonical}
  /><meta
    property="og:image"
    content="https://fuzzypeanut.org/server-1320.webp"
  />
</svelte:head>
{#snippet build()}<a class="btn orange" href="/build/">
    Build Your FuzzyPeanut <Arrow size={19} />
  </a>{/snippet}
{#snippet status()}<a class="status label" href="/releases/">
    {stand}
  </a>{/snippet}
{#snippet audiences()}<div class="audiences">
    {#each solutions as [n]}<a href={"/solutions/" + slug(n) + "/"}>
        {n}<Up />
      </a>{/each}
  </div>{/snippet}
{#if !path}
  <div class="wrap">
    <section class="hero">
      <div>
        {@render status()}
        <h1>
          Your cloud.<br />Without the<br /><span>
            landlord.<svg viewBox="0 0 400 20" aria-hidden="true">
              <path d="M1 17Q106 -5 370 6L398 12Q201 5 1 20L17 16Z" />
            </svg>
          </span>
        </h1>
        <p>{desc}</p>
        <div class="buttons">
          {@render build()}<a class="btn outline" href="/applications/">
            Explore Applications
          </a>
        </div>
      </div>
      <img
        class="art"
        src="/server-1320.webp"
        srcset="/server-640.webp 640w, /server-1320.webp 1320w"
        sizes="(max-width:760px) 95vw, 48vw"
        alt="An ink illustration of self-hosted servers against clouds and an orange sun"
      />
    </section>
    <section class="block">
      <div class="line">
        <h2>Everything you need to get shit done.</h2>
        <div class="related-row">
          <a class="link" href="/applications/">
            All applications <Arrow size={18} />
          </a><Related />
        </div>
      </div>
      <nav class="app-navigation" aria-label="Explore applications">
        <Suite />
      </nav>
    </section>
    <section class="block split">
      <div>
        <h2>Your hardware.<br />Your rules.</h2>
        <p>
          You choose where your workspace lives and who runs it. {since(
            "These are design targets. Compatibility depends on the release and still needs verification.",
            "This release needs Linux on a 64-bit Intel or AMD processor and a private network.",
          )}
        </p>
        <a class="link" href="/docs/self-hosting/">Read about self-hosting →</a>
      </div>
      <div class="hosts">
        {#each ["Spare computer", "Home server", "Virtual machines", "Dedicated servers", "Cloud infrastructure", "Kubernetes"] as h, i}<div>
            <svelte:component
              this={[Monitor, Server, Layers, Cpu, Cloud, Network][i]}
            />{h}
          </div>{/each}
      </div>
    </section>
    <section class="block split">
      <div>
        <h2>Better together.</h2>
        <p>
          Applications are designed to discover shared capabilities. Contacts
          can supply addresses for messages and invitations. Files gives the
          three office editors a shared place to store work.
        </p>
      </div>
      <div class="diagram">
        {#each [[2, 0, 1], [3, 4, 5, 6]] as group}<div>
            {#each group as i, j}{#if j === 1}<Arrow />{/if}<a
                href={"/applications/" + slug(apps[i][0]) + "/"}
              >
                <Icon {i} />{apps[i][0]}
              </a>{/each}
          </div>{/each}
      </div>
    </section>
    <section class="block split">
      <div>
        <h2>An ecosystem, not a walled garden.</h2>
        <p>
          Independent developers can build, distribute and sell plugins,
          including proprietary apps. The suite stays free and open source under
          Apache-2.0. Start with a Rust, Python or TypeScript plugin template.
        </p>
        <a class="link" href="/developers/">Develop for FuzzyPeanut →</a>
      </div>
      <div class="ecosystem">
        <span>Native apps</span><span>Community plugins</span><b>
          FuzzyPeanut core
        </b><span>Providers</span><span>Commercial apps</span>
      </div>
    </section>
    <section class="block split">
      <h2>Bring your own AI.<br />Or don't.</h2>
      <p>
        Everyday work should never require AI. Choose no AI, or explore local
        inference and external providers as support becomes available.
      </p>
    </section>
    <section class="block">
      <h2>Built for humans. Ready to grow.</h2>
      {@render audiences()}
    </section>
  </div>
{:else if key === "build"}
  <div class="wrap planner work">
    <a class="mobileSummary" href="#installation-summary">
      {$result.items.length} apps · {$draft.profile}<span>
        View installation ↓
      </span>
    </a><Wizard stage={Number(id) || 0} />
  </div>
{:else if key === "docs"}{#key doc}<Guide index={doc} />{/key}
{:else}
  <div class="wrap inner" class:marketplace={key === "marketplace"}>
    <section class="intro">
      {#if app >= 0}<a href="/applications/" class="label">
          ← Applications
        </a><Icon i={app} />{:else if sol}<a href="/solutions/" class="label">
          ← Solutions
        </a>{:else}{@render status()}{/if}
      <h1>{title}</h1>
      <p class="lead">{desc}</p>
      {#if app >= 0 || sol}{@render status()}{/if}
    </section>
    {#if app >= 0}
      <div class="planner appDetail">
        <Plugin p={catalog.find((p) => p.id === id)!} detail />
      </div>
      <section class="block split">
        <h2>Inside {title}</h2>
        <div>
          <p>{apps[app][2]}</p>
          <h3>Designed to work together</h3>
          <p>{apps[app][3]}</p>
          <a class="link" href="/docs/applications/">
            Application documentation →
          </a>
        </div>
      </section>
      <Suite />
    {:else if key === "marketplace"}
      <div class="planner">
        <a class="mobileSummary" href="/build/">
          {$result.items.length} apps · {$draft.profile}<span>Build →</span>
        </a>
        <div class="planLayout">
          <div><Market /></div>
          <aside>
            <Selection market />{#if $notice}<small>{$notice}</small>{/if}
          </aside>
        </div>
      </div>
    {:else if key === "applications"}<Suite />
    {:else if key === "solutions"}
      {#if sol}<section class="block split">
          <h2>Where to start</h2>
          <div>
            <p>
              Review the native applications, then decide who will maintain your
              workspace. Test your requirements before relying on it.
            </p>
            <a href="/applications/" class="link">Explore applications →</a>
          </div>
        </section>{/if}
      {@render audiences()}
    {/if}
    {#each sections[key] || [] as [h, p], i}
      <section class="entry">
        <span class="label">0{i + 1}</span>
        <h2>{h}</h2>
        <p>{p}</p>
      </section>
    {/each}
    {#if key === "developers"}<h2 id="templates">Plugin templates</h2>
      <div class="audiences">
        {#each ["Rust", "Python", "TypeScript"] as lang}<a
            href={org + "/plugin-template-" + slug(lang)}
          >
            {lang}<Up />
          </a>{/each}
      </div>{/if}
    {#if ["community", "contact", "security", "releases"].includes(key)}<a
        class="btn"
        href={org + (key === "releases" ? "/fuzzypeanut/releases" : "")}
      >
        Visit {key === "releases" ? "release notes" : "the project"} on GitHub <Up
          size={18}
        />
      </a>{:else if key === "build"}<a class="btn" href="/docs/self-hosting/">
        Explore self-hosting <Arrow size={18} />
      </a>{/if}
  </div>
{/if}
{#if key !== "build"}<div class="closing">
    <div class="wrap line">
      <h2>Your office. Your hardware. Your rules.</h2>
      {@render build()}
    </div>
  </div>{/if}
