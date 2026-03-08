<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';

  // One state variable controls all language tabs across the page.
  // Switching language in any tab switches them all — reader picks once and forgets.
  let lang = $state<'python' | 'rust'>('python');
</script>

<svelte:head>
  <title>Build Your First Module — FuzzyPeanut Developers</title>
  <meta name="description" content="Step-by-step guide to building a FuzzyPeanut module with the SDK. We build a real notes app — auth, API, provisioning, sharing, and Docker Compose from scratch." />
</svelte:head>

<Breadcrumb crumbs={[
  { label: 'Home', href: '/' },
  { label: 'Developers', href: '/developers' },
  { label: 'Build your first module' },
]} />

<div class="guide-layout container">

  <!-- ── Sidebar ─────────────────────────────────────────────────────────── -->
  <nav class="guide-sidebar">
    <div class="sidebar-label">On this page</div>
    <a href="#overview">What you're building</a>
    <a href="#prereqs">Prerequisites</a>
    <a href="#structure">Repo structure</a>
    <a href="#manifest">manifest.json</a>
    <a href="#frontend-setup">Frontend setup</a>
    <a href="#entry">Module entry point</a>
    <a href="#sdk-auth">Auth &amp; the SDK</a>
    <a href="#ui">Building the UI</a>
    <a href="#backend">The API backend</a>
    <a href="#token-validation">Token validation</a>
    <a href="#sharing">Sharing &amp; permissions</a>
    <a href="#provisioning">Provisioning endpoint</a>
    <a href="#registrar">The registrar</a>
    <a href="#compose">Docker Compose</a>
    <a href="#ports">Port management</a>
    <a href="#done">Test checklist</a>
  </nav>

  <!-- ── Content ────────────────────────────────────────────────────────── -->
  <div class="guide-content">

    <!-- Overview -->
    <section id="overview">
      <div class="guide-hero">
        <div class="tag tag-dev">Tutorial</div>
        <h1>Build your first FuzzyPeanut module</h1>
        <p class="lead">
          We're going to build <strong>Notes</strong> — a Google Keep-style note-taking
          module with todo lists, color labels, and per-note sharing. When we're done, it'll
          be a real, installable module that runs alongside any FuzzyPeanut instance.
        </p>
        <p class="lead">
          Along the way you'll touch every part of the SDK: auth, events, notifications,
          the registry, the contact picker integration, and the provisioning contract.
          Finished code is in the <a href="https://github.com/fuzzypeanut/module-fpnotes" target="_blank" rel="noopener">module-fpnotes repo</a>.
        </p>
      </div>

      <h2>What SDK features this covers</h2>
      <div class="feature-chips">
        <span class="chip">sdk.auth.getToken()</span>
        <span class="chip">sdk.auth.getUser()</span>
        <span class="chip">sdk.events.emit / on</span>
        <span class="chip">sdk.notifications.push()</span>
        <span class="chip">sdk.registry.hasModule()</span>
        <span class="chip">sdk.prefs</span>
        <span class="chip">contacts:pick event</span>
        <span class="chip">FPModule interface</span>
      </div>
    </section>

    <!-- Prerequisites -->
    <section id="prereqs">
      <h2>Prerequisites</h2>
      <p>Before you start, make sure you have:</p>
      <ul class="doc-list">
        <li>A running FuzzyPeanut stack (shell + Authentik). If not, follow the <a href="/get-started">Quick Start</a> first.</li>
        <li>The <code>groups</code> claim in your OIDC tokens. Verify: <code>curl -s {`{AUTHENTIK_URL}`}/application/o/userinfo/ -H "Authorization: Bearer &lt;token&gt;" | jq .groups</code></li>
        <li>Node 22+ (<code>node --version</code>) and Docker.</li>
        <li>Basic TypeScript and either Python 3.12+ or Rust 1.75+ knowledge.</li>
      </ul>
      <div class="callout callout-info">
        <strong>Language tabs.</strong> This guide shows backend code in both Python and Rust.
        Use the tabs below to pick your language — all tabs on the page switch together.
      </div>
      <div class="lang-tabs-global">
        <button class="lang-tab" class:active={lang === 'python'} onclick={() => lang = 'python'}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.23.02-.2.01-.14-.01-.14-.02-.14-.05-.14-.08-.14-.12-.14-.17-.14-.23-.14-.32-.14-.43-.14-.56V4.07l-.1-.56-.1-.5-.1-.44-.1-.39-.08-.32-.06-.25-.04-.17-.01-.08v-.02l-.01.08-.02.17-.04.25-.06.32-.08.39-.1.44-.1.5-.1.56V7.7l-.14.56-.14.43-.14.32-.14.23-.14.17-.14.12-.14.08-.14.05-.14.02-.14.01-.2-.01-.23-.02-.26-.04-.3-.07-.33-.1-.35-.14-.35-.19-.33-.25-.3-.31-.26-.38-.21-.46-.13-.55L.05 8.5V2.07l.02-.2.04-.26.1-.3.16-.33.25-.34.34-.34.45-.32.59-.3.73-.26.9-.2L9 0h5.25z"/></svg>
          Python
        </button>
        <button class="lang-tab" class:active={lang === 'rust'} onclick={() => lang = 'rust'}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M23.6 11.8L21.8 10a.4.4 0 01-.1-.4l.6-2.4a.4.4 0 00-.3-.5l-2.4-.4a.4.4 0 01-.3-.3l-.4-2.4a.4.4 0 00-.5-.3L16 4a.4.4 0 01-.4-.1L13.8.3a.4.4 0 00-.6 0L11.4 2.1a.4.4 0 01-.4.1L8.6 1.6a.4.4 0 00-.5.3L7.7 4.4a.4.4 0 01-.3.3L5 5.1a.4.4 0 00-.3.5l.6 2.4a.4.4 0 01-.1.4L3.4 10a.4.4 0 000 .6l1.8 1.7a.4.4 0 01.1.4l-.6 2.4a.4.4 0 00.3.5l2.4.4a.4.4 0 01.3.3l.4 2.4a.4.4 0 00.5.3l2.4-.6a.4.4 0 01.4.1l1.8 1.8a.4.4 0 00.6 0l1.8-1.8a.4.4 0 01.4-.1l2.4.6a.4.4 0 00.5-.3l.4-2.4a.4.4 0 01.3-.3l2.4-.4a.4.4 0 00.3-.5l-.6-2.4a.4.4 0 01.1-.4l1.8-1.8a.4.4 0 000-.5z"/></svg>
          Rust
        </button>
      </div>
    </section>

    <!-- Repo structure -->
    <section id="structure">
      <h2>Repo structure</h2>
      <p>
        A FuzzyPeanut module is its own independent repository. Here's the layout for
        <code>module-fpnotes</code> — we'll build each piece in order.
      </p>
      <pre>{`module-fpnotes/
├── manifest.json          ← Module identity + routes (required)
├── package.json           ← Frontend dependencies
├── vite.config.ts         ← Builds to remoteEntry.js (library mode)
├── tsconfig.json
├── .env.example           ← Document every env var here
├── nginx.conf             ← Serves the compiled JS bundle
├── Dockerfile             ← Builds the UI nginx container
├── registrar.py           ← Posts manifest to shell registry on startup
├── docker-compose.yml     ← Your whole module in one file
│
├── src/
│   ├── index.ts           ← FPModule entry: mount() / unmount()
│   ├── App.svelte         ← Root component
│   ├── lib/
│   │   ├── types.ts       ← Domain types (Note, Todo, NoteShare)
│   │   └── api.ts         ← Typed API client
│   └── components/
│       ├── NotesList.svelte
│       ├── NoteCard.svelte
│       ├── NoteEditor.svelte
│       ├── TodoList.svelte
│       └── ShareModal.svelte
│
└── api/
    ├── main.py            ← FastAPI backend (or main.rs for Rust)
    ├── requirements.txt
    ├── Dockerfile
    └── migrations/
        └── 001_initial.sql`}</pre>
    </section>

    <!-- manifest.json -->
    <section id="manifest">
      <h2>manifest.json</h2>
      <p>
        The manifest is the module's contract with the shell. The shell reads it to know
        your routes, what nav item to show, and which SDK events you handle.
      </p>
      <pre>{`{
  "id": "module-fpnotes",
  "displayName": "Notes",
  "version": "1.0.0",
  "remoteEntry": "/remoteEntry.js",
  "exposes": { "Module": "./src/index.ts" },
  "routes": ["/notes"],
  "nav": {
    "label": "Notes",
    "icon": "notes",
    "order": 20
  },
  "scopes": ["openid", "profile", "email"],
  "compose": "docker-compose.yml",
  "provides": ["notes:shared"],
  "consumes": ["contacts:picked"]
}`}</pre>
      <div class="explainer-list">
        <div class="explainer-row">
          <code class="key">id</code>
          <span>Must be globally unique. Convention: <code>module-{`{your-name}`}</code> for third-party modules.</span>
        </div>
        <div class="explainer-row">
          <code class="key">remoteEntry</code>
          <span>The path the shell fetches to dynamically import your module. The registrar overrides this at runtime with the full URL.</span>
        </div>
        <div class="explainer-row">
          <code class="key">routes</code>
          <span>The shell activates your module when the URL starts with any of these. Use a unique prefix — <code>/notes</code> is fine for a personal deploy, but publish as <code>/fpnotes</code> to avoid conflicts.</span>
        </div>
        <div class="explainer-row">
          <code class="key">provides</code>
          <span>Events your module <em>emits</em> that other modules might handle. Document them here so integrators know what to listen for.</span>
        </div>
        <div class="explainer-row">
          <code class="key">consumes</code>
          <span>Events your module <em>listens</em> for from other modules. Your code degrades gracefully when the emitting module isn't installed.</span>
        </div>
      </div>
    </section>

    <!-- Frontend setup -->
    <section id="frontend-setup">
      <h2>Frontend setup</h2>
      <p>
        The frontend is a standard Vite project, but built in <strong>library mode</strong>.
        Instead of an <code>index.html</code> SPA, Vite compiles your code to a single
        <code>remoteEntry.js</code> ES module that the shell loads dynamically.
      </p>

      <div class="code-block">
        <div class="code-label">package.json</div>
        <pre>{`{
  "name": "module-fpnotes",
  "type": "module",
  "scripts": {
    "dev":   "vite",
    "build": "vite build"
  },
  "dependencies": {
    "@fuzzypeanut/sdk": "file:../sdk",
    "svelte": "^5.0.0"
  },
  "devDependencies": {
    "@sveltejs/vite-plugin-svelte": "^4.0.0",
    "typescript": "^5.0.0",
    "vite": "^6.0.0"
  }
}`}</pre>
      </div>

      <div class="callout callout-info">
        <strong>Why <code>file:../sdk</code>?</strong> During local development, you reference the SDK
        directly from your monorepo. When you publish, replace this with
        <code>"@fuzzypeanut/sdk": "^1.0.0"</code> pointing at the npm registry.
      </div>

      <div class="code-block">
        <div class="code-label">vite.config.ts</div>
        <pre>{`import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte()],
  build: {
    lib: {
      entry: 'src/index.ts',
      name: 'FPNotes',
      fileName: () => 'remoteEntry.js',
      formats: ['es'],    // ES module — required for dynamic import()
    },
  },
});`}</pre>
      </div>

      <p>
        Svelte is bundled <em>in</em> — not externalized. Each FuzzyPeanut module carries its own Svelte
        runtime so the shell and modules don't have to agree on versions. The size cost is worth the
        isolation benefit.
      </p>
    </section>

    <!-- Module entry point -->
    <section id="entry">
      <h2>The module entry point</h2>
      <p>
        <code>src/index.ts</code> is the only file the shell imports. It must export a default object
        that implements the <code>FPModule</code> interface from the SDK.
      </p>
      <pre>{`import type { FPModule } from '@fuzzypeanut/sdk';
import App from './App.svelte';

const module: FPModule = {
  mount(target: HTMLElement) {
    // Svelte 5 mounts into the target div.
    // Returns an instance with an unmount() method.
    return new App({ target });
  },

  unmount(instance: unknown) {
    (instance as { unmount(): void }).unmount();
  },

  onActive(instance: unknown) {
    // Called when the user navigates back to /notes.
    // Great place to refresh stale data.
    (instance as { refresh?: () => void }).refresh?.();
  },
};

export default module;`}</pre>
      <div class="explainer-list">
        <div class="explainer-row">
          <code class="key">mount(target)</code>
          <span>Called once when the user navigates to your route. Mount your Svelte app into <code>target</code>. Return an opaque handle — the shell holds it for you.</span>
        </div>
        <div class="explainer-row">
          <code class="key">unmount(instance)</code>
          <span>Called when the user leaves your route. Clean up: destroy the component, cancel subscriptions, flush pending state.</span>
        </div>
        <div class="explainer-row">
          <code class="key">onActive(instance)</code>
          <span><em>Optional.</em> Called when the user navigates <em>back</em> to your route (it was already mounted). Use it to refresh data or restart polling.</span>
        </div>
      </div>
    </section>

    <!-- Auth & the SDK -->
    <section id="sdk-auth">
      <h2>Auth &amp; the SDK</h2>
      <p>
        Your module never handles login. The shell authenticates the user via Authentik OIDC
        and makes the session available through <code>getSDK()</code>. Call it anywhere after
        <code>mount()</code> is invoked.
      </p>
      <pre>{`import { getSDK } from '@fuzzypeanut/sdk';

const sdk = getSDK();

// Who's logged in right now?
const user = sdk.auth.getUser();
// → { id: string, email: string, name: string, groups: string[] }

// Get a valid Bearer token for your API calls.
// getToken() refreshes the token automatically if it's about to expire.
const token = await sdk.auth.getToken();

// React to sign-in / sign-out.
const unsub = sdk.auth.onAuthChange((user) => {
  if (user === null) {
    // User signed out — clear local state.
  }
});
// Call unsub() in onDestroy() to avoid memory leaks.`}</pre>

      <p>Then in your API client, use <code>getToken()</code> before every request:</p>
      <pre>{`// src/lib/api.ts
async function headers() {
  const token = await getSDK().auth.getToken();
  return {
    Authorization: \`Bearer \${token}\`,
    'Content-Type': 'application/json',
  };
}

export async function getNotes() {
  const res = await fetch(\`\${BASE}/notes\`, { headers: await headers() });
  if (!res.ok) throw new Error(\`\${res.status}\`);
  return res.json();
}`}</pre>

      <div class="callout callout-warn">
        <strong>Never store the token.</strong> Always call <code>getToken()</code> immediately before
        the request. The SDK handles expiry and refresh; you never need to manage token lifecycle.
      </div>
    </section>

    <!-- Building the UI -->
    <section id="ui">
      <h2>Building the UI</h2>
      <p>
        The root component (<code>App.svelte</code>) owns the notes list state, handles loading,
        and wires up the SDK event subscription. Use Svelte 5 runes throughout — no legacy stores.
      </p>
      <pre>{`<!-- App.svelte -->
<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { getSDK } from '@fuzzypeanut/sdk';
  import type { Note } from './lib/types';
  import * as api from './lib/api';

  let notes   = $state<Note[]>([]);
  let loading = $state(true);
  let active  = $state<Note | null>(null);

  const sdk = getSDK();
  let unsub: (() => void) | null = null;

  onMount(() => {
    loadNotes();
    // Listen for the notes:shared event so we refresh when
    // someone shares a note with us in real time.
    unsub = sdk.events.on('notes:shared', () => loadNotes());
  });

  onDestroy(() => unsub?.());

  // Expose so onActive() in index.ts can trigger a refresh.
  export function refresh() { loadNotes(); }

  async function loadNotes() {
    loading = true;
    notes = await api.getNotes().finally(() => { loading = false; });
  }

  let pinned   = $derived(notes.filter(n => n.pinned && !n.archived));
  let unpinned = $derived(notes.filter(n => !n.pinned && !n.archived));
<\/script>`}</pre>

      <p>
        The <code>$state</code> rune replaces <code>writable()</code> stores. <code>$derived</code>
        replaces <code>derived()</code>. Svelte 5 updates are synchronous and granular — no
        manual subscriptions needed for local state.
      </p>

      <h3>Component props with <code>$props()</code></h3>
      <p>Svelte 5 components receive props via the <code>$props()</code> rune, not <code>export let</code>:</p>
      <pre>{`<!-- NoteCard.svelte -->
<script lang="ts">
  import type { Note } from '../lib/types';

  let { note, on_open, on_archive, on_delete }: {
    note: Note;
    on_open: (note: Note) => void;
    on_archive: (id: string) => void;
    on_delete: (id: string) => void;
  } = $props();
<\/script>`}</pre>
    </section>

    <!-- Backend -->
    <section id="backend">
      <h2>The API backend</h2>
      <p>
        The backend manages persistent state — notes, todos, and shares in PostgreSQL.
        Your frontend calls it with a Bearer token; your backend validates that token
        before every operation.
      </p>

      <div class="lang-tabs">
        <button class="lang-tab" class:active={lang === 'python'} onclick={() => lang = 'python'}>Python (FastAPI)</button>
        <button class="lang-tab" class:active={lang === 'rust'} onclick={() => lang = 'rust'}>Rust (axum)</button>
      </div>

      <h3>Database schema</h3>
      <pre>{`-- api/migrations/001_initial.sql

CREATE TABLE IF NOT EXISTS notes (
    id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id   TEXT        NOT NULL,   -- Authentik user.uid
    title      TEXT        NOT NULL DEFAULT '',
    content    TEXT        NOT NULL DEFAULT '',
    color      TEXT        NOT NULL DEFAULT '#ffffff',
    pinned     BOOLEAN     NOT NULL DEFAULT false,
    archived   BOOLEAN     NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS todos (
    id       UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    note_id  UUID    NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
    text     TEXT    NOT NULL DEFAULT '',
    checked  BOOLEAN NOT NULL DEFAULT false,
    position INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS note_shares (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    note_id           UUID NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
    shared_with_id    TEXT NOT NULL,   -- recipient's Authentik uid
    shared_with_email TEXT NOT NULL,
    permission        TEXT NOT NULL DEFAULT 'view',  -- 'view' | 'edit'
    UNIQUE(note_id, shared_with_id)   -- one share per (note, user) pair
);

CREATE INDEX IF NOT EXISTS idx_notes_owner   ON notes(owner_id);
CREATE INDEX IF NOT EXISTS idx_shares_target ON note_shares(shared_with_id);`}</pre>

      <div class="callout callout-info">
        <strong>owner_id stores the Authentik <code>uid</code></strong>, not the numeric PK or UUID.
        In production Authentik config, <code>sub_mode: hashed_user_id</code> maps the OIDC
        <code>sub</code> claim to <code>user.uid</code> (a 64-char hex string).
        That's what arrives in your JWT claims as <code>claims["sub"]</code>.
      </div>

      <h3>App setup &amp; config</h3>
      {#if lang === 'python'}
        <pre>{`# api/main.py
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import asyncpg

DATABASE_URL        = os.environ["DATABASE_URL"]
JWKS_URL            = os.environ["JWKS_URL"]
PROVISIONING_SECRET = os.environ.get("PROVISIONING_SECRET", "")
CORS_ORIGINS        = os.environ.get("CORS_ORIGINS", "*").split(",")

@asynccontextmanager
async def lifespan(app):
    # Connect to the database and run migrations on startup.
    global _pool
    _pool = await asyncpg.create_pool(DATABASE_URL, min_size=2, max_size=10)
    from pathlib import Path
    for sql_file in sorted(Path("migrations").glob("*.sql")):
        async with _pool.acquire() as conn:
            await conn.execute(sql_file.read_text())
    yield
    await _pool.close()

app = FastAPI(lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=CORS_ORIGINS,
                   allow_methods=["*"], allow_headers=["*"],
                   allow_credentials=True)`}</pre>
      {:else}
        <pre>{`// api/src/main.rs
use axum::{Router, middleware};
use sqlx::postgres::PgPoolOptions;
use std::sync::Arc;
use tokio::net::TcpListener;

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    let db_url    = std::env::var("DATABASE_URL")?;
    let jwks_url  = std::env::var("JWKS_URL")?;
    let prov_sec  = std::env::var("PROVISIONING_SECRET").unwrap_or_default();

    let pool = PgPoolOptions::new()
        .max_connections(10)
        .connect(&db_url).await?;

    // Run embedded migrations (in api/migrations/*.sql via sqlx::migrate!)
    sqlx::migrate!("./migrations").run(&pool).await?;

    let verifier = Arc::new(JwksVerifier::new(jwks_url));
    let state = AppState { pool, verifier, prov_secret: prov_sec };

    let app = Router::new()
        .merge(notes_routes())
        .merge(admin_routes())
        .with_state(state);

    let listener = TcpListener::bind("0.0.0.0:8080").await?;
    axum::serve(listener, app).await?;
    Ok(())
}`}</pre>
      {/if}

      <h3>CRUD endpoints</h3>
      {#if lang === 'python'}
        <pre>{`# List notes (owned + shared, non-archived)
@app.get("/notes")
async def list_notes(claims = Depends(validate_token), pool = Depends(get_db)):
    user_id = claims["sub"]
    async with pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT DISTINCT n.id FROM notes n
            LEFT JOIN note_shares s ON s.note_id = n.id
            WHERE (n.owner_id = $1 OR s.shared_with_id = $1)
              AND n.archived = false
        """, user_id)
        return [await fetch_note_full(conn, str(r["id"]), user_id) for r in rows]

# Create a note
@app.post("/notes", status_code=201)
async def create_note(body: NoteCreate, claims = Depends(validate_token), pool = Depends(get_db)):
    user_id = claims["sub"]
    async with pool.acquire() as conn:
        row = await conn.fetchrow(
            "INSERT INTO notes (owner_id, title, content, color, pinned) "
            "VALUES ($1,$2,$3,$4,$5) RETURNING *",
            user_id, body.title, body.content, body.color, body.pinned,
        )
        return {**dict(row), "id": str(row["id"]), "todos": [], "shares": [], "permission": "owner"}

# Update a note (partial update — only provided fields change)
@app.put("/notes/{note_id}")
async def update_note(note_id: str, body: NoteUpdate,
                      claims = Depends(validate_token), pool = Depends(get_db)):
    user_id = claims["sub"]
    async with pool.acquire() as conn:
        note = await fetch_note_full(conn, note_id, user_id)
        if note is None:         raise HTTPException(404, "Not found")
        if note["permission"] == "view": raise HTTPException(403, "Read-only")

        updates = {k: v for k, v in body.model_dump().items() if v is not None}
        if updates:
            cols = ", ".join(f"{k}=\${i+2}" for i, k in enumerate(updates))
            await conn.execute(f"UPDATE notes SET {cols}, updated_at=now() WHERE id=$1",
                               note_id, *updates.values())
        return await fetch_note_full(conn, note_id, user_id)`}</pre>
      {:else}
        <pre>{`// api/src/routes/notes.rs
use axum::{extract::{Path, State}, Json, http::StatusCode};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use crate::{AppState, auth::Claims, error::AppError};

#[derive(Serialize, sqlx::FromRow)]
pub struct Note {
    pub id:         Uuid,
    pub owner_id:   String,
    pub title:      String,
    pub content:    String,
    pub color:      String,
    pub pinned:     bool,
    pub archived:   bool,
}

pub async fn list_notes(
    claims: Claims,
    State(state): State<AppState>,
) -> Result<Json<Vec<Note>>, AppError> {
    let notes = sqlx::query_as::<_, Note>(
        "SELECT * FROM notes
         WHERE owner_id = $1 AND archived = false
         ORDER BY pinned DESC, updated_at DESC"
    )
    .bind(&claims.sub)
    .fetch_all(&state.pool).await?;

    Ok(Json(notes))
}

#[derive(Deserialize)]
pub struct CreateNote { title: String, content: String, color: String, pinned: bool }

pub async fn create_note(
    claims: Claims,
    State(state): State<AppState>,
    Json(body): Json<CreateNote>,
) -> Result<(StatusCode, Json<Note>), AppError> {
    let note = sqlx::query_as::<_, Note>(
        "INSERT INTO notes (owner_id, title, content, color, pinned)
         VALUES ($1,$2,$3,$4,$5) RETURNING *"
    )
    .bind(&claims.sub).bind(body.title).bind(body.content)
    .bind(body.color).bind(body.pinned)
    .fetch_one(&state.pool).await?;

    Ok((StatusCode::CREATED, Json(note)))
}`}</pre>
      {/if}
    </section>

    <!-- Token validation -->
    <section id="token-validation">
      <h2>Token validation</h2>
      <p>
        Your backend validates every request independently against Authentik's JWKS endpoint.
        There's no internal trust chain — if the token is invalid, the request is rejected.
      </p>

      <div class="lang-tabs">
        <button class="lang-tab" class:active={lang === 'python'} onclick={() => lang = 'python'}>Python</button>
        <button class="lang-tab" class:active={lang === 'rust'} onclick={() => lang = 'rust'}>Rust</button>
      </div>

      {#if lang === 'python'}
        <pre>{`# PyJWT's PyJWKClient handles JWKS fetching and key caching.
import jwt

_jwks_client = None

def jwks_client():
    global _jwks_client
    if _jwks_client is None:
        _jwks_client = jwt.PyJWKClient(JWKS_URL, cache_keys=True)
    return _jwks_client

async def validate_token(authorization: str = Header()) -> dict:
    if not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing Bearer token")

    token = authorization.removeprefix("Bearer ")
    try:
        signing_key = jwks_client().get_signing_key_from_jwt(token)
        claims = jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256"],
            options={"verify_aud": False},  # Authentik doesn't set aud by default
        )
        return claims
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expired")
    except Exception as exc:
        raise HTTPException(401, f"Invalid token: {exc}")

# Use it as a FastAPI dependency:
@app.get("/notes")
async def list_notes(claims = Depends(validate_token)):
    user_id = claims["sub"]  # → Authentik uid`}</pre>
      {:else}
        <pre>{`// api/src/auth.rs  (follows the same pattern as other FP modules)
use axum::{extract::FromRequestParts, http::request::Parts};
use jsonwebtoken::{DecodingKey, Validation, decode, decode_header};
use serde::{Deserialize, Serialize};
use std::{sync::Arc, collections::HashMap};
use tokio::sync::RwLock;

#[derive(Debug, Deserialize, Serialize, Clone)]
pub struct Claims {
    pub sub: String,
    pub email: Option<String>,
    pub groups: Option<Vec<String>>,
}

pub struct JwksVerifier {
    jwks_url: String,
    cache: RwLock<HashMap<String, DecodingKey>>,
}

impl JwksVerifier {
    pub fn new(jwks_url: String) -> Self {
        Self { jwks_url, cache: RwLock::new(HashMap::new()) }
    }

    pub async fn verify(&self, token: &str) -> Result<Claims, String> {
        let kid = decode_header(token)
            .map_err(|e| e.to_string())?
            .kid
            .ok_or("missing kid")?;

        // Try cache first, then fetch if unknown.
        let key = self.get_or_fetch(&kid).await?;

        let mut validation = Validation::new(jsonwebtoken::Algorithm::RS256);
        validation.validate_aud = false;  // Authentik doesn't set aud

        decode::<Claims>(token, &key, &validation)
            .map(|d| d.claims)
            .map_err(|e| e.to_string())
    }
}

// Axum extractor — runs before every protected handler.
// "impl FromRequestParts" — no #[async_trait] needed in Rust 1.75+.
impl<S> FromRequestParts<S> for Claims
where
    S: Send + Sync,
    Arc<JwksVerifier>: axum::extract::FromRef<S>,
{
    type Rejection = (axum::http::StatusCode, String);

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        let verifier: Arc<JwksVerifier> = Arc::from_ref(state);
        let auth = parts.headers.get("Authorization")
            .and_then(|v| v.to_str().ok())
            .ok_or((axum::http::StatusCode::UNAUTHORIZED, "Missing token".to_string()))?;

        let token = auth.strip_prefix("Bearer ")
            .ok_or((axum::http::StatusCode::UNAUTHORIZED, "Bad header".to_string()))?;

        verifier.verify(token).await
            .map_err(|e| (axum::http::StatusCode::UNAUTHORIZED, e))
    }
}`}</pre>
      {/if}

      <div class="callout callout-warn">
        <strong>JWKS URL matters.</strong> Use <code>/application/o/fuzzypeanut/jwks/</code>.
        The <code>/.well-known/jwks.json</code> path returns 404 for application-scoped
        Authentik providers.
      </div>
    </section>

    <!-- Sharing & permissions -->
    <section id="sharing">
      <h2>Sharing &amp; permissions</h2>
      <p>
        Notes can be shared with other users at <code>view</code> or <code>edit</code> permission.
        There are two integration points: a backend endpoint and an SDK event.
      </p>

      <h3>Backend: resolving permission per request</h3>
      <p>
        Every API call checks whether the requesting user owns the note or has a share record.
        The check happens in <code>fetch_note_full()</code> — a helper that all handlers call
        before touching a note:
      </p>
      {#if lang === 'python'}
        <pre>{`async def fetch_note_full(conn, note_id, user_id):
    note = await conn.fetchrow("SELECT * FROM notes WHERE id = $1", note_id)
    if note is None:
        return None

    if note["owner_id"] == user_id:
        permission = "owner"
    else:
        share = await conn.fetchrow(
            "SELECT permission FROM note_shares WHERE note_id=$1 AND shared_with_id=$2",
            note_id, user_id,
        )
        if share is None:
            return None      # ← 404, not 403 — don't leak existence
        permission = share["permission"]

    todos  = await conn.fetch("SELECT * FROM todos WHERE note_id=$1 ORDER BY position", note_id)
    shares = await conn.fetch("SELECT * FROM note_shares WHERE note_id=$1", note_id)
    return {**dict(note), "todos": [...], "shares": [...], "permission": permission}`}</pre>
      {:else}
        <pre>{`// api/src/routes/notes.rs
async fn resolve_permission(
    pool: &PgPool,
    note_id: Uuid,
    user_id: &str,
) -> Result<Option<(&'static str, Note)>, sqlx::Error> {
    let note = sqlx::query_as::<_, Note>("SELECT * FROM notes WHERE id = $1")
        .bind(note_id)
        .fetch_optional(pool).await?;

    let Some(note) = note else { return Ok(None); };

    let permission = if note.owner_id == user_id {
        "owner"
    } else {
        let share = sqlx::query_scalar::<_, String>(
            "SELECT permission FROM note_shares WHERE note_id=$1 AND shared_with_id=$2"
        )
        .bind(note_id).bind(user_id)
        .fetch_optional(pool).await?;

        match share {
            Some(p) => Box::leak(p.into_boxed_str()), // or use an enum
            None    => return Ok(None),  // no access — return 404
        }
    };

    Ok(Some((permission, note)))
}`}</pre>
      {/if}

      <div class="callout callout-warn">
        <strong>Always return 404, not 403, when the user has no access.</strong>
        Returning 403 tells the requester the note exists. 404 reveals nothing.
      </div>

      <h3>Frontend: the contacts picker integration</h3>
      <p>
        The share modal optionally integrates with the contacts module. When contacts is
        installed, a "pick from contacts" button appears. When it's not, the button doesn't
        render. This is graceful degradation — check <code>sdk.registry.hasModule()</code>:
      </p>
      <pre>{`// ShareModal.svelte
const sdk = getSDK();
let hasContacts = $derived(sdk.registry.hasModule('module-contacts'));

function pickContact() {
  const returnEvent = 'notes:contact-picked';
  const unsub = sdk.events.on(returnEvent, (payload) => {
    shareEmail = payload.contacts[0]?.email ?? '';
    unsub();
  });
  // Emit contacts:pick — the contacts module opens its picker UI.
  sdk.events.emit('contacts:pick', { returnEvent, multiple: false });
}`}</pre>

      <h3>Notifying the recipient via SDK events</h3>
      <p>
        When a note is shared, emit <code>notes:shared</code> on the SDK event bus. Any other
        open session listening for this event (including the recipient's own tab if they're
        connected) will get a real-time notification and refresh their notes list:
      </p>
      <pre>{`async function share() {
  const updated = await api.shareNote(note.id, { shared_with_email: email, permission });
  on_update({ ...note, shares: [...note.shares, updated] });

  // Fire the event — the shell (and any subscribed module) will handle it.
  // The App.svelte root subscribes to this and calls loadNotes().
  sdk.events.emit('notes:shared', { noteId: note.id, sharedWithEmail: email });

  // Optionally push an in-shell notification.
  sdk.notifications.push({
    type: 'success',
    title: 'Note shared',
    message: \`Shared with \${email}\`,
  });
}`}</pre>
    </section>

    <!-- Provisioning endpoint -->
    <section id="provisioning">
      <h2>Provisioning endpoint</h2>
      <p>
        Every module that manages per-user data must implement two admin endpoints.
        The FuzzyPeanut provisioning service calls them when users are created or deleted
        in Authentik — ensuring your module stays in sync without manual cleanup.
      </p>

      <div class="code-block">
        <div class="code-label">Contract (same for all modules)</div>
        <pre>{`POST   /admin/provision-user
         Header: X-Provisioning-Secret: <secret>
         Body:   { "user_id": "<uid>", "email": "<email>" }
         Returns: 201 (created) | 409 (already exists)

DELETE /admin/provision-user/{user_id}
         Header: X-Provisioning-Secret: <secret>
         Returns: 204 (deleted) | 404 (already gone)`}</pre>
      </div>

      <p>
        Both responses are treated as success by the provisioning service — idempotency
        means calling them twice produces the same result.
      </p>

      <div class="lang-tabs">
        <button class="lang-tab" class:active={lang === 'python'} onclick={() => lang = 'python'}>Python</button>
        <button class="lang-tab" class:active={lang === 'rust'} onclick={() => lang = 'rust'}>Rust</button>
      </div>

      {#if lang === 'python'}
        <pre>{`import hmac

def require_provisioning(x_provisioning_secret: str = Header(alias="X-Provisioning-Secret")):
    # hmac.compare_digest prevents timing attacks.
    if not hmac.compare_digest(x_provisioning_secret, PROVISIONING_SECRET):
        raise HTTPException(403, "Invalid provisioning secret")

@app.post("/admin/provision-user", status_code=201)
async def provision_user(body: ProvisionUser, _=Depends(require_provisioning)):
    # Notes are created lazily — nothing to set up per user.
    # The 201 response satisfies the provisioning service contract.
    log.info("Provision user: %s (%s)", body.user_id, body.email)
    return {"status": "ok"}

@app.delete("/admin/provision-user/{user_id}", status_code=204)
async def deprovision_user(user_id: str, _=Depends(require_provisioning), pool=Depends(get_db)):
    async with pool.acquire() as conn:
        # Cascade deletes todos and shares automatically (ON DELETE CASCADE).
        await conn.execute("DELETE FROM notes WHERE owner_id = $1", user_id)
        # Clean up shares where this user was a recipient.
        await conn.execute("DELETE FROM note_shares WHERE shared_with_id = $1", user_id)
    log.info("Deprovisioned user: %s", user_id)`}</pre>
      {:else}
        <pre>{`// api/src/routes/admin.rs
use axum::{extract::{Path, State}, http::{HeaderMap, StatusCode}, Json};
use std::sync::Arc;
use crate::{AppState, error::AppError};

fn check_provisioning_secret(headers: &HeaderMap, secret: &str) -> Result<(), AppError> {
    let provided = headers
        .get("X-Provisioning-Secret")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");

    // Compare in constant time to prevent timing attacks.
    if !subtle::ConstantTimeEq::ct_eq(provided.as_bytes(), secret.as_bytes()).into() {
        return Err(AppError::Forbidden("Invalid provisioning secret".into()));
    }
    Ok(())
}

pub async fn provision_user(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<ProvisionUser>,
) -> Result<StatusCode, AppError> {
    check_provisioning_secret(&headers, &state.prov_secret)?;
    // Notes are lazy — nothing to create. Just acknowledge.
    tracing::info!(user_id = %body.user_id, "Provisioned user");
    Ok(StatusCode::CREATED)
}

pub async fn deprovision_user(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(user_id): Path<String>,
) -> Result<StatusCode, AppError> {
    check_provisioning_secret(&headers, &state.prov_secret)?;
    sqlx::query("DELETE FROM notes WHERE owner_id = $1")
        .bind(&user_id)
        .execute(&state.pool).await?;
    sqlx::query("DELETE FROM note_shares WHERE shared_with_id = $1")
        .bind(&user_id)
        .execute(&state.pool).await?;
    tracing::info!(user_id = %user_id, "Deprovisioned user");
    Ok(StatusCode::NO_CONTENT)
}`}</pre>
      {/if}

      <div class="callout callout-warn">
        <strong>These endpoints must be internal-only.</strong> They must NOT be exposed through
        nginx. The provisioning service reaches them over the internal Docker network directly.
        See the Docker Compose section for how to set this up.
      </div>
    </section>

    <!-- Registrar -->
    <section id="registrar">
      <h2>The registrar</h2>
      <p>
        The registrar is a small Python script that runs once on startup and POSTs your
        <code>manifest.json</code> to the shell registry. The shell polls the registry and
        updates navigation dynamically — no shell restart needed.
      </p>
      <pre>{`# registrar.py
import json, os, time, logging, httpx

REGISTRY_URL = os.environ.get("REGISTRY_URL", "http://shell-registry:3100")
MODULE_URL   = os.environ.get("MODULE_URL",   "http://fpnotes-ui:80")

with open("manifest.json") as f:
    manifest = json.load(f)

# Override remoteEntry with the runtime URL so the shell knows where to fetch it.
manifest["remoteEntry"] = f"{MODULE_URL}/remoteEntry.js"

for attempt in range(10):
    try:
        resp = httpx.post(f"{REGISTRY_URL}/register", json=manifest, timeout=5.0)
        resp.raise_for_status()
        print(f"Registered {manifest['id']} with shell registry")
        break
    except Exception as exc:
        print(f"Attempt {attempt+1}/10 failed: {exc}")
        time.sleep(3.0)`}</pre>
      <p>
        The shell stores registrations in Redis with a TTL. If your module restarts, the
        registrar re-registers automatically. Stale registrations expire on their own.
      </p>
    </section>

    <!-- Docker Compose -->
    <section id="compose">
      <h2>Docker Compose</h2>
      <p>
        Your module ships as a self-contained <code>docker-compose.yml</code>. Users add it
        alongside their existing FuzzyPeanut stack with <code>-f</code>.
      </p>
      <pre>{`# docker-compose.yml (abbreviated — see full file in the repo)
name: fpnotes

services:
  fpnotes-ui:
    build:
      context: ..              # Repo root — Dockerfile needs ../sdk
      dockerfile: module-fpnotes/Dockerfile
    ports:
      - "\${FPNOTES_UI_PORT:-4001}:80"
    networks: [fpnotes-net, fuzzypeanut_default]

  fpnotes-api:
    build: ./api
    ports:
      - "\${FPNOTES_API_PORT:-4002}:8080"
    environment:
      DATABASE_URL: postgresql://notes:\${FPNOTES_DB_PASSWORD}@fpnotes-db:5432/notes
      JWKS_URL: "\${JWKS_URL}"
      PROVISIONING_SECRET: "\${PROVISIONING_SECRET}"
    depends_on:
      fpnotes-db: { condition: service_healthy }
    networks: [fpnotes-net, fuzzypeanut_default]

  fpnotes-db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: notes
      POSTGRES_USER: notes
      POSTGRES_PASSWORD: "\${FPNOTES_DB_PASSWORD}"
    volumes: [fpnotes-db-data:/var/lib/postgresql/data]
    # ← No ports! Database is internal only.
    networks: [fpnotes-net]

  fpnotes-registrar:
    image: python:3.12-slim
    command: sh -c "pip install httpx -q && python registrar.py"
    environment:
      REGISTRY_URL: http://shell-registry:3100
      MODULE_URL: http://fpnotes-ui:80
    networks: [fpnotes-net, fuzzypeanut_default]

volumes:
  fpnotes-db-data:

networks:
  fpnotes-net:
    driver: bridge
  fuzzypeanut_default:
    external: true    # Already exists — created by the main stack`}</pre>

      <p>The key networking rule:</p>
      <ul class="doc-list">
        <li><code>fpnotes-db</code> is on <code>fpnotes-net</code> only — no host port, unreachable from outside Docker.</li>
        <li><code>fpnotes-api</code> is on both networks — the browser reaches it on <code>FPNOTES_API_PORT</code>, and the provisioning service reaches it internally on <code>fuzzypeanut_default</code>.</li>
        <li><code>fpnotes-registrar</code> is on <code>fuzzypeanut_default</code> so it can reach <code>shell-registry:3100</code>.</li>
      </ul>
    </section>

    <!-- Port management -->
    <section id="ports">
      <h2>Port management</h2>
      <p>
        If every module hardcoded a port, two community modules would eventually collide.
        The solution is simple: <strong>never hardcode host ports</strong>.
      </p>

      <div class="port-table">
        <table>
          <thead><tr><th>Range</th><th>Reserved for</th></tr></thead>
          <tbody>
            <tr><td><code>3001–3099</code></td><td>First-party FuzzyPeanut modules (mail, contacts, calendar, files, etc.)</td></tr>
            <tr><td><code>3100</code></td><td>Shell registry</td></tr>
            <tr><td><code>3400</code></td><td>Audit service</td></tr>
            <tr><td><code>4000–4999</code></td><td>Third-party modules — pick a default, but always let users override via env var</td></tr>
          </tbody>
        </table>
      </div>

      <p>
        In your <code>docker-compose.yml</code>, always use an env var with a default:
      </p>
      <pre>{`ports:
  - "\${FPNOTES_UI_PORT:-4001}:80"   # Override by setting FPNOTES_UI_PORT in .env`}</pre>

      <p>
        Two modules with the same default port? The user sets one of them in their <code>.env</code>.
        Conflict resolved in one line.
      </p>
    </section>

    <!-- Test checklist -->
    <section id="done">
      <h2>Test checklist</h2>
      <p>Before shipping, run through this end-to-end:</p>

      <ol class="checklist">
        <li>
          <strong>Stack is up.</strong>
          <code>docker compose -f ../deploy/docker-compose.dev.yml -f docker-compose.yml up -d</code>
        </li>
        <li>
          <strong>Module registers.</strong> Shell nav shows "Notes" within a few seconds of startup.
          Check: <code>curl http://localhost:3100/modules | jq '.[].id'</code>
        </li>
        <li>
          <strong>Auth works.</strong> Navigate to <code>/notes</code> in the shell. You should see the
          empty notes state, not an auth error.
        </li>
        <li>
          <strong>CRUD works.</strong> Create a note, edit it, pin it, archive it, delete it.
        </li>
        <li>
          <strong>Todos work.</strong> Add a checklist item, check it off, delete it.
        </li>
        <li>
          <strong>Share works.</strong> Share a note with a second user. Log in as that user — the note
          should appear in their list with the correct permission.
        </li>
        <li>
          <strong>SDK notification works.</strong> When user A shares a note with user B (both have the
          shell open), user B's notes list updates in real time.
        </li>
        <li>
          <strong>Provisioning works.</strong> Delete the user in Authentik. Their notes should be
          removed from the database.
          Check: <code>curl -X DELETE http://fpnotes-api:8080/admin/provision-user/&lt;uid&gt; -H "X-Provisioning-Secret: ..."</code>
        </li>
        <li>
          <strong>Admin endpoints are internal-only.</strong> Confirm <code>/admin/provision-user</code>
          is NOT reachable through your public nginx proxy.
        </li>
        <li>
          <strong>Contacts integration (optional).</strong> If module-contacts is running, the "pick
          from contacts" button appears in the share modal.
        </li>
      </ol>

      <div class="callout callout-success">
        <strong>All checked?</strong> Push your repo, tag a release, and share it with the community.
        Add it to the FuzzyPeanut module registry so others can find it.
      </div>
    </section>

  </div>
</div>

<style>
  .guide-layout {
    display: flex;
    gap: 56px;
    padding-top: 48px;
    padding-bottom: 80px;
    align-items: flex-start;
  }

  /* ── Sidebar ──────────────────────────────────────────────────────────────── */
  .guide-sidebar {
    position: sticky;
    top: calc(var(--nav-h) + 24px);
    max-height: calc(100vh - var(--nav-h) - 48px);
    overflow-y: auto;
    width: 180px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    scrollbar-width: thin;
    scrollbar-color: var(--border) transparent;
  }

  .guide-sidebar .sidebar-label {
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: var(--text-faint);
    padding: 0 12px;
    margin-bottom: 6px;
  }

  .guide-sidebar a {
    font-size: 0.85rem;
    color: var(--text-muted);
    padding: 5px 12px;
    border-radius: var(--radius-sm);
    transition: all 0.15s;
    text-decoration: none;
  }

  .guide-sidebar a:hover { color: var(--text); background: var(--surface-warm); }

  /* ── Content ──────────────────────────────────────────────────────────────── */
  .guide-content {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 64px;
  }

  .guide-content section {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .guide-hero { margin-bottom: 8px; }
  .guide-hero h1 { font-size: clamp(1.6rem, 3.5vw, 2.2rem); margin-bottom: 12px; }

  .lead { font-size: 1rem; color: var(--text-muted); line-height: 1.75; }
  .lead a { color: var(--primary); text-decoration: underline; }
  .lead strong { color: var(--text); }

  .guide-content h2 {
    font-size: 1.4rem;
    padding-bottom: 12px;
    border-bottom: 2px solid var(--border);
    margin-bottom: 4px;
  }

  .guide-content h3 { font-size: 1rem; font-weight: 700; margin-top: 8px; }

  .guide-content p { font-size: 0.9rem; color: var(--text-muted); line-height: 1.7; }
  .guide-content p code {
    background: var(--border);
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.82rem;
    color: var(--text);
  }

  .guide-content pre {
    font-size: 0.8rem;
    border: 1px solid rgba(255,255,255,0.06);
  }

  .guide-content a { color: var(--primary); text-decoration: underline; }

  /* ── Tag ──────────────────────────────────────────────────────────────────── */
  .tag-dev {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    background: rgba(219,39,119,0.12);
    color: #DB2777;
    margin-bottom: 16px;
  }

  /* ── Feature chips ────────────────────────────────────────────────────────── */
  .feature-chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip {
    font-size: 0.78rem;
    font-family: monospace;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 4px 10px;
    color: var(--primary-dark);
  }

  /* ── Language tabs ────────────────────────────────────────────────────────── */
  .lang-tabs-global, .lang-tabs {
    display: flex;
    gap: 4px;
  }

  .lang-tabs-global { margin-top: 4px; }
  .lang-tabs { margin-top: 4px; margin-bottom: 4px; }

  .lang-tab {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 16px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--bg);
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    color: var(--text-muted);
    transition: all 0.15s;
  }

  .lang-tab:hover { border-color: var(--primary); color: var(--text); }
  .lang-tab.active { background: var(--primary); border-color: var(--primary); color: #fff; }

  /* ── Explainer list ───────────────────────────────────────────────────────── */
  .explainer-list { display: flex; flex-direction: column; gap: 10px; }
  .explainer-row {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    padding: 10px 14px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    font-size: 0.875rem;
  }
  .explainer-row code.key {
    white-space: nowrap;
    font-weight: 700;
    min-width: 140px;
    color: var(--primary-dark);
    background: var(--primary-light);
    padding: 2px 8px;
    border-radius: 4px;
  }
  .explainer-row span { color: var(--text-muted); line-height: 1.6; }
  .explainer-row em { color: var(--text-faint); }

  /* ── Code block with label ────────────────────────────────────────────────── */
  .code-block { display: flex; flex-direction: column; gap: 8px; }
  .code-label {
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  /* ── Callouts ─────────────────────────────────────────────────────────────── */
  .callout {
    padding: 14px 18px;
    border-radius: var(--radius-sm);
    font-size: 0.88rem;
    line-height: 1.65;
    border-left: 4px solid;
  }
  .callout strong { display: block; margin-bottom: 4px; }
  .callout code { background: rgba(0,0,0,0.08); padding: 1px 5px; border-radius: 3px; font-size: 0.8rem; }
  .callout-info  { background: var(--primary-light, #ede9fe); border-color: var(--primary, #7c3aed); color: #3b1f7a; }
  .callout-warn  { background: var(--accent-light, #fef3c7); border-color: var(--accent, #d97706); color: #92400e; }
  .callout-success { background: #d1fae5; border-color: #10b981; color: #065f46; }

  /* ── Doc list ─────────────────────────────────────────────────────────────── */
  .doc-list {
    padding-left: 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .doc-list li { font-size: 0.9rem; color: var(--text-muted); line-height: 1.6; }
  .doc-list strong { color: var(--text); }
  .doc-list code { background: var(--border); padding: 1px 5px; border-radius: 4px; font-size: 0.8rem; }
  .doc-list a { color: var(--primary); text-decoration: underline; }

  /* ── Port table ───────────────────────────────────────────────────────────── */
  .port-table { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; }
  th, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.87rem; }
  th { font-weight: 700; color: var(--text-muted); font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.06em; }
  td code { background: var(--border); padding: 2px 5px; border-radius: 4px; font-size: 0.8rem; }

  /* ── Checklist ────────────────────────────────────────────────────────────── */
  .checklist {
    padding-left: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    counter-reset: checklist;
  }
  .checklist li {
    font-size: 0.9rem;
    color: var(--text-muted);
    line-height: 1.6;
  }
  .checklist strong { color: var(--text); display: block; margin-bottom: 2px; }
  .checklist code { background: var(--border); padding: 2px 6px; border-radius: 4px; font-size: 0.8rem; color: var(--text); }

  /* ── Responsive ───────────────────────────────────────────────────────────── */
  @media (max-width: 900px) {
    .guide-layout { flex-direction: column; gap: 32px; }
    .guide-sidebar {
      position: static;
      width: 100%;
      max-height: none;
      overflow-y: visible;
      display: flex;
      flex-direction: row;
      flex-wrap: wrap;
      gap: 4px;
    }
    .guide-sidebar .sidebar-label { width: 100%; }
  }
</style>
