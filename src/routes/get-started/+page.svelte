<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Get Started — FuzzyPeanut</title>
  <meta name="description" content="Install FuzzyPeanut in minutes. Prerequisites, configuration, and first-run walkthrough." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Docs', href: '/docs' }, { label: 'Quick Start' }]} />

<section class="gs-hero">
  <div class="container">
    <div class="tag tag-primary" style="margin-bottom: 16px;">Quick Start</div>
    <h1>Get Started with FuzzyPeanut</h1>
    <p>From zero to a running groupware stack in under 30 minutes. You'll need Docker, a domain, and about 2 GB of RAM for the base stack.</p>
  </div>
</section>

<div class="gs-layout container">
  <!-- Sidebar nav -->
  <nav class="gs-nav">
    <a href="#prerequisites">Prerequisites</a>
    <a href="#clone">1. Clone &amp; configure</a>
    <a href="#dns">2. DNS &amp; TLS</a>
    <a href="#authentik">3. Configure Authentik</a>
    <a href="#first-user">4. Create your first user</a>
    <a href="#modules">5. Add modules</a>
    <a href="#next">What's next</a>
  </nav>

  <!-- Content -->
  <div class="gs-content">

    <section id="prerequisites">
      <h2>Prerequisites</h2>
      <ul class="req-list">
        <li>
          <div class="req-check">✓</div>
          <div>
            <strong>Docker Engine 24+</strong> and <strong>Docker Compose v2</strong>
            <span>Both are included in Docker Desktop. On Linux, install via the Docker apt/yum repo.</span>
          </div>
        </li>
        <li>
          <div class="req-check">✓</div>
          <div>
            <strong>A domain name</strong> you control
            <span>You'll need to point DNS records to your server. A subdomain works fine (e.g. <code>fp.yourdomain.com</code>).</span>
          </div>
        </li>
        <li>
          <div class="req-check">✓</div>
          <div>
            <strong>2 GB RAM minimum</strong> (4 GB recommended with all modules)
            <span>The base stack (shell + auth) is light. Each module adds roughly 200–500 MB depending on its services.</span>
          </div>
        </li>
        <li>
          <div class="req-check">✓</div>
          <div>
            <strong>Ports 80 and 443 available</strong>
            <span>The nginx reverse proxy handles TLS termination. Port 25 is also needed if you're running the mail module.</span>
          </div>
        </li>
      </ul>
    </section>

    <section id="clone">
      <h2>1. Clone and configure</h2>
      <pre><span class="comment"># Clone the deploy repo</span>
<span class="sym">git</span> <span class="key">clone</span> <span class="str">https://github.com/fuzzypeanut/deploy</span>
<span class="sym">cd</span> deploy

<span class="comment"># Copy the example env file</span>
<span class="sym">cp</span> .env.example .env</pre>

      <p>Open <code>.env</code> and fill in the required values:</p>
      <div class="env-table">
        <table>
          <thead><tr><th>Variable</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td><code>DOMAIN</code></td><td>Your base domain, e.g. <code>fp.yourdomain.com</code></td></tr>
            <tr><td><code>AUTHENTIK_SECRET_KEY</code></td><td>Generate with <code>openssl rand -hex 32</code></td></tr>
            <tr><td><code>AUTHENTIK_BOOTSTRAP_PASSWORD</code></td><td>Initial admin password for Authentik</td></tr>
            <tr><td><code>POSTGRES_PASSWORD</code></td><td>Generate with <code>openssl rand -hex 16</code></td></tr>
            <tr><td><code>PROVISIONING_SECRET</code></td><td>Generate with <code>openssl rand -hex 32</code></td></tr>
          </tbody>
        </table>
      </div>

      <div class="callout callout-warn">
        <strong>Never commit your <code>.env</code> file.</strong> The <code>.gitignore</code> excludes it, but double-check before pushing to any repository.
      </div>
    </section>

    <section id="dns">
      <h2>2. DNS &amp; TLS</h2>
      <p>Point the following DNS records to your server's IP address. TLS certificates are obtained automatically via Let's Encrypt on first startup.</p>
      <div class="env-table">
        <table>
          <thead><tr><th>Record</th><th>Type</th><th>Value</th></tr></thead>
          <tbody>
            <tr><td><code>fp.yourdomain.com</code></td><td>A</td><td>Your server IP</td></tr>
            <tr><td><code>auth.yourdomain.com</code></td><td>A</td><td>Your server IP</td></tr>
            <tr><td><code>mail.yourdomain.com</code></td><td>A</td><td>Your server IP (if using email)</td></tr>
          </tbody>
        </table>
      </div>
      <p>DNS propagation can take a few minutes. Once it's live, start the stack:</p>
      <pre><span class="sym">docker compose</span> <span class="key">up -d</span></pre>
    </section>

    <section id="authentik">
      <h2>3. Configure Authentik</h2>
      <p>On first startup, apply the FuzzyPeanut blueprint to configure OIDC, groups, and provisioning webhooks:</p>
      <pre><span class="comment"># Apply the blueprint (safe to re-run)</span>
