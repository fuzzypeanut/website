<script lang="ts">
  export let i: number;
  const colors = [
    "#ff7444",
    "#ffca46",
    "#ad97ee",
    "#ffb843",
    "#77bbfc",
    "#75d1a1",
    "#fb8686",
  ];
</script>

<svg
  class="appIcon"
  viewBox="0 0 64 64"
  fill={colors[i]}
  stroke="#161611"
  stroke-width="2.8"
  stroke-linejoin="round"
  stroke-linecap="round"
  aria-hidden="true"
>
  {#if i === 0}
    <rect x="5" y="13" width="54" height="39" rx="5" /><path
      d="M7 49l19-18m31 18L38 31"
    /><path fill="#fff7e7" d="M6 17q0-4 5-4h42q5 0 5 4L35 36q-3 2-6 0z" />
  {:else if i === 1}
    <rect x="8" y="12" width="48" height="44" rx="5" fill="#fff7e7" /><path
      d="M8 25v-9q0-4 5-4h38q5 0 5 4v9z"
    /><path d="M19 7v10M45 7v10" /><path
      fill="none"
      stroke-width="4"
      d="M26 33h-6m6 0v14m10-14h8l-7 14"
    />
  {:else if i === 2}
    <rect x="11" y="6" width="43" height="52" rx="5" /><path
      d="M7 17h9M7 32h9M7 47h9M54 19h4v10h-4"
    /><circle cx="33" cy="24" r="7" fill="#fff7e7" /><path
      d="M21 46q1-11 12-11t12 11z"
      fill="#fff7e7"
    />
  {:else if i === 3}
    <path d="M5 49V15q0-4 4-4h15l7 7h19q4 0 4 4v27z" /><path
      fill="#fff7e7"
      d="M11 22h39v23H11z"
    /><path d="M5 51l7-23h48l-6 23z" />
  {:else if i === 4}
    <path d="M12 5h26l14 14v39H12z" /><path
      fill="#fff7e7"
      d="M38 5v15h14z"
    /><path d="M21 28h21m-21 8h21m-21 8h13" />
  {:else if i === 5}
    <rect x="7" y="9" width="50" height="46" rx="4" /><path
      fill="#fff7e7"
      d="M19 21h38v30q0 4-4 4H19z"
    /><path d="M19 10v45m19-34v34M7 21h50M7 32h50M7 43h50" />
  {:else}
    <path d="M32 44v8m-10 6 10-6 10 6" /><path d="M9 14h46v30H9z" /><rect
      x="5"
      y="7"
      width="54"
      height="8"
      rx="2"
      fill="#fff7e7"
    /><path fill="#fff7e7" d="m27 22 13 8-13 7z" />
  {/if}
</svg>
