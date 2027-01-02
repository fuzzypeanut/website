import { parse, type validatedBlueprint } from "./blueprint";
import { nameOf, plugins } from "./catalog";
import { compose, fields, helm, initial, services } from "./model";
import { released } from "./release";

const releases = "https://fuzzypeanut.github.io/fuzzypeanut/";
// The release channels that have a published installer.
export const installers: Record<string, string> = {
  ...(released ? { Stable: releases + "stable/" } : {}),
  "Development preview": releases + "dev/",
};
const managedClusters = ["EKS", "GKE", "AKS", "DigitalOcean Kubernetes"];
// Everything the command line does apply, or that has its own message below.
const handled = [
  "name",
  "organization",
  "arch",
  "channel",
  "domain",
  "admin",
  "address",
  "exposure",
  "ingress",
  "tls",
  "egress",
  "volume",
  "backup",
  "strategy",
];

export type Installation = {
  command: string | null;
  problems: string[];
  notes: string[];
};
// Every value was checked by parse, which admits no quotes. Quoted all the same, so that none can ever run as shell code.
const quoted = (value: string) =>
  /^[a-zA-Z0-9._-]+$/.test(value)
    ? value
    : "'" + value.replaceAll("'", "'\\''") + "'";

// The command of tools/installer (INSTALL.md, sections 3 to 6) for a plan, or what in the plan it cannot install.
export function installationCommand(
  input: ReturnType<typeof validatedBlueprint>,
): Installation {
  if (input.schema !== "fuzzypeanut-blueprint/1")
    throw Error("A blueprint is required");
  const plan = parse(JSON.stringify(input));
  const s = plan.settings;
  const problems: string[] = [];
  const notes: string[] = [];

  const from = installers[s.channel];
  if (!from)
    problems.push(`There is no published ${s.channel} release to install.`);
  if (s.arch !== "amd64")
    problems.push(
      "This release runs on amd64 (x86-64) only. ARM64 is not supported yet.",
    );
  if (s.exposure !== fields.exposure.options![0])
    problems.push(
      "Keep this release on a private network. Do not expose it to the internet.",
    );
  if (managedClusters.includes(plan.host))
    problems.push(
      `The installer cannot install on ${plan.host}. It needs a single-node cluster, such as K3s, on the computer where it runs.`,
    );
  for (const [kind, value] of Object.entries(plan.services)) {
    if (value === services[kind][0]) continue;
    problems.push(
      kind === "Authentication"
        ? "A published release signs people in with Bundled fp_auth only. Your own OpenID Connect provider needs an installation from source: see “Using an external identity provider” in the installation guide."
        : `This release cannot use ${value} for ${kind}. Choose ${services[kind][0]}.`,
    );
  }
  if (s.address && !(s.domain && s.admin))
    problems.push(
      "To open FuzzyPeanut from other computers, enter both hostnames as well as the server’s private address.",
    );

  const unchosen = plugins.filter(
    (p) => !input.components.some((c) => c.id === p.id),
  );
  if (unchosen.length)
    notes.push(
      `This release always installs all seven applications, so you also get ${unchosen.map((p) => nameOf(p.id)).join(", ")}. An administrator can disable them afterwards.`,
    );
  if (s.address)
    notes.push(
      `Make ${s.domain.toLowerCase()} and ${s.admin.toLowerCase()} point to ${s.address} on your network before you install, for example in your router’s local DNS.`,
    );
  else
    notes.push(
      "Without the server’s private address, FuzzyPeanut opens only on the server itself or through an SSH tunnel.",
    );
  const publicMail = s.egress.split(",").includes("Mail");
  if (plan.ids.includes("mail") && !publicMail)
    notes.push(
      "Mail cannot reach an outside mail server at first. Allow it under Approved outbound services in the advanced settings, or after installing with suite.sh outside-access mail-public-hosts on.",
    );
  if (s.ingress !== fields.ingress.options![0])
    notes.push("Set up the reverse proxy yourself. The command does not.");
  if (plan.target === helm)
    notes.push(
      "Kubernetes needs a single-node cluster, such as K3s, on this computer, with kubectl and helm and cluster-administrator access.",
    );
  notes.push(
    "The command does not schedule backups. Run suite.sh backup yourself, or schedule it.",
  );
  const empty = initial().settings;
  const ignored = Object.entries(fields)
    .filter(([k]) => !handled.includes(k) && s[k] !== empty[k])
    .map(([, f]) => f.label);
  if (s.egress.split(",").some((v) => v && v !== "Mail"))
    ignored.push("Approved outbound services other than Mail");
  if (ignored.length)
    notes.push(
      `The command does not apply these planning notes: ${ignored.join(", ")}.`,
    );
  if (problems.length) return { command: null, problems, notes };

  const name = s.organization || s.name;
  const variables: [string, string][] = [
    ["FP_ORGANIZATION", name.trim().toLowerCase().replace(/ +/g, "-")],
    ["FP_ORGANIZATION_NAME", name.trim()],
  ];
  if (plan.target !== compose) variables.push(["FP_TARGET", "helm"]);
  if (s.domain) variables.push(["FP_APP_HOST", s.domain.toLowerCase()]);
  if (s.admin) variables.push(["FP_ADMIN_HOST", s.admin.toLowerCase()]);
  if (s.address) variables.push(["FP_BIND", s.address]);
  if (publicMail) variables.push(["FP_MAIL_PUBLIC_HOSTS", "1"]);
  return {
    command: [
      `curl -fsSL ${from}install.sh |`,
      ...variables.map(([k, v]) => `  ${k}=${quoted(v)}`),
      "  bash",
    ]
      .join(" \\\n")
      .replace("| \\\n", "|\n"),
    problems,
    notes,
  };
}