<span class="sym">docker compose</span> <span class="key">exec</span> authentik-server ak apply_blueprint <span class="str">/blueprints/fuzzypeanut.yaml</span>

<span class="comment"># Verify the groups claim is present</span>
<span class="sym">curl</span> <span class="key">-s</span> https://auth.yourdomain.com/application/o/userinfo/ \
  <span class="key">-H</span> <span class="str">"Authorization: Bearer &lt;your-token&gt;"</span> | jq .groups</pre>

      <div class="callout callout-info">
        The groups claim check is a <strong>hard gate</strong>. Every module validates that tokens include the <code>groups</code> claim. Don't proceed until <code>jq .groups</code> returns an array.
      </div>
    </section>

    <section id="first-user">
      <h2>4. Create your first user</h2>
      <p>Log in to Authentik at <code>https://auth.yourdomain.com</code> with your bootstrap credentials, then:</p>
      <ol class="steps-list">
        <li>Navigate to <strong>Directory → Users → Create</strong></li>
        <li>Fill in username, email, and name</li>
        <li>Set a password under <strong>Set password</strong></li>
        <li>Add the user to the <strong>fuzzypeanut-users</strong> group</li>
      </ol>
      <p>The provisioning service will automatically create a mailbox, calendar, contact collection, and files namespace for the new user within seconds.</p>
    </section>

    <section id="modules">
      <h2>5. Add modules</h2>
      <p>Each module has its own <code>docker-compose.yml</code>. Include modules in your stack by merging them into your main compose file, or include them directly:</p>
      <pre><span class="comment"># Start the mail module alongside the base stack</span>
<span class="sym">docker compose</span> \
  <span class="key">-f</span> docker-compose.yml \
  <span class="key">-f</span> ../module-mail/docker-compose.yml \
  <span class="key">up -d</span></pre>

      <p>Each module registers itself with the shell on startup. Refresh the FuzzyPeanut shell and the new module appears in the navigation automatically.</p>

      <div class="module-list">
        <div class="module-item">
          <span class="module-name">module-mail</span>
          <span class="module-desc">Email — Stalwart SMTP/IMAP/JMAP + webmail</span>
        </div>
        <div class="module-item">
          <span class="module-name">module-calendar</span>
          <span class="module-desc">Calendar &amp; contacts — Radicale CalDAV/CardDAV</span>
        </div>
        <div class="module-item">
          <span class="module-name">module-files</span>
          <span class="module-desc">File storage — Rust S3-compatible API + browser</span>
        </div>
        <div class="module-item">
          <span class="module-name">module-office</span>
          <span class="module-desc">Document editing — OnlyOffice WOPI integration</span>
        </div>
        <div class="module-item">
          <span class="module-name">module-media</span>
          <span class="module-desc">Photo &amp; media library — Immich proxy</span>
        </div>
      </div>
    </section>

    <section id="next">
      <h2>What's next</h2>
      <div class="next-cards">
        <a href="/docs" class="next-card">
          <h4>Full documentation →</h4>
          <p>Configuration reference, security hardening, backup strategies, and module development guides.</p>
        </a>
        <a href="/developers" class="next-card">
          <h4>Build a module →</h4>
          <p>Learn how to build a custom module using the FuzzyPeanut SDK. Scaffold, develop, and deploy.</p>
        </a>
        <a href="https://github.com/fuzzypeanut" class="next-card" target="_blank" rel="noopener">
          <h4>GitHub →</h4>
          <p>Source code, issue tracker, and community discussions. Contributions welcome.</p>
        </a>
      </div>
    </section>

  </div>
