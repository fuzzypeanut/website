import { writable, derived } from "svelte/store";
import { browser } from "$app/environment";
import { initial, selection } from "./model";
import { checked, savable, upgraded } from "./blueprint";
import { nameOf } from "./catalog";
export const draft = writable(initial()),
  result = derived(draft, selection),
  notice = writable("");
export function resume() {
  if (!browser) return;
  try {
    if (localStorage.plan)
      draft.set(checked(upgraded(JSON.parse(localStorage.plan))));
  } catch {
    notice.set("Stored plan could not be loaded.");
  }
  return draft.subscribe((d) => {
    try {
      localStorage.plan = JSON.stringify(savable(d));
      notice.update((text) => (text.startsWith("Draft not saved") ? "" : text));
    } catch {
      notice.set("Draft not saved. Check the settings or browser storage.");
    }
  });
}
export function toggle(id: string) {
  draft.update((d) => {
    if (!d.ids.includes(id)) return { ...d, ids: [...d.ids, id] };
    return { ...d, ids: d.ids.filter((i) => i !== id) };
  });
}
export function removeWithDependents(id: string) {
  draft.update((d) => {
    const affected = d.ids.filter((i) =>
      selection({ ...d, ids: [i] }).items.some((p) => p.id === id),
    );
    return confirm(
      "Remove " +
        affected.map(nameOf).join(", ") +
        " to remove " +
        nameOf(id) +
        "?",
    )
      ? { ...d, ids: d.ids.filter((i) => !affected.includes(i)) }
      : d;
  });
}
