<script lang="ts">
  import { slide } from 'svelte/transition';

  const groups = [
    {
      id: 'gs', label: 'Getting Started',
      links: [
        { href: '/get-started',              label: 'Quick Start' },
        { href: '/get-started#prerequisites', label: 'Prerequisites' },
        { href: '/get-started#dns',           label: 'DNS & TLS' },
        { href: '/get-started#authentik',     label: 'Authentik Setup' },
      ],
    },
    {
      id: 'arch', label: 'Architecture',
      links: [
        { href: '/docs#architecture', label: 'Overview' },
        { href: '/docs#shell',        label: 'Shell & Registry' },
        { href: '/docs#auth',         label: 'Auth & Identity' },
        { href: '/docs#provisioning', label: 'Provisioning' },
      ],
    },
    {
      id: 'modules', label: 'Modules',
      links: [
        { href: '/user-management',       label: 'User Management' },
        { href: '/email',                 label: 'Email' },
        { href: '/contacts',              label: 'Contacts' },
        { href: '/calendar',              label: 'Calendar' },
        { href: '/files-office',          label: 'Files & Office' },
        { href: '/developers',            label: 'SDK & Custom Modules' },
        { href: '/docs/install-modules',  label: 'Installing Modules' },
      ],
    },
    {
      id: 'dev', label: 'Developers',
      links: [
        { href: '/developers',                    label: 'SDK Overview' },
        { href: '/developers/build-a-module',     label: 'Build your first module' },
      ],
    },
    {
      id: 'deploy', label: 'Deployment',
      links: [
        { href: '/deploy',              label: 'Overview' },
        { href: '/get-started',         label: 'Docker Compose' },
        { href: '/deploy/gcp-vm',       label: 'GCP (VM)' },
        { href: '/deploy/aws-vm',       label: 'AWS (EC2)' },
        { href: '/deploy/do-droplet',   label: 'DigitalOcean (Droplet)' },
        { href: '/deploy/linode-vm',    label: 'Linode (VM)' },
        { href: '/deploy/kubernetes',   label: 'Kubernetes' },
        { href: '/deploy/gcp',          label: 'GKE (Google)' },
        { href: '/deploy/aws',          label: 'EKS (AWS)' },
        { href: '/deploy/digitalocean', label: 'DOKS (DigitalOcean)' },
        { href: '/deploy/linode',       label: 'LKE (Linode)' },
      ],
    },
    {
      id: 'ops', label: 'Operations',
      links: [
        { href: '/docs#security',  label: 'Security Hardening' },
        { href: '/docs#backup',    label: 'Backups' },
        { href: '/docs#upgrades',  label: 'Upgrades' },
        { href: '/docs#monitoring',label: 'Monitoring' },
      ],
    },
    {
      id: 'ref', label: 'Reference',
      links: [
        { href: '/docs#env', label: 'Environment Variables' },
        { href: '/docs#api', label: 'API Reference' },
        { href: '/docs#sdk', label: 'SDK Reference' },
      ],
    },
  ];

  let open = $state<Record<string, boolean>>({
    gs: true, arch: true, modules: true, dev: true, deploy: true, ops: false, ref: false,
  });
</script>

<svelte:head>
  <title>Documentation — FuzzyPeanut</title>
  <meta name="description" content="Full documentation for FuzzyPeanut — architecture, configuration, security, module development, and API reference." />
</svelte:head>

<section class="docs-hero">
  <div class="container">
    <div class="tag tag-primary" style="margin-bottom: 16px;">Documentation</div>
    <h1>Documentation</h1>
    <p>Everything you need to deploy, configure, secure, and extend FuzzyPeanut.</p>
  </div>
</section>

