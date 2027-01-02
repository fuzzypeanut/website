import { plugins } from "./catalog";
import { resolve } from "./resolver";
import { released, since } from "./release";
export const stages = [
  "Profile",
  "Applications",
  "Dependencies",
  "Hosting",
  "Services",
  "Settings",
  "Review",
  "Export",
];
export type Profile = [description: string, preset: string, host: string];
export const profiles: Record<string, Profile> = {
  Personal: ["One person, one workspace.", "Personal office", "Spare computer"],
  Household: [
    "Shared schedules and files on home hardware.",
    "Complete productivity suite",
    "Household server",
  ],
  "Small Business": [
    "A workspace for a team.",
    "Business workspace",
    "Dedicated server",
  ],
  Enterprise: [
    "Plan identity, infrastructure and policies.",
    "Complete productivity suite",
    "Existing Kubernetes cluster",
  ],
  Custom: [
    "Start with your own choices.",
    "Custom selection",
    "Existing Linux host",
  ],
};
export const modes = ["Just get me running", "Let me customize"];
export const compose = "Docker Compose",
  helm = "Kubernetes with Helm";
export const hosts: Record<string, string[]> = {
  "My own hardware": [
    "Household server",
    "Spare computer",
    "Dedicated server",
    "Home lab",
    "Virtualization environment",
  ],
  AWS: ["EC2", "EKS", "Existing AWS infrastructure"],
  "Google Cloud": [
    "Compute Engine",
    "GKE",
    "Existing Google Cloud infrastructure",
  ],
  Azure: ["Virtual Machines", "AKS", "Existing Azure infrastructure"],
  DigitalOcean: [
    "Droplets",
    "DigitalOcean Kubernetes",
    "Existing DigitalOcean infrastructure",
  ],
  Hetzner: ["Hetzner cloud server", "Existing Hetzner infrastructure"],
  "Other cloud": [
    "Vultr",
    "Linode / Akamai",
    "Other compatible infrastructure",
  ],
  "Existing infrastructure": [
    "Existing Linux host",
    "Existing Docker environment",
    "Existing Kubernetes cluster",
    "Existing Linux virtual machine",
    "Existing dedicated hosting",
  ],
};
export const deployments = [
  { name: compose, status: since("Unverified", "Supported") },
  { name: helm, status: since("Unverified", "Supported") },
];
export type HostingProvider = {
  name: string;
  options: string[];
  status: string;
};
export const hosting: HostingProvider[] = Object.entries(hosts).map(
  ([name, options]) => ({
    name,
    options,
    status:
      name === "My own hardware" || name === "Existing infrastructure"
        ? since("Unverified", "Supported")
        : "Planned",
  }),
);
const restrictions: Record<string, string[]> = {
  "Existing Docker environment": [compose],
  "Existing Kubernetes cluster": [helm],
  EKS: [helm],
  GKE: [helm],
  AKS: [helm],
  "DigitalOcean Kubernetes": [helm],
};
export const targets = (host: string) =>
  restrictions[host] ?? deployments.map((t) => t.name);
export type ServiceProvider = {
  name: string;
  category: string;
  bundled: boolean;
  status: string;
};

