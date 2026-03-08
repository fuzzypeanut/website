<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Installing Modules — FuzzyPeanut</title>
  <meta name="description" content="How to install, enable, and remove FuzzyPeanut modules. Add Email, Calendar, Files, Office, or custom third-party modules to your deployment." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Docs', href: '/docs' }, { label: 'Installing Modules' }]} />

<section class="page-hero">
  <div class="container">
    <div class="page-icon">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
        <polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag">Modules</div>
      <h1>Installing Modules</h1>
      <p>FuzzyPeanut modules are independent Docker Compose stacks. Install the ones your team needs — each module is optional and can be added or removed at any time without affecting the rest of the platform.</p>
    </div>
  </div>
</section>

<div class="guide-layout container">

  <nav class="guide-nav">
    <div class="sidebar-label">On this page</div>
    <a href="#how-modules-work">How modules work</a>
    <a href="#built-in">Built-in modules</a>
    <a href="#install">Installing a module</a>
    <a href="#verify">Verifying installation</a>
    <a href="#configure">Configuration</a>
    <a href="#disable">Disabling a module</a>
    <a href="#third-party">Third-party modules</a>
    <a href="#build-your-own">Build your own</a>
  </nav>

  <article class="guide-content">

    <section id="how-modules-work">
      <h2>How modules work</h2>
      <p>Each module is a fully self-contained Docker Compose stack. When a module starts, its <code>registrar.py</code> service POSTs a <code>manifest.json</code> to the shell registry. The shell picks up the new module automatically — no config file changes required.</p>
      <ul>
        <li><strong>Shell</strong> discovers modules by polling the registry (<code>http://shell-registry:3100</code>)</li>
        <li><strong>Navigation</strong> updates in real time — the module's nav entry appears as soon as it registers</li>
        <li><strong>Auth</strong> flows transparently — the shell passes the OIDC token to each module; users don't log in again</li>
        <li><strong>No module depends on another</strong> — each module works independently; cross-module features degrade gracefully if the other module is absent</li>
      </ul>
    </section>

    <section id="built-in">
      <h2>Built-in modules</h2>
      <p>These modules are maintained by the FuzzyPeanut project and available in the official repository:</p>
      <table>
        <thead>
          <tr><th>Module</th><th>What it provides</th><th>Compose file</th></tr>
        </thead>
        <tbody>
          <tr><td><a href="/email">Email</a></td><td>SMTP/IMAP/JMAP mail server (Stalwart) + webmail</td><td><code>module-mail/docker-compose.yml</code></td></tr>
          <tr><td><a href="/contacts">Contacts</a></td><td>CardDAV contact sync + CRM notes</td><td><code>module-contacts/docker-compose.yml</code></td></tr>
          <tr><td><a href="/calendar">Calendar</a></td><td>CalDAV calendar server + shared team calendars</td><td><code>module-calendar/docker-compose.yml</code></td></tr>
          <tr><td><a href="/files-office">Files</a></td><td>File storage + S3-compatible API</td><td><code>module-files/docker-compose.yml</code></td></tr>
          <tr><td><a href="/files-office">Office</a></td><td>Online document editing (OnlyOffice) + WOPI host</td><td><code>module-office/docker-compose.yml</code></td></tr>
          <tr><td>Media</td><td>Photo/video library (Immich proxy)</td><td><code>module-media/docker-compose.yml</code></td></tr>
        </tbody>
      </table>
    </section>

    <section id="install">
      <h2>Installing a module</h2>
      <p>Each module has its own <code>docker-compose.yml</code>. Clone the module repository alongside your base FuzzyPeanut install, copy and configure its <code>.env</code> fragment, then start it.</p>
      <p>Example: installing the Calendar module.</p>
      <pre>{`# 1. Clone the module into your FuzzyPeanut directory
cd /opt/fuzzypeanut
git clone https://github.com/fuzzypeanut/module-calendar.git

# 2. Copy the example env fragment
cp module-calendar/.env.example module-calendar/.env

# 3. Edit the env file — at minimum set DOMAIN, POSTGRES_HOST, and PROVISIONING_SECRET
nano module-calendar/.env

# 4. Start the module (it joins the shared Docker network automatically)
docker compose -f module-calendar/docker-compose.yml up -d

# 5. Check that all containers are healthy
docker compose -f module-calendar/docker-compose.yml ps`}</pre>
      <p>The module will register itself with the shell within a few seconds of starting. Refresh the browser — the Calendar entry appears in the navigation bar automatically.</p>
    </section>

    <section id="verify">
      <h2>Verifying installation</h2>
      <p>After starting a module, confirm it has registered successfully:</p>
      <pre>{`# Check the shell registry — lists all active modules
curl -s http://localhost:3100/modules | jq '.[].id'

# Example output:
# "fuzzypeanut-mail"
# "fuzzypeanut-calendar"
# "fuzzypeanut-files"`}</pre>
      <p>Each module also exposes a <code>/health</code> endpoint you can poll:</p>
      <pre>{`# Calendar API health check
curl -s http://localhost:3005/health

# Files API health check
curl -s http://localhost:3007/health`}</pre>
    </section>

    <section id="configure">
      <h2>Configuration</h2>
      <p>Each module's <code>.env</code> file contains its complete configuration. The key variables all modules share:</p>
      <table>
        <thead>
          <tr><th>Variable</th><th>Description</th></tr>
        </thead>
        <tbody>
          <tr><td><code>DOMAIN</code></td><td>Your base domain — must match the shell's <code>DOMAIN</code></td></tr>
          <tr><td><code>AUTHENTIK_URL</code></td><td>URL of your Authentik instance (<code>https://auth.yourdomain.com</code>)</td></tr>
          <tr><td><code>JWKS_URL</code></td><td>Authentik JWKS endpoint for token validation</td></tr>
          <tr><td><code>PROVISIONING_SECRET</code></td><td>Shared secret — must match the provisioning service's secret</td></tr>
          <tr><td><code>POSTGRES_HOST</code></td><td>PostgreSQL host (container name or managed DB hostname)</td></tr>
          <tr><td><code>POSTGRES_PASSWORD</code></td><td>PostgreSQL password</td></tr>
        </tbody>
      </table>
      <p>Module-specific variables (S3 credentials, mail relay settings, etc.) are documented in each module's <code>.env.example</code> file.</p>
    </section>

    <section id="disable">
      <h2>Disabling a module</h2>
      <p>Stop the module's containers. The shell registry entries expire automatically (TTL-based) within a few minutes, and the nav entry disappears.</p>
      <pre>{`# Stop and remove the module's containers
docker compose -f module-calendar/docker-compose.yml down

# The module deregisters automatically as its TTL expires.
# Force immediate removal from the registry:
curl -X DELETE http://localhost:3100/modules/fuzzypeanut-calendar`}</pre>
      <p>Stopping a module does <strong>not</strong> delete its data. The PostgreSQL databases and any S3/file data are preserved. Restart the module at any time to restore it.</p>
      <p>To fully remove a module including its data:</p>
      <pre>{`# Stop and remove containers + volumes
docker compose -f module-calendar/docker-compose.yml down -v

# Drop the module's PostgreSQL databases (if you no longer need the data)
psql -h <postgres-host> -U postgres -c "DROP DATABASE calendar;"
psql -h <postgres-host> -U postgres -c "DROP DATABASE contacts;"`}</pre>
    </section>

    <section id="third-party">
      <h2>Third-party modules</h2>
      <p>Any Docker Compose stack that implements the FuzzyPeanut module contract can integrate with the shell. Third-party modules work exactly the same way as built-in ones — they register via the same registry API, receive the same OIDC tokens, and appear in the nav bar alongside official modules.</p>
      <p>To install a third-party module:</p>
      <pre>{`# Clone or download the module
git clone https://github.com/example/fuzzypeanut-module-crm.git

# Configure it
cp fuzzypeanut-module-crm/.env.example fuzzypeanut-module-crm/.env
nano fuzzypeanut-module-crm/.env

# Start it
docker compose -f fuzzypeanut-module-crm/docker-compose.yml up -d`}</pre>
      <p>Before installing third-party modules, review their <code>manifest.json</code> and <code>docker-compose.yml</code> to understand what network access and permissions they require.</p>
    </section>

    <section id="build-your-own">
      <h2>Build your own module</h2>
      <p>The <a href="/developers">Developers page</a> covers the full module contract — from the <code>manifest.json</code> format and SDK API to the provisioning endpoint contract and module registration flow.</p>
      <p>The minimum a module needs to integrate with FuzzyPeanut:</p>
      <ul>
        <li>A <code>manifest.json</code> at the repo root declaring its ID, routes, and nav entry</li>
        <li>A <code>registrar.py</code> that POSTs the manifest to <code>http://shell-registry:3100/register</code> on startup</li>
        <li>A frontend that loads <code>window.__fuzzyPeanutSDK</code> and calls <code>getSDK()</code> to access auth, navigation, and events</li>
        <li>Backend endpoints that validate OIDC Bearer tokens against Authentik's JWKS endpoint</li>
        <li><code>POST /admin/provision-user</code> and <code>DELETE /admin/provision-user/{"{user_id}"}</code> — idempotent, internal-only</li>
      </ul>
      <p>See the <a href="/developers">SDK & Custom Modules</a> page for the full SDK reference, event bus contract, and a starter template.</p>
    </section>

  </article>
</div>

<section class="cta-band">
  <div class="container">
    <p>Ready to deploy? Start with Docker Compose.</p>
    <a href="/get-started" class="btn-primary">Quick Start Guide →</a>
  </div>
</section>

<style>
  .page-hero {
    background: var(--hero-bg);
    padding: 72px 0 60px;
  }
  .page-hero h1 { font-size: clamp(1.8rem, 4vw, 2.8rem); color: #fff; margin-bottom: 16px; }
  .page-hero p { font-size: 1rem; color: rgba(255,255,255,0.65); max-width: 640px; line-height: 1.7; }
  .page-icon {
    width: 56px; height: 56px; border-radius: 14px;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 20px;
    background: var(--primary-light); color: var(--primary);
  }
  .tag {
    display: inline-block; padding: 4px 12px; border-radius: 20px;
    font-size: 0.75rem; font-weight: 700; letter-spacing: 0.05em;
    text-transform: uppercase; margin-bottom: 14px;
    background: rgba(255,255,255,0.15); color: rgba(255,255,255,0.9);
  }

  .guide-layout {
    display: grid;
    grid-template-columns: 220px 1fr;
    gap: 48px;
    padding-top: 60px;
    padding-bottom: 80px;
    align-items: start;
  }
  .guide-nav {
    position: sticky;
    top: calc(var(--nav-h) + 48px);
    max-height: calc(100vh - var(--nav-h) - 72px);
    overflow-y: auto;
    display: flex; flex-direction: column; gap: 4px;
  }
  .sidebar-label {
    font-size: 0.7rem; font-weight: 700; letter-spacing: 0.1em;
    text-transform: uppercase; color: var(--text-faint);
    padding: 0 12px; margin-bottom: 6px; margin-top: 8px;
  }
  .guide-nav a {
    font-size: 0.88rem; color: var(--text-muted);
    padding: 6px 12px; border-radius: var(--radius-sm); transition: all 0.15s;
  }
  .guide-nav a:hover { color: var(--text); background: var(--surface-warm); }

  .guide-content { min-width: 0; display: flex; flex-direction: column; gap: 56px; }
  .guide-content section { display: flex; flex-direction: column; gap: 16px; }
  .guide-content h2 { font-size: 1.35rem; padding-bottom: 10px; border-bottom: 2px solid var(--border); }
  .guide-content p { font-size: 0.95rem; color: var(--text-muted); line-height: 1.7; }
  .guide-content ul { list-style: none; display: flex; flex-direction: column; gap: 8px; }
  .guide-content li { font-size: 0.92rem; color: var(--text-muted); padding-left: 20px; position: relative; }
  .guide-content li::before { content: '→'; position: absolute; left: 0; color: var(--primary); font-weight: 700; }
  .guide-content strong { color: var(--text); }
  .guide-content a { color: var(--primary); font-weight: 500; }

  pre {
    background: var(--hero-bg); color: #e2e8f0;
    padding: 20px 24px; border-radius: var(--radius);
    overflow-x: auto; font-size: 0.82rem; line-height: 1.7;
    font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
    scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.15) transparent;
  }
  code {
    background: var(--border); padding: 2px 6px; border-radius: 4px;
    font-size: 0.83em; font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
  }
  table { border-collapse: collapse; width: 100%; }
  th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.88rem; }
  th { font-weight: 700; color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.06em; background: var(--surface); }
  td a { color: var(--primary); font-weight: 500; }
  td code { background: var(--border); padding: 2px 5px; border-radius: 4px; font-size: 0.8rem; }

  .cta-band { background: var(--primary); padding: 48px 0; }
  .cta-band .container { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 20px; }
  .cta-band p { font-size: 1.1rem; color: rgba(255,255,255,0.9); }
  .btn-primary {
    background: #fff; color: var(--primary); padding: 12px 24px;
    border-radius: var(--radius-sm); font-weight: 700; font-size: 0.95rem;
    white-space: nowrap; transition: all 0.15s;
  }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }

  @media (max-width: 900px) {
    .guide-layout { grid-template-columns: 1fr; }
    .guide-nav { position: static; flex-direction: row; flex-wrap: wrap; gap: 6px; }
    .sidebar-label { display: none; }
  }
</style>
