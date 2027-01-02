import type { Field } from "./model";
export function valid(f: Field, s: string) {
  if (typeof s !== "string" || s.length > 150) return false;
  if (!s) return !(f.required || (f.options && f.kind !== "multi"));
  if (f.kind === "multi")
    return s.split(",").every((v) => f.options!.includes(v));
  if (f.options) return f.options.includes(s);
  if (f.kind === "number") return /^[1-9]\d{0,8}$/.test(s);
  if (f.kind === "boolean") return s === "yes";
  if (f.kind === "object") {
    try {
      const o = JSON.parse(s);
      return (
        !!o &&
        typeof o === "object" &&
        !Array.isArray(o) &&
        Object.keys(o).every(
          (k) =>
            ["cpu", "memoryMiB"].includes(k) &&
            Number.isSafeInteger(o[k]) &&
            o[k] > 0,
        ) &&
        JSON.stringify(o) === s.replace(/\s/g, "")
      );
    } catch {
      return false;
    }
  }
  if (
    /(?:gh[pousr]_|sk-|AKIA|password|token|private-key|api-key|secret|bearer|[a-zA-Z0-9]{32})/i.test(
      s,
    )
  )
    return false;
  if (f.kind === "url" || f.kind === "hostname") {
    if (f.kind === "url") {
      if (!s.startsWith("https://")) return false;
      s = s.slice(8);
    }
    return s
      .split(".")
      .every((v) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(v));
  }
  // A private network's, or a shared one such as Tailscale's: never a public address.
  if (f.kind === "address")
    return (
      /^(?:(?:0|[1-9]\d{0,2})(?:\.(?!$)|$)){4}$/.test(s) &&
      s.split(".").every((v) => Number(v) < 256) &&
      /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(
        s,
      )
    );
  if (f.kind === "reference") return /^ref:[a-z][a-z0-9-]{0,23}$/i.test(s);
  return (
    /^[a-zA-Z][a-zA-Z0-9 -]{0,39}$/.test(s) &&
    !/(password|secret|token|api.key|sk-|AKIA|ghp-|[a-z0-9]{24})/i.test(s)
  );
}
