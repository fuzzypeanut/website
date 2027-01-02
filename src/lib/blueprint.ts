import {
  initial,
  valid,
  fields,
  hosts,
  targets,
  services,
  profiles,
  modes,
  selection,
  secrets,
  active,
  visibleServices,
  issues,
  hosting,
  type Draft,
} from "./model";
import { plugins } from "./catalog";
import { released } from "./release";
function assert(v: unknown): asserts v {
  if (!v) throw Error("Invalid or unsupported planning file");
}
function exact(a: any, b: any) {
  assert(
    a &&
      typeof a === "object" &&
      !Array.isArray(a) &&
      JSON.stringify(Object.keys(a).sort()) ===
        JSON.stringify(Object.keys(b).sort()),
  );
}
// Plans saved before a setting existed get it empty, and the planned stable channel is the real one after a release.
export function upgraded(d: any) {
  if (released && d?.settings?.channel === "Stable (planned)")
    d = { ...d, settings: { ...d.settings, channel: "Stable" } };
  if (
    d?.settings &&
    typeof d.settings === "object" &&
    !Array.isArray(d.settings) &&
    !("address" in d.settings)
  )
    return { ...d, settings: { ...d.settings, address: "" } };
  return d;
}
export function checked(d: Draft) {
  const sample = initial();
  exact(d, sample);
  exact(d.settings, sample.settings);
  exact(d.services, services);
  assert(
    d.version === 1 &&
      Number.isInteger(d.step) &&
      d.step >= 1 &&
      d.step <= 8 &&
      modes.includes(d.mode) &&
      Object.keys(profiles).includes(d.profile),
  );
  assert(
    Object.values(hosts).flat().includes(d.host) &&
      targets(d.host).includes(d.target),
  );
  assert(
    Array.isArray(d.ids) &&
      new Set(d.ids).size === d.ids.length &&
      d.ids.every((id) => plugins.some((p) => p.id === id)),
  );
  for (const [k, options] of Object.entries(services))
    assert(options.includes(d.services[k]));
  for (const [k, f] of Object.entries(fields)) assert(valid(f, d.settings[k]));
  return d;
}
export function blueprint(d: Draft) {
  const settings = {
    ...initial().settings,
    ...Object.fromEntries(active(d).map(([k]) => [k, d.settings[k]])),
  };
  const desired = {
    ...d,
    settings,
    services: {
      ...initial().services,
      ...Object.fromEntries(visibleServices(d)),
    },
  };
  checked(desired);
  const resolved = selection(desired);
  const deployment = {
    provider: hosting.find((h) => h.options.includes(d.host))!.name,
    environment: d.host,
    target: d.target,
    architecture: settings.arch,
  };
  const components = resolved.items.map((p) => ({
    id: p.id,
    constraint: p.version || "*",
    explicit: d.ids.includes(p.id),
    requiredBy: resolved.reasons[p.id].filter((x) => x !== "selected"),
    provides: Object.keys(p.provides || {}),
    requires: (p.needs || []).filter((n) => !n.optional),
    optional: (p.needs || []).filter((n) => n.optional),
  }));
  return {
    schema: "fuzzypeanut-blueprint/1",
    deployment,
    components,
    providers: Object.fromEntries(visibleServices(d)),
    desired,
    requests: d.ids.map((id) => ({ id, constraint: "*" })),
    capabilities: components.map((p) => ({
      plugin: p.id,
      provided: p.provides,
      consumed: [...p.requires, ...p.optional].map((n) => n.id),
    })),
    secretReferences: secrets(d),
    repositoryReferences: settings.source
      ? [{ alias: settings.source, trust: "verify-locally" }]
      : [],
    approvedSources: [],
    internalServices: "private",
    egressDefault: "deny",
  };
}
export function validatedBlueprint(d: Draft) {
  if (issues(d).length) throw Error("Resolve configuration conflicts first");
  return blueprint(d);
}
export function exportDraft(d: Draft) {
  return JSON.stringify(
    { schema: "fuzzypeanut-draft/1", draft: savable(d) },
    null,
    2,
  );
}
function canonical(value: unknown): string {
  return JSON.stringify(value, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.entries(v).sort(([a], [b]) => a.localeCompare(b)),
        )
      : v,
  );
}
export function parse(raw: string): Draft {
  assert(raw.length < 50000);
  const obj = JSON.parse(raw);
  if (obj?.schema === "fuzzypeanut-draft/1") {
    exact(obj, { schema: null, draft: null });
    return checked(upgraded(obj.draft));
  }
  const desired = upgraded(obj?.desired);
  const d = checked(desired);
  assert(canonical(validatedBlueprint(d)) === canonical({ ...obj, desired }));
  return d;
}
// Keep valid dormant choices, but never persist invalid hidden inputs.
export function savable(d: Draft) {
  const settings = { ...d.settings };
  for (const [k, f] of Object.entries(fields)) {
    if (f.when && !f.when(d) && !valid(f, settings[k]))
      settings[k] = initial().settings[k];
  }
  return checked({ ...d, settings });
}
export function share(d: Draft) {
  checked({ ...initial(), profile: d.profile, ids: d.ids });
  return encodeURIComponent(JSON.stringify([d.profile, d.ids]));
}
export function shared(raw: string) {
  assert(raw.length <= 4096);
  const values = JSON.parse(decodeURIComponent(raw));
  assert(Array.isArray(values) && values.length === 2);
  const [profile, ids] = values;
  return checked({ ...initial(), profile, ids, step: 2 });
}
