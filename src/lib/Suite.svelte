<script lang="ts">
  import { apps, slug } from "./site";
  import Icon from "./Icon.svelte";
  import Arrow from "@lucide/svelte/icons/arrow-up-right";
</script>

<ul class="suite" aria-label="Native applications">
  {#each apps as [name, line], i}<li>
      <a href={"/applications/" + slug(name) + "/"}>
        <Icon {i} /><strong>{name}</strong><span>{line}</span><Arrow
          size={19}
        />
      </a>
    </li>{/each}
</ul>