<div class="docs-layout container">
  <nav class="docs-sidebar">
    {#each groups as group}
      <div class="sidebar-group">
        <button
          class="sidebar-toggle"
          onclick={() => open[group.id] = !open[group.id]}
          aria-expanded={open[group.id]}
        >
          <span class="sidebar-label">{group.label}</span>
          <svg
            class="chevron"
            class:rotated={open[group.id]}
            width="14" height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M6 9l6 6 6-6"/>
          </svg>
        </button>
        {#if open[group.id]}
          <div class="sidebar-links" transition:slide={{ duration: 150 }}>
            {#each group.links as link}
              <a href={link.href}>{link.label}</a>
            {/each}
          </div>
        {/if}
      </div>
    {/each}
  </nav>

  <div class="docs-content">

    <section id="architecture">
      <h2>Architecture Overview</h2>
      <p>FuzzyPeanut is a <strong>host + plugin ecosystem</strong>. The shell is a SvelteKit SPA that loads independent modules dynamically. Modules self-register with the shell registry on startup — the shell discovers them without any manual configuration.</p>

      <div class="arch-diagram">
        <div class="arch-row">
          <div class="arch-box arch-shell">Shell (SvelteKit SPA)<br/><span>Module registry · Global nav · Theme</span></div>
        </div>
        <div class="arch-row arch-row-mid">
          <div class="arch-box arch-sdk">@fuzzypeanut/sdk<br/><span>auth · events · navigate · notifications</span></div>
        </div>
        <div class="arch-row arch-row-modules">
          <div class="arch-box arch-module">mail</div>
          <div class="arch-box arch-module">calendar</div>
          <div class="arch-box arch-module">files</div>
          <div class="arch-box arch-module">office</div>
          <div class="arch-box arch-module">media</div>
          <div class="arch-box arch-module arch-custom">your module</div>
        </div>
        <div class="arch-row">
          <div class="arch-box arch-auth">Authentik (OIDC identity provider)</div>
        </div>
      </div>

      <ul class="doc-list">
        <li><strong>No module depends on another.</strong> Cross-module features degrade gracefully if the other module is absent.</li>
        <li><strong>The SDK is the only interface.</strong> Modules import from <code>@fuzzypeanut/sdk</code> only — never from each other.</li>
        <li><strong>Each module validates tokens independently</strong> against Authentik's JWKS endpoint. There's no internal trust chain.</li>
        <li><strong>PostgreSQL per service</strong> — no shared database. Each module owns its schema.</li>
      </ul>
    </section>

    <section id="shell">
      <h2>Shell &amp; Registry</h2>
      <p>The shell runs as a static SvelteKit SPA served by nginx. A lightweight Python FastAPI service (<code>registry</code>) maintains the list of active modules.</p>
      <p>When a module starts, its <code>registrar.py</code> POSTs its <code>manifest.json</code> to <code>http://shell-registry:3100/register</code>. The shell polls the registry and updates navigation dynamically.</p>
      <p>The registry stores registrations in Redis with a TTL. Modules must re-register on restart. Stale registrations expire automatically.</p>
    </section>

    <section id="auth">
      <h2>Auth &amp; Identity</h2>
      <p>All authentication flows through <a href="https://goauthentik.io" target="_blank" rel="noopener">Authentik</a>. The shell uses the OIDC Authorization Code + PKCE flow. The access token is stored in memory (not localStorage) and passed to module backends as a Bearer token.</p>

      <div class="callout callout-warn">
        <strong>Groups claim required.</strong> All module backends gate admin access on the <code>groups</code> claim in the OIDC token. Verify it's present before deploying any module:<br/>
        <code>curl -s https://auth.yourdomain.com/application/o/userinfo/ -H "Authorization: Bearer &lt;token&gt;" | jq .groups</code>
      </div>

      <p>The JWKS endpoint for token validation is at:</p>
      <pre>/application/o/fuzzypeanut/jwks/</pre>
      <p>All <code>JWKS_URL</code> environment variables in module docker-compose files use this path. <strong>Do not use <code>/.well-known/jwks.json</code></strong> — it returns 404 for application-scoped providers.</p>
    </section>

    <section id="provisioning">
      <h2>Provisioning</h2>
      <p>The provisioning service lives in <code>auth/provisioning/</code>. It receives Authentik webhook events (<code>user_created</code>, <code>user_deleted</code>, <code>user_updated</code>) and dispatches to each module's admin endpoint.</p>

      <h3>Module provisioning endpoint contract</h3>
      <div class="code-block">
        <pre><span class="comment"># Create user resources</span>
POST /admin/provision-user
  Header: X-Provisioning-Secret: &lt;secret&gt;
  Body: {`{ "user_id": "<uid>", "email": "<email>" }`}
  Returns: 201 (created) | 409 (already exists)

<span class="comment"># Remove user resources</span>
DELETE /admin/provision-user/{`{user_id}`}
  Header: X-Provisioning-Secret: &lt;secret&gt;
  Returns: 204 (deleted) | 404 (already gone)</pre>
      </div>
      <p>All provisioning endpoints are idempotent and internal-only. They must not be exposed through nginx.</p>
    </section>

    <section id="security">
      <h2>Security Hardening</h2>
      <ul class="doc-list">
        <li>Generate all secrets with <code>openssl rand -hex 32</code>. Never hardcode secrets.</li>
        <li>Webhook endpoints (<code>/webhook</code>) must be internal-only — not exposed through nginx.</li>
        <li>Module admin endpoints (<code>/admin/provision-user</code>) must be internal-only.</li>
        <li>HMAC <code>compare_digest</code> is used for all constant-time token comparisons.</li>
        <li>All database credentials are in environment variables only.</li>
        <li>Authentik blueprint redirect URIs use <code>matching_mode: strict</code>.</li>
        <li>Blueprints are idempotent — safe to re-apply after any configuration change.</li>
      </ul>
    </section>

    <section id="backup">
      <h2>Backups</h2>
      <p>Each service owns its data. Back up the following:</p>
      <div class="backup-table">
        <table>
          <thead><tr><th>Service</th><th>What to back up</th><th>Method</th></tr></thead>
          <tbody>
            <tr><td>Authentik</td><td>PostgreSQL database</td><td><code>pg_dump</code></td></tr>
            <tr><td>Shell registry</td><td>PostgreSQL database</td><td><code>pg_dump</code></td></tr>
            <tr><td>Files-api</td><td>PostgreSQL + S3 object store volume</td><td><code>pg_dump</code> + volume snapshot</td></tr>
            <tr><td>Mail (Stalwart)</td><td>Mail data volume + Stalwart config</td><td>Volume backup</td></tr>
            <tr><td>Calendar (Radicale)</td><td>Radicale data volume + calendar-api PostgreSQL</td><td>Volume backup + <code>pg_dump</code></td></tr>
            <tr><td>Audit service</td><td>PostgreSQL database</td><td><code>pg_dump</code></td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section id="env">
      <h2>Environment Variables Reference</h2>
      <p>All configuration is in <code>deploy/.env</code>. Key variables:</p>
      <div class="backup-table">
        <table>
          <thead><tr><th>Variable</th><th>Required</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td><code>DOMAIN</code></td><td>Yes</td><td>Base domain for the stack</td></tr>
            <tr><td><code>AUTHENTIK_SECRET_KEY</code></td><td>Yes</td><td><code>openssl rand -hex 32</code></td></tr>
            <tr><td><code>AUTHENTIK_BOOTSTRAP_PASSWORD</code></td><td>Yes</td><td>Initial akadmin password</td></tr>
            <tr><td><code>PROVISIONING_SECRET</code></td><td>Yes</td><td>Shared secret for module admin endpoints</td></tr>
            <tr><td><code>JWKS_URL</code></td><td>Yes</td><td><code>https://auth.$DOMAIN/application/o/fuzzypeanut/jwks/</code></td></tr>
            <tr><td><code>AUDIT_ADMIN_GROUPS</code></td><td>No</td><td>Comma-separated groups with audit admin access</td></tr>
            <tr><td><code>S3_PROVISION_BUCKETS</code></td><td>No</td><td>Comma-separated S3 buckets to auto-create</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section id="sdk">
      <h2>SDK Reference</h2>
      <p>The <code>@fuzzypeanut/sdk</code> package exports the following top-level APIs. Call <code>getSDK()</code> in your module entry point to access them.</p>
      <div class="sdk-grid">
        <div class="sdk-card">
          <h4><code>sdk.auth</code></h4>
          <p><code>getSession()</code> → <code>&#123; user, groups, token &#125;</code><br/>
          <code>onSessionChange(cb)</code> — subscribe to auth state</p>
        </div>
        <div class="sdk-card">
          <h4><code>sdk.events</code></h4>
          <p><code>emit(name, payload)</code> — fire an event on the bus<br/>
          <code>on(name, handler)</code> — subscribe to an event<br/>
          <code>off(name, handler)</code> — unsubscribe</p>
        </div>
        <div class="sdk-card">
          <h4><code>sdk.navigate</code></h4>
          <p><code>to(path)</code> — navigate within the shell<br/>
          <code>toModule(id, path)</code> — navigate to a specific module route</p>
        </div>
        <div class="sdk-card">
          <h4><code>sdk.notifications</code></h4>
          <p><code>show(&#123; message, type, duration &#125;)</code><br/>
          Types: <code>"info"</code> | <code>"success"</code> | <code>"warning"</code> | <code>"error"</code></p>
        </div>
        <div class="sdk-card">
          <h4><code>sdk.theme</code></h4>
          <p><code>get()</code> → <code>"light" | "dark"</code><br/>
          <code>onChange(cb)</code> — subscribe to theme changes</p>
        </div>
        <div class="sdk-card">
          <h4><code>sdk.audit</code></h4>
          <p><code>log(event)</code> — fire-and-forget audit event<br/>
          Requires <code>VITE_AUDIT_ENDPOINT</code> to be configured.</p>
        </div>
      </div>
    </section>

    <section id="upgrades">
      <h2>Upgrades</h2>
      <p>FuzzyPeanut follows semantic versioning. Minor and patch releases are always backward-compatible. Major releases may require migration steps which are documented in the GitHub release notes.</p>
      <pre>{`# Pull latest images
docker compose pull

# Restart with new images (runs migrations automatically)
docker compose up -d`}</pre>
      <p>Database migrations run automatically on container startup via embedded <code>sqlx::migrate!()</code> calls in Rust services and Alembic in Python services. Always take a database backup before upgrading across major versions.</p>
    </section>

    <section id="monitoring">
      <h2>Monitoring</h2>
      <p>All services log to stdout in structured format, compatible with any Docker log aggregator (Loki, Datadog, CloudWatch, etc.).</p>
      <ul class="doc-list">
        <li>Python services log at <code>INFO</code> for normal events, <code>WARNING</code> for advisory failures, <code>ERROR</code> for persistent failures.</li>
        <li>Rust services use <code>tracing</code> with JSON output in production.</li>
        <li>The audit service provides a queryable event log for security and compliance monitoring — see <code>GET /audit/events</code>.</li>
        <li>Health check endpoints are available at <code>/health</code> on each service.</li>
      </ul>
    </section>

    <section id="api">
      <h2>API Reference</h2>
      <p>Each service exposes a REST API. All endpoints require a valid OIDC Bearer token unless noted otherwise.</p>
      <div class="backup-table">
        <table>
          <thead><tr><th>Service</th><th>Base URL</th><th>OpenAPI</th></tr></thead>
          <tbody>
            <tr><td>Shell registry</td><td><code>:3100</code></td><td><code>/docs</code></td></tr>
            <tr><td>Files API</td><td><code>:3007</code></td><td><code>/docs</code></td></tr>
            <tr><td>Calendar API</td><td><code>:3005</code></td><td><code>/docs</code></td></tr>
            <tr><td>Contacts API</td><td><code>:3003</code></td><td><code>/docs</code></td></tr>
            <tr><td>Media API</td><td><code>:3009</code></td><td><code>/docs</code></td></tr>
            <tr><td>Office API</td><td><code>:3011</code></td><td><code>/docs</code></td></tr>
            <tr><td>Audit service</td><td><code>:3400</code></td><td><code>/docs</code></td></tr>
            <tr><td>Provisioning</td><td>Internal only</td><td>—</td></tr>
          </tbody>
        </table>
      </div>
      <p>The FastAPI services automatically generate OpenAPI documentation at <code>/docs</code> (Swagger UI) and <code>/redoc</code>. Rust/axum services expose OpenAPI via <code>utoipa</code> when enabled.</p>
    </section>

  </div>
</div>

<style>
  .docs-hero {
    background: var(--hero-bg);
    padding: 72px 0 60px;
  }
  .docs-hero h1 { font-size: clamp(1.8rem, 4vw, 2.8rem); color: #fff; margin-bottom: 16px; }
  .docs-hero p { font-size: 1.05rem; color: rgba(255,255,255,0.6); max-width: 540px; }

  .docs-layout {
    display: flex;
    gap: 56px;
    padding-top: 56px;
    padding-bottom: 80px;
    align-items: flex-start;
  }

  .docs-sidebar {
    position: sticky;
    top: calc(var(--nav-h) + 24px);
    max-height: calc(100vh - var(--nav-h) - 48px);
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--border) transparent;
    width: 200px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .sidebar-group { display: flex; flex-direction: column; gap: 0; }

  .sidebar-toggle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 6px 10px 6px 0;
    background: none;
    border: none;
    cursor: pointer;
    border-radius: var(--radius-sm);
    transition: background 0.15s;
    gap: 8px;
  }
  .sidebar-toggle:hover { background: var(--surface-warm); }

  .chevron {
    flex-shrink: 0;
    color: var(--text-faint);
    transition: transform 0.2s ease;
  }
  .chevron.rotated { transform: rotate(180deg); }

  .sidebar-links {
    display: flex;
    flex-direction: column;
    gap: 1px;
    padding-bottom: 8px;
    overflow: hidden;
  }

  .sidebar-label {
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: var(--text-faint);
    padding: 0 2px;
  }
  .docs-sidebar a {
    font-size: 0.875rem;
    color: var(--text-muted);
    padding: 5px 12px;
    border-radius: var(--radius-sm);
    transition: all 0.15s;
  }
  .docs-sidebar a:hover { color: var(--text); background: var(--surface-warm); }

  .docs-content {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 64px;
  }
  .docs-content section { display: flex; flex-direction: column; gap: 16px; }
  .docs-content h2 {
    font-size: 1.5rem;
    padding-bottom: 14px;
    border-bottom: 2px solid var(--border);
    margin-bottom: 4px;
  }
  .docs-content h3 { font-size: 1.05rem; margin-top: 8px; }
  .docs-content p { font-size: 0.93rem; color: var(--text-muted); line-height: 1.7; }
  .docs-content p code {
    background: var(--border);
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.82rem;
    color: var(--text);
  }
  .docs-content a { color: var(--primary); text-decoration: underline; }
  .docs-content pre {
    font-size: 0.82rem;
    border: 1px solid rgba(255,255,255,0.06);
  }

  .arch-diagram {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 8px 0;
  }
  .arch-row { display: flex; gap: 8px; justify-content: center; }
  .arch-row-mid { justify-content: center; }
  .arch-row-modules { flex-wrap: wrap; }
  .arch-box {
    padding: 12px 16px;
    border-radius: var(--radius-sm);
    font-size: 0.82rem;
    font-weight: 600;
    text-align: center;
    border: 1px solid var(--border);
  }
  .arch-box span { display: block; font-weight: 400; font-size: 0.75rem; color: var(--text-muted); margin-top: 2px; }
  .arch-shell { background: #0f1e2e; color: #fff; border-color: #334155; width: 100%; }
  .arch-sdk { background: var(--primary-light); color: var(--primary-dark); border-color: var(--primary); width: 380px; }
  .arch-module { background: var(--bg); min-width: 80px; flex: 1; }
  .arch-custom { border-style: dashed; color: var(--text-muted); }
  .arch-auth { background: var(--accent-light); color: #92400E; border-color: var(--accent); width: 100%; }

  .doc-list {
    padding-left: 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .doc-list li { font-size: 0.9rem; color: var(--text-muted); }
  .doc-list strong { color: var(--text); }
  .doc-list code { background: var(--border); padding: 1px 5px; border-radius: 4px; font-size: 0.8rem; }

  .callout {
    padding: 14px 18px;
    border-radius: var(--radius-sm);
    font-size: 0.88rem;
    line-height: 1.65;
    border-left: 4px solid;
  }
  .callout strong { display: block; margin-bottom: 4px; }
  .callout code { background: rgba(0,0,0,0.08); padding: 1px 5px; border-radius: 3px; font-size: 0.8rem; }
  .callout-warn { background: var(--accent-light); border-color: var(--accent); color: #92400E; }

  .code-block pre { margin-top: 8px; }

  .backup-table { overflow-x: auto; margin-top: 8px; }
  table { border-collapse: collapse; width: 100%; }
  th, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.87rem; }
  th { font-weight: 700; color: var(--text-muted); font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.06em; }
  td code { background: var(--border); padding: 2px 5px; border-radius: 4px; font-size: 0.8rem; }

  .sdk-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 16px;
  }
  .sdk-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 20px;
  }
  .sdk-card h4 { font-size: 0.9rem; margin-bottom: 8px; color: var(--primary-dark); }
  .sdk-card p { font-size: 0.82rem; color: var(--text-muted); line-height: 1.7; }
  .sdk-card code { background: var(--border); padding: 1px 5px; border-radius: 3px; font-size: 0.78rem; }

  @media (max-width: 900px) {
    .docs-layout { flex-direction: column; gap: 32px; }
    .docs-sidebar {
      position: static;
      width: 100%;
      max-height: none;
      overflow-y: visible;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 4px;
    }
  }
</style>
