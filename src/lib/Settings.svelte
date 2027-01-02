<script lang="ts">
  import { active, valid, modes } from "./model";
  import { draft } from "./state";
  function multi(k: string, value: string, enabled: boolean) {
    const current = $draft.settings[k].split(",").filter(Boolean);
    $draft.settings[k] = (
      enabled ? [...current, value] : current.filter((v) => v !== value)
    ).join(",");
  }
</script>

<p>
  Use labels and hostnames only. Never paste passwords, tokens or keys. Empty
  optional values defer decisions to your local administrator.
</p>
{#each ["General", "Network", "Persistence", "Advanced"] as group}
  {@const visible = active($draft).filter(
    ([k, f]) =>
      f.group === group &&
      (!f.advanced || $draft.mode === modes[1] || !!$draft.settings[k]),
  )}
  {#if visible.length}<h3>{group}</h3>
    <div class="fields">
      {#each visible as [k, f]}
        {#if f.kind === "multi"}
          <fieldset>
            <legend>{f.label}</legend>{#each f.options || [] as opt}<label>
                <input
                  type="checkbox"
                  checked={$draft.settings[k].split(",").includes(opt)}
                  on:change={(e) => multi(k, opt, e.currentTarget.checked)}
                />
                {opt}
              </label>{/each}
          </fieldset>
        {:else}
          <label>
            {f.label}{f.required ? " *" : ""}
            {#if f.options}<select
                value={$draft.settings[k]}
                on:change={(e) => ($draft.settings[k] = e.currentTarget.value)}
              >
                {#each f.options as o}<option>{o}</option>{/each}
              </select>
            {:else if f.kind === "boolean"}<input
                type="checkbox"
                checked={!!$draft.settings[k]}
                on:change={(e) =>
                  ($draft.settings[k] = e.currentTarget.checked ? "yes" : "")}
              />
            {:else}<input
                autocomplete="off"
                inputmode={f.kind === "number" ? "numeric" : "text"}
                required={f.required}
                maxlength="150"
                placeholder={f.kind === "url"
                  ? "https://example.org"
                  : f.kind === "hostname"
                    ? "cloud.example.org"
                    : f.kind === "address"
                      ? "192.168.1.20"
                      : ""}
                aria-invalid={!valid(f, $draft.settings[k])}
                value={$draft.settings[k]}
                on:input={(e) => ($draft.settings[k] = e.currentTarget.value)}
              />{/if}
            <small>{f.help || ""}</small>
            {#if !valid(f, $draft.settings[k])}<strong role="alert">
                Invalid {f.kind || "label"}. {f.kind === "number"
                  ? "Use a positive whole number."
                  : f.kind === "url"
                    ? "Use HTTPS and a hostname only."
                    : f.kind === "address"
                      ? "Use a private IPv4 address, such as 192.168.1.20."
                    : "Check the format and remove sensitive values."}
              </strong>{/if}
          </label>
        {/if}
      {/each}
    </div>{/if}
{/each}
<p>
  Internal APIs, database, cache and broker stay private. Outbound traffic is
  denied by default.
</p>
