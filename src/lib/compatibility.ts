import { satisfies } from "semver";
import type { Release, Context } from "./resolver";
export function matches(v: string | undefined, range = "*") {
  return v && v !== "*" ? satisfies(v, range) : range === "*";
}
export function incompatibility(p: Release, c: Context) {
  if (p.availability === "Unsupported" || p.availability === "Planned")
    return "availability";
  if (c.arch && p.arches && !p.arches.includes(c.arch))
    return "CPU architecture";
  if (c.target && p.targets && !p.targets.includes(c.target))
    return "deployment target";
  if (p.platform && !matches(c.platform, p.platform)) return "platform version";
  if (c.channel && p.channel && c.channel !== p.channel)
    return "release channel";
}
