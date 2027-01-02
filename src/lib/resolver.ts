import { rcompare, valid } from "semver";
import { matches, incompatibility } from "./compatibility";
export type Need = {
  id: string;
  range?: string;
  cap?: boolean;
  optional?: boolean;
};
export type Release = {
  id: string;
  version?: string;
  availability?: string;
  needs?: Need[];
  provides?: Record<string, string>;
  conflicts?: string[];
  platform?: string;
  targets?: string[];
  arches?: string[];
  channel?: string;
  qualified?: boolean;
};
export type Context = {
  arch?: string;
  target?: string;
  platform?: string;
  channel?: string;
};
export function resolve(ids: string[], catalog: Release[], ctx: Context = {}) {
  const sorted = [...catalog].sort(
    (a, b) =>
      a.id.localeCompare(b.id) ||
      rcompare(valid(a.version) || "0.0.0", valid(b.version) || "0.0.0"),
  );
  type Task = { need: Need; path: string[] };
  type Result = {
    items: Release[];
    reasons: Record<string, string[]>;
    errors: string[];
    optional: string[];
    unqualified: string[];
  };
  function walk(
    queue: Task[],
    items: Release[],
    reasons: Result["reasons"],
  ): Result {
    const report = (...errors: string[]): Result => ({
      items,
      reasons,
      errors,
      optional: [
        ...new Set(
          items.flatMap(
            (p) =>
              p.needs
                ?.filter(
                  (n) =>
                    n.optional &&
                    !items.some(
                      (i) =>
                        matches(
                          n.cap ? i.provides?.[n.id] : i.version,
                          n.range,
                        ) && (n.cap ? !!i.provides?.[n.id] : i.id === n.id),
                    ),
                )
                .flatMap((n) =>
                  n.cap
                    ? sorted
                        .filter(
                          (candidate) =>
                            candidate.provides?.[n.id] &&
                            matches(candidate.provides[n.id], n.range) &&
                            !incompatibility(candidate, ctx),
                        )
                        .map((c) => c.id)
                    : [n.id],
                ) || [],
          ),
        ),
      ],
      unqualified: items.filter((i) => !i.qualified).map((i) => i.id),
    });
    if (!queue.length) return report();
    const [{ need: n, path }, ...rest] = queue;
    const all = sorted.filter((p) =>
      n.cap ? !!p.provides?.[n.id] : p.id === n.id,
    );
    const label = [...path, n.id].join(" → ");
    if (!all.length) return report("Missing dependency · " + label);
    const candidates = all.filter((p) =>
      matches(n.cap ? p.provides?.[n.id] : p.version, n.range),
    );
    if (!candidates.length)
      return report("Version conflict · " + label + " " + n.range);
    const possible = candidates.filter((p) => !incompatibility(p, ctx));
    if (!possible.length)
      return report(
        "Incompatible " + incompatibility(candidates[0], ctx) + " · " + label,
      );
    if (
      n.cap &&
      all.some((p) => ids.includes(p.id)) &&
      !possible.some((p) => ids.includes(p.id))
    )
      return report("Incompatible selected provider · " + label);
    const chosen = possible.filter(
      (p) => ids.includes(p.id) || items.includes(p),
    );
    const options = n.cap && chosen.length ? chosen : possible;
    if (n.cap && new Set(options.map((p) => p.id)).size > 1)
      return report(
        "Ambiguous provider · " +
          label +
          " — " +
          [...new Set(options.map((p) => p.id))].join(", "),
      );
    let failure: Result | undefined;
    for (const p of options) {
      if (path.includes(p.id))
        return report("Cycle · " + [...path, p.id].join(" → "));
      const old = items.find((i) => i.id === p.id);
      if (old && old !== p) {
        failure ??= report("Version conflict · " + label);
        continue;
      }
      const conflict = items.find(
        (i) => i.conflicts?.includes(p.id) || p.conflicts?.includes(i.id),
      );
      if (conflict) {
        failure ??= report(p.id + " conflicts with " + conflict.id);
        continue;
      }
      const why = path.at(-1) || "selected";
      const next = {
        ...reasons,
        [p.id]: [...new Set([...(reasons[p.id] || []), why])],
      };
      const deps = old
        ? []
        : (p.needs || [])
            .filter((n) => !n.optional)
            .map((need) => ({ need, path: [...path, p.id] }));
      const result = walk(
        [...deps, ...rest],
        old ? items : [...items, p],
        next,
      );
      if (!result.errors.length) return result;
      failure ??= result;
    }
    return failure!;
  }
  return walk(
    [...new Set(ids)].sort().map((id) => ({ need: { id }, path: [] })),
    [],
    {},
  );
}