</div>

<style>
  .gs-hero {
    background: var(--hero-bg);
    padding: 72px 0 60px;
  }
  .gs-hero h1 { font-size: clamp(1.8rem, 4vw, 2.8rem); color: #fff; margin-bottom: 16px; }
  .gs-hero p { font-size: 1.05rem; color: rgba(255,255,255,0.6); max-width: 580px; }

  .gs-layout {
    display: flex;
    gap: 48px;
    padding-top: 56px;
    padding-bottom: 80px;
    align-items: flex-start;
  }

  .gs-nav {
    position: sticky;
    top: calc(var(--nav-h) + 24px);
    max-height: calc(100vh - var(--nav-h) - 48px);
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 180px;
    flex-shrink: 0;
  }
  .gs-nav a {
    font-size: 0.875rem;
    color: var(--text-muted);
    padding: 6px 12px;
    border-radius: var(--radius-sm);
    transition: all 0.15s;
  }
  .gs-nav a:hover { color: var(--text); background: var(--surface-warm); }

  .gs-content {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 56px;
  }
  .gs-content section { display: flex; flex-direction: column; gap: 16px; }
  .gs-content h2 { font-size: 1.4rem; padding-bottom: 12px; border-bottom: 1px solid var(--border); }
  .gs-content p { font-size: 0.95rem; color: var(--text-muted); }
  .gs-content p code, .gs-content li code {
    background: var(--border);
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.83rem;
    color: var(--text);
  }

  .req-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .req-list li { display: flex; gap: 14px; align-items: flex-start; }
  .req-check {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: var(--primary-light);
    color: var(--primary-dark);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.7rem;
    font-weight: 800;
    flex-shrink: 0;
    margin-top: 2px;
  }
  .req-list strong { display: block; font-size: 0.95rem; margin-bottom: 2px; }
  .req-list span { font-size: 0.88rem; color: var(--text-muted); }

  .env-table { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; }
  th, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.88rem; }
  th { font-weight: 700; color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.06em; }
  td code { background: var(--border); padding: 2px 6px; border-radius: 4px; }

  .callout {
    padding: 14px 18px;
    border-radius: var(--radius-sm);
    font-size: 0.88rem;
    line-height: 1.6;
    border-left: 4px solid;
  }
  .callout strong { display: block; margin-bottom: 2px; }
  .callout-warn { background: var(--accent-light); border-color: var(--accent); color: #92400E; }
  .callout-info { background: var(--primary-light); border-color: var(--primary); color: var(--primary-dark); }

  .steps-list {
    padding-left: 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .steps-list li { font-size: 0.92rem; color: var(--text-muted); }
  .steps-list strong { color: var(--text); }

  .module-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 8px;
  }
  .module-item {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 10px 16px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    font-size: 0.88rem;
  }
  .module-name { font-family: monospace; font-weight: 600; color: var(--primary-dark); white-space: nowrap; }
  .module-desc { color: var(--text-muted); }

  .next-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
  }
  .next-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 20px;
    transition: all 0.15s;
    display: block;
  }
  .next-card:hover { border-color: var(--primary); transform: translateY(-2px); box-shadow: var(--shadow); }
  .next-card h4 { font-size: 0.95rem; margin-bottom: 6px; color: var(--primary); }
  .next-card p { font-size: 0.85rem; color: var(--text-muted); }

  @media (max-width: 768px) {
    .gs-layout { flex-direction: column; gap: 32px; }
    .gs-nav { position: static; flex-direction: row; flex-wrap: wrap; }
  }
</style>