export const services: Record<string, string[]> = {
  PostgreSQL: [
    "Bundled PostgreSQL",
    "Self-managed PostgreSQL",
    "Amazon RDS for PostgreSQL",
    "Google Cloud SQL for PostgreSQL",
    "Azure Database for PostgreSQL",
    "DigitalOcean Managed PostgreSQL",
    "Other PostgreSQL",
  ],
  Authentication: [
    "Bundled fp_auth",
    "Existing OIDC",
    "Keycloak",
    "Okta",
    "Microsoft Entra ID",
    "Authentik",
  ],
  Storage: [
    "Bundled S3-compatible",
    "Existing S3-compatible",
    "Amazon S3",
    "DigitalOcean Spaces",
    "Backblaze B2",
    "Other S3-compatible",
  ],
  AI: [
    "No AI",
    "Local inference",
    "Ollama",
    "vLLM",
    "Self-hosted inference",
    "OpenAI-compatible endpoint",
    "Organization endpoint",
    "Commercial inference",
  ],
  Cache: ["Local default", "Existing cache"],
  Events: ["RabbitMQ", "Existing RabbitMQ"],
  Secrets: ["Local secret references", "External secret manager"],
  Observability: ["Local only", "Existing collector"],
  Search: ["Local default", "Existing search provider"],
  "Mail transport": ["Existing IMAP / SMTP", "External mail relay"],
};
export const providers: ServiceProvider[] = Object.entries(services).flatMap(
  ([category, values]) =>
    values.map((name, i) => ({
      name,
      category,
      bundled: i === 0 && category !== "Mail transport",
      status: i === 0 ? since("Unverified", "Included") : "Planned",
    })),
);
export function visibleServices(d: Draft) {
  return Object.entries(d.services).filter(
    ([k]) => k !== "Mail transport" || d.ids.includes("mail"),
  );
}
export type Draft = {
  version: 1;
  step: number;
  mode: string;
  profile: string;
  ids: string[];
  host: string;
  target: string;
  services: Record<string, string>;
  settings: Record<string, string>;
};
export type Field = {
  label: string;
  group: string;
  options?: string[];
  kind?:
    | "hostname"
    | "address"
    | "number"
    | "url"
    | "boolean"
    | "multi"
    | "reference"
    | "object";
  advanced?: boolean;
  when?: (d: Draft) => boolean;
  help?: string;
  required?: boolean;
};
export const fields: Record<string, Field> = {
  name: {
    label: "Installation name",
    group: "General",
    required: true,
    help: "Use a short public label with letters, numbers or hyphens.",
  },
  organization: {
    label: "Organization",
    group: "General",
    when: (d) => ["Small Business", "Enterprise", "Custom"].includes(d.profile),
  },
  users: { label: "Expected users", kind: "number", group: "General" },
  arch: {
    label: "CPU architecture",
    group: "General",
    options: ["amd64", "arm64"],
  },
  channel: {
    label: "Release channel",
    group: "General",
    options: released
      ? ["Stable", "Development preview"]
      : ["Development preview", "Stable (planned)", "Experimental"],
  },
  domain: { label: "Application hostname", kind: "hostname", group: "Network" },
  admin: {
    label: "Administration hostname",
    kind: "hostname",
    group: "Network",
  },
  address: {
    label: "Server’s private address",
    kind: "address",
    group: "Network",
    help: "The server’s IPv4 address on your network. Other computers need it to open FuzzyPeanut.",
  },
  exposure: {
    label: "Exposure",
    group: "Network",
    options: ["Private network only", "Public HTTPS for applications"],
  },
  ingress: {
    label: "HTTPS ingress",
    group: "Network",
    options: ["Local HTTPS ingress", "Existing reverse proxy"],
  },
  tls: {
    label: "TLS certificates",
    group: "Network",
    options: ["Operator-managed", "Managed at reverse proxy"],
  },
  network: {
    label: "Private network reference",
    group: "Network",
    advanced: true,
  },
  egress: {
    label: "Approved outbound services",
    group: "Network",
    kind: "multi",
    options: ["Mail", "Identity", "Storage", "Inference", "Updates"],
    advanced: true,
  },
  pool: { label: "Storage pool reference", group: "Persistence" },
  capacity: { label: "Capacity (GiB)", kind: "number", group: "Persistence" },
  volume: {
    label: "Volume strategy",
    group: "Persistence",
    options: ["Persistent volume claim", "Existing storage class"],
    when: (d) => d.target === helm,
  },
  backup: {
    label: "Backup target",
    group: "Persistence",
    options: [
      "Separate local storage",
      "Remote object storage",
      "Existing backup system",
    ],
  },
  strategy: {
    label: "Backup strategy",
    group: "Persistence",
    options: ["Scheduled", "Manual"],
  },
  retention: {
    label: "Retention (days)",
    kind: "number",
    group: "Persistence",
  },
  limits: {
    label: "Resource limits",
    kind: "object",
    group: "Advanced",
    help: "JSON with positive integers for cpu and memoryMiB.",
    advanced: true,
  },
  source: {
    label: "Additional repository identity",
    group: "Advanced",
    advanced: true,
    help: "A local alias only. Verify trust independently.",
  },
  integrations: {
    label: "Allow reviewed external integrations",
    kind: "boolean",
    group: "Advanced",
    advanced: true,
  },
  dbHost: {
    label: "PostgreSQL hostname",
    kind: "hostname",
    group: "Advanced",
    help: "Only the database hostname. Supply database credentials locally.",
    when: (d) => d.services.PostgreSQL !== services.PostgreSQL[0],
  },
  issuer: {
    label: "OIDC issuer origin",
    kind: "url",
    group: "Advanced",
    when: (d) => d.services.Authentication !== services.Authentication[0],
  },
  bucket: {
    label: "Storage endpoint origin",
    kind: "url",
    group: "Advanced",
    when: (d) => d.services.Storage !== services.Storage[0],
  },
  aiHost: {
    label: "Inference endpoint origin",
    kind: "url",
    group: "Advanced",
    when: (d) => services.AI.indexOf(d.services.AI) > 1,
  },
  proxy: {
    label: "Reverse proxy hostname",
    group: "Network",
    kind: "hostname",
    when: (d) => d.settings.ingress === "Existing reverse proxy",
  },
  destination: {
    label: "Backup destination alias",
    group: "Persistence",
    when: (d) => d.settings.backup !== "Separate local storage",
  },
  mailHost: {
    label: "Mail server hostname",
    group: "Advanced",
    kind: "hostname",
    advanced: true,
    when: (d) => d.ids.includes("mail"),
  },
  secret: {
    label: "Secret store alias",
    kind: "reference",
    group: "Advanced",
    advanced: true,
    help: "Use ref: followed by a local label. Never enter the secret itself.",
  },
};
for (const k of ["Cache", "Events", "Secrets", "Observability", "Search"]) {
  fields[k + "Endpoint"] = {
    label: k + " service origin",
    group: "Advanced",
    kind: "url",
    when: (d) => d.services[k] !== services[k][0],
    help: "HTTPS origin only. Supply credentials locally.",
  };
}
export function initial(): Draft {
  return {
    version: 1,
    step: 1,
    profile: "Household",
    mode: modes[0],
    ids: [],
    host: "Household server",
    target: compose,
    services: Object.fromEntries(
      Object.entries(services).map(([k, v]) => [k, v[0]]),
    ),
    settings: Object.fromEntries(
      Object.entries(fields).map(([k, f]) => [
        k,
        k === "name"
          ? "my-cloud"
          : f.options && f.kind !== "multi"
            ? f.options[0]
            : "",
      ]),
    ),
  };
}
export const active = (d: Draft) =>
  Object.entries(fields).filter(([, f]) => !f.when || f.when(d));
