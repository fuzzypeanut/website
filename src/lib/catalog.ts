import type { Release } from "./resolver";
import { released } from "./release";
export const org = "https://github.com/fuzzypeanut",
  core = org + "/fuzzypeanut",
  source = core + "/blob/main/";
export const categories = [
  "Productivity",
  "Communications",
  "Business operations",
  "Project management",
  "CRM",
  "Accounting",
  "Scheduling and booking",
  "Infrastructure",
  "Authentication",
  "Storage",
  "Artificial intelligence",
  "Security",
  "Integrations",
  "Developer tools",
  "Industry-specific applications",
];
export type Publisher = {
  name: string;
  type: "First-party" | "Commercial" | "Community";
  verified: boolean;
};
export type Availability =
  | "Available"
  | "Development preview"
  | "Experimental"
  | "Planned"
  | "Unsupported";
export type Entry = Release & {
  availability: Availability;
  pricingModel: "Free" | "Commercial";
  name: string;
  description: string;
  scope: string;
  color: string;
  category: string;
  publisher: Publisher;
  license: string;
  tags: string[];
  presets: string[];
  price?: string;
  permissions?: string[];
  network?: string;
  resources?: string;
  docs?: string;
  repo: string;
  screenshot?: string;
};
export const catalogVersion = 1;
const publisher: Publisher = {
  name: "FuzzyPeanut",
  type: "First-party",
  verified: false,
};
export type Capability = { id: string; label: string };
export const capabilities: Record<string, Capability> = {
  mail: { id: "mail", label: "Mail client" },
  contacts: { id: "contacts", label: "Address book lookup" },
  calendar: { id: "calendar", label: "Scheduling" },
  files: { id: "files", label: "File storage" },
  documents: { id: "documents", label: "Document editing" },
  spreadsheets: { id: "spreadsheets", label: "Workbook editing" },
  presentations: { id: "presentations", label: "Slide editing" },
};
export const capabilityName = (id: string) => capabilities[id]?.label ?? id;
function app(
  name: string,
  description: string,
  scope: string,
  color: string,
  category: string,
  tags: string[],
  optional: string[] = [],
  office = false,
): Entry {
  const id = name.toLowerCase();
  return {
    availability: released ? "Available" : "Development preview",
    qualified: !!released,
    pricingModel: "Free",
    name,
    id,
    description,
    scope,
    color,
    category,
    tags,
    publisher,
    license: "Apache-2.0",
    repo: org + "/" + id,
    // After the first stable release both channels have an installer.
    channel: released ? undefined : "Development preview",
    presets: [
      "Complete productivity suite",
      ...(id !== "presentations" ? ["Business workspace"] : []),
      ...(category === "Communications"
        ? ["Communications"]
        : ["Personal office"]),
    ],
    provides: { [id]: "*" },
    needs: [
      ...(office ? [{ id: "files" }] : []),
      ...optional.map((id) => ({ id, optional: true })),
    ],
  };
}
export const catalog = [
  app(
    "Mail",
    "Connect your existing inbox.",
    "Use your provider’s IMAP service for reading and SMTP for sending. Contacts can supply addresses. Files and office exports are attachment integration goals. FuzzyPeanut is not a mail server.",
    "#2476cc",
    "Communications",
    ["IMAP", "SMTP", "email"],
    ["contacts", "files"],
  ),
  app(
    "Calendar",
    "Keep schedules in sync.",
    "Plan shared calendars, recurring events and invitations with contact lookup. Check standards interoperability against the version of each client you intend to use.",
    "#db5328",
    "Communications",
    ["scheduling", "recurrence", "invitations"],
    ["contacts"],
  ),
  app(
    "Contacts",
    "Organize people and groups.",
    "Group people into address books for sharing and lookup. Verify import, export and CardDAV round trips with a sample address book.",
    "#8250bc",
    "Communications",
    ["address books", "CardDAV", "groups"],
  ),
  app(
    "Files",
    "Store and share your work.",
    "A common resource layer for office applications. Review sharing, file versions and WebDAV support before migrating a storage pool.",
    "#b47700",
    "Storage",
    ["WebDAV", "versions", "sharing"],
  ),
  app(
    "Documents",
    "Write and review together.",
    "Plan native editing, collaboration and review around files you control. Test document formatting and revision history before exchanging documents.",
    "#3264bc",
    "Productivity",
    ["word processing", "review"],
    [],
    true,
  ),
  app(
    "Spreadsheets",
    "Make sense of your data.",
    "Evaluate native calculation, workbook editing, formulas, charts and collaboration with a copy of a familiar workbook.",
    "#18845a",
    "Productivity",
    ["formulas", "charts"],
    [],
    true,
  ),
  app(
    "Presentations",
    "Build and present slides.",
    "Create, edit and share decks. Verify the import and export formats in the target release and check layout and fonts in presentation mode.",
    "#bc4532",
    "Productivity",
    ["slides", "decks"],
    [],
    true,
  ),
];
export const plugins = catalog;
export const presets = [
  ...new Set(catalog.flatMap((p) => p.presets)),
  "Custom selection",
];
export const nameOf = (id: string) =>
  plugins.find((p) => p.id === id)?.name || id;
export function validate(entries: Entry[]) {
  const seen = new Set();
  for (const p of entries) {
    if (!/^[a-z][a-z0-9-]*$/.test(p.id) || seen.has(p.id + "@" + p.version))
      throw Error("Invalid or duplicate release");
    seen.add(p.id + "@" + p.version);
    if (
      p.screenshot &&
      !/^\/images\/[a-z0-9-]+\.(webp|png|avif)$/.test(p.screenshot)
    )
      throw Error("Use reviewed local screenshots");
    for (const url of [p.repo, p.docs])
      if (url && !/^https:\/\/[a-z0-9.-]+\/[\w./-]+$/i.test(url))
        throw Error("Unsafe link");
  }
}
validate(plugins);
