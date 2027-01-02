import { released } from "../src/lib/release";
import { installationCommand } from "../src/lib/command";
import test from "node:test";
import assert from "node:assert/strict";
import { resolve, type Release } from "../src/lib/resolver";
import { catalog, plugins, validate } from "../src/lib/catalog";
import {
  active,
  initial,
  selection,
  issues,
  targets,
  helm,
  valid,
  fields,
} from "../src/lib/model";
import { blueprint, parse, checked, share, shared } from "../src/lib/blueprint";
const ids = (selected: string[]) =>
  resolve(selected, plugins).items.map((p) => p.id);
const parent: Release = { id: "a", needs: [{ id: "b" }] };
const transitive = [parent, { id: "b", needs: [{ id: "c" }] }, { id: "c" }];
test("required and orphaned", () => {
  assert.deepEqual(ids(["documents"]), ["documents", "files"]);
  assert.deepEqual(ids([]), []);
});
test("transitive", () =>
  assert.deepEqual(
    resolve(["a"], transitive).items.map((i) => i.id),
    ["a", "b", "c"],
  ));
test("shared dependencies and explicit removal", () => {
  assert.deepEqual(
    resolve(["documents", "presentations"], plugins).reasons.files,
    ["documents", "presentations"],
  );
  assert(ids(["presentations"]).includes("files"));
  assert.deepEqual(ids(["files"]), ["files"]);
});
test("optional suggestions", () => {
  assert.deepEqual(ids(["mail"]), ["mail"]);
  assert(resolve(["mail"], plugins).optional.includes("contacts"));
});
test("cycle and missing", () => {
  assert.match(resolve(["a"], [parent]).errors[0], /Missing/);
  assert.match(
    resolve(["a"], [parent, { id: "b", needs: [{ id: "a" }] }]).errors[0],
    /Cycle/,
  );
});
test("semantic version backtracking and conflicts", () => {
  const entries = [
    parent,
    { id: "b", version: "1.1.0" },
    { id: "b", version: "2.0.0" },
    { id: "z", needs: [{ id: "b", range: "^1" }] },
  ];
  assert.equal(resolve(["z", "a"], entries).items[1].version, "1.1.0");
  assert.match(
    resolve(
      ["a", "z"],
      entries.filter((p) => p.version !== "1.1.0"),
    ).errors[0],
    /Version conflict/,
  );
});
test("capability provider constraints and ambiguity", () => {
  const entries = [
    { id: "a", needs: [{ id: "drive", cap: true, range: "^1" }] },
    { id: "b", provides: { drive: "1.2.0" } },
    { id: "c", provides: { drive: "1.5.0" } },
  ];
  assert.match(resolve(["a"], entries).errors[0], /Ambiguous/);
  assert.deepEqual(
    resolve(["a", "c"], entries).items.map((p) => p.id),
    ["a", "c"],
  );
  assert.match(
    resolve(["a", "b"], [parent, { id: "b", conflicts: ["a"] }]).errors[0],
    /conflicts/,
  );
});
for (const [key, ctx] of Object.entries({
  architecture: { arch: "arm64" },
  target: { target: helm },
  platform: { platform: "0.1.0" },
  channel: { channel: "preview" },
})) {
  test(key + " incompatibility", () =>
    assert.match(
      resolve(
        ["a"],
        [
          {
            id: "a",
            arches: ["amd64"],
            targets: ["Docker Compose"],
            platform: "^1",
            channel: "stable",
          },
        ],
        ctx,
      ).errors[0],
      /Incompatible/,
    ),
  );
}
test("existing infrastructure, conditional fields and revalidation", () => {
  const d = initial();
  d.host = "Existing Kubernetes cluster";
  d.ids = ["documents"];
  assert.throws(() => checked(d));
  d.target = targets(d.host)[0];
  assert(active(d).some(([k]) => k === "volume"));
  assert.equal(selection(d).unqualified.length, released ? 0 : 2);
  assert.equal(issues(d).length, 0);
  d.settings.channel = "Stable (planned)";
  assert(issues(d).length);
});
test("strict portable round trip", () => {
  const d = initial();
  d.ids = catalog.map((p) => p.id);
  assert.deepEqual(parse(JSON.stringify(blueprint(d))), d);
});
const tree = released ? "stable" : "dev";
const all = () => ({ ...initial(), ids: catalog.map((p) => p.id) });
test("installation command of the defaults", () => {
  const { command, problems } = installationCommand(blueprint(all()));
  assert.deepEqual(problems, []);
  assert.equal(
    command,
    `curl -fsSL https://fuzzypeanut.github.io/fuzzypeanut/${tree}/install.sh |
  FP_ORGANIZATION=my-cloud \\
  FP_ORGANIZATION_NAME=my-cloud \\
  bash`,
  );
});
test("installation command of a Kubernetes server on a private network", () => {
  const d = all();
  d.profile = "Small Business";
  d.target = helm;
  Object.assign(d.settings, {
    organization: "Peanut Works",
    domain: "Suite.home.example",
    admin: "admin.home.example",
    address: "192.168.1.20",
    egress: "Mail",
  });
  const { command, notes } = installationCommand(blueprint(d));
  assert.equal(
    command,
    `curl -fsSL https://fuzzypeanut.github.io/fuzzypeanut/${tree}/install.sh |
  FP_ORGANIZATION=peanut-works \\
  FP_ORGANIZATION_NAME='Peanut Works' \\
  FP_TARGET=helm \\
  FP_APP_HOST=suite.home.example \\
  FP_ADMIN_HOST=admin.home.example \\
  FP_BIND=192.168.1.20 \\
  FP_MAIL_PUBLIC_HOSTS=1 \\
  bash`,
  );
  assert(!notes.some((n) => n.includes("Mail cannot reach")));
});
test("no command for what the release cannot install", () => {
  const cases: [RegExp, (d: ReturnType<typeof initial>) => void][] = [
    [/ARM64/, (d) => (d.settings.arch = "arm64")],
    [/internet/, (d) => (d.settings.exposure = fields.exposure.options![1])],
    [
      /Amazon RDS/,
      (d) => (d.services.PostgreSQL = "Amazon RDS for PostgreSQL"),
    ],
    [/Ollama/, (d) => (d.services.AI = "Ollama")],
    [/OpenID/, (d) => (d.services.Authentication = "Keycloak")],
    [/both hostnames/, (d) => (d.settings.address = "10.0.0.5")],
    [/single-node/, (d) => ((d.host = "EKS"), (d.target = helm))],
  ];
  for (const [message, change] of cases) {
    const d = all();
    change(d);
    const { command, problems } = installationCommand(blueprint(d));
    assert.equal(command, null);
    assert.equal(problems.length, 1);
    assert.match(problems[0], message);
  }
});
test("the command says what it does not do", () => {
  const d = initial();
  d.ids = ["documents"];
  d.settings.retention = "30";
  const { notes } = installationCommand(blueprint(d));
  const text = notes.join(" ");
  assert.match(text, /also get Mail, Calendar, Contacts, Spreadsheets, Pres/);
  assert.match(text, /only on the server itself/);
  assert.match(text, /does not schedule backups/);
  assert.match(text, /planning notes: Retention/);
});
test("only private addresses", () => {
  for (const s of ["10.0.0.5", "172.31.0.1", "192.168.1.20", "100.64.0.9"])
    assert(valid(fields.address, s), s);
  for (const s of [
    "8.8.8.8",
    "172.32.0.1",
    "100.128.0.1",
    "0.0.0.0",
    "127.0.0.1",
    "192.168.1",
    "192.168.1.256",
    "192.168.01.2",
    "192.168.1.20.",
    "192.168.1.20 ;id",
  ])
    assert(!valid(fields.address, s), s);
});
test("plans saved before the address setting still load", () => {
  const d = all();
  const { address, ...older } = d.settings;
  const draft = { ...d, settings: older };
  assert.equal(address, "");
  assert.deepEqual(
    parse(JSON.stringify({ schema: "fuzzypeanut-draft/1", draft })),
    d,
  );
  assert.deepEqual(
    parse(JSON.stringify({ ...blueprint(d), desired: draft })),
    d,
  );
});
test("share omits private infrastructure", () => {
  const d = initial();
  d.settings.domain = "private.test";
  d.ids = ["mail"];
  assert(!share(d).includes("private"));
  assert.deepEqual(shared(share(d)).ids, ["mail"]);
});
test("reject malformed files, credentials, executable payloads and untrusted URLs", () => {
  const d = initial();
  for (const s of [
    "{",
    "[]",
    "null",
    JSON.stringify({ ...blueprint(d), password: "foo" }),
  ])
    assert.throws(() => parse(s));
  for (const s of ["<script>", "$(id)", "x;y", "sk-abc", "ghp-abc", "password"])
    assert(!valid(fields.name, s));
  for (const s of [
    "https://u:p@host",
    "http://host",
    "https://host/?token=x",
    "javascript:foo",
  ])
    assert(!valid(fields.issuer, s));
  assert.throws(() =>
    validate([{ ...plugins[0], repo: "javascript:alert(1)" }]),
  );
  assert.throws(() =>
    checked({ ...d, settings: { ...d.settings, limits: '{"command":"run"}' } }),
  );
});
test("do not silently substitute an incompatible explicit provider", () => {
  const entries = [
    { id: "a", needs: [{ id: "drive", cap: true, range: "^1" }] },
    { id: "b", provides: { drive: "2.2.0" } },
    { id: "c", provides: { drive: "1.5.0" } },
  ];
  assert.match(
    resolve(["a", "b"], entries).errors[0],
    /Incompatible selected provider/,
  );
});
import { exportDraft, validatedBlueprint } from "../src/lib/blueprint";
test("draft preserves inactive choices and blueprint omits them", () => {
  const d = initial();
  d.ids = ["documents"];
  d.settings.CacheEndpoint = "https://cache.internal";
  assert.deepEqual(parse(exportDraft(d)), d);
  const plan = validatedBlueprint(d);
  assert.equal(plan.desired.settings.CacheEndpoint, "");
  assert.deepEqual(plan.components.find((c) => c.id === "files")?.requiredBy, [
    "documents",
  ]);
  d.settings.CacheEndpoint = "https://user:password@host";
  assert.equal(parse(exportDraft(d)).settings.CacheEndpoint, "");
  d.services.Cache = "Existing cache";
  assert.throws(() => exportDraft(d));
  assert.throws(() => validatedBlueprint(d));
});