export const selection = (d: Draft) =>
  resolve(d.ids, plugins, {
    arch: d.settings.arch,
    target: d.target,
    channel: d.settings.channel,
  });
import { valid } from "./validation";
export { valid };
export function issues(d: Draft) {
  const errors = active(d)
    .filter(([k, f]) => !valid(f, d.settings[k]))
    .map(([, f]) => "Check " + f.label);
  if (
    d.settings.tls === "Managed at reverse proxy" &&
    d.settings.ingress !== "Existing reverse proxy"
  )
    errors.push(
      "Select an existing reverse proxy for proxy-managed certificates",
    );
  if (
    d.settings.admin &&
    d.settings.admin.toLowerCase() === d.settings.domain.toLowerCase()
  )
    errors.push("Use a separate administration hostname");

  if (!d.ids.length) errors.push("Select at least one component");
  return [...errors, ...selection(d).errors];
}
export function secrets(d: Draft) {
  return [
    "administrator",
    "postgresql",
    ...(d.services.Authentication !== services.Authentication[0]
      ? ["oidc"]
      : []),
    ...(d.services.AI !== "No AI" ? ["inference-if-required"] : []),
    ...(d.ids.includes("mail") ? ["mail"] : []),
    ...visibleServices(d)
      .filter(
        ([k, v]) =>
          ["Cache", "Events", "Secrets", "Search", "Observability"].includes(
            k,
          ) && services[k][0] !== v,
      )
      .map(([k]) => k.toLowerCase() + "-if-required"),
    ...(d.settings.backup !== fields.backup.options![0]
      ? ["backup-if-required"]
      : []),
    "storage",
    "tls",
  ].map((type) => ({ type, store: d.settings.secret || "ref:local" }));
}
export function applyPreset(p: string) {
  return plugins.filter((x) => x.presets.includes(p)).map((x) => x.id);
}
