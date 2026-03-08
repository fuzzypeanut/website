<svelte:head>
  <title>About — FuzzyPeanut</title>
  <meta name="description" content="The story behind FuzzyPeanut: why we built it, who we are, and yes — where the name came from." />
</svelte:head>

<!-- Hero -->
<section class="about-hero">
  <div class="container">
    <div class="tag" style="background: rgba(255,255,255,0.12); color: rgba(255,255,255,0.85); margin-bottom: 24px;">The story behind FuzzyPeanut</div>
    <h1>Built because the alternatives<br/>were all kind of terrible.</h1>
    <p class="hero-sub">
      Small teams shouldn't have to choose between $25/user/month SaaS,
      enterprise software designed for 50,000 users, or duct-taping together
      five different self-hosted apps that don't know each other exist.
    </p>
    <p class="hero-tagline">Be your own cloud.</p>
  </div>
</section>

<!-- Origin -->
<section class="story-section">
  <div class="container story-grid">
    <div class="story-text">
      <h2>Why we built it</h2>
      <p>
        FuzzyPeanut started as an internal tool for a small software consultancy
        that had exactly this problem. Google Workspace was fine — until it wasn't.
        The moment client data, financial records, and internal communications all
        needed to stay on infrastructure you actually controlled, the options got ugly fast.
      </p>
      <p>
        There's also a question worth asking plainly: <strong>why are you paying
        to feed your business data to someone else's AI?</strong> Google, Microsoft,
        and their peers have a direct financial interest in what you write, who you
        email, and what's on your calendar. That data trains models. It informs
        product decisions. It is, at minimum, a liability that sits entirely outside
        your control. The terms of service say they can use it. The revenue model
        explains why they want to.
      </p>
      <p>
        The alternative isn't to go dark — it's to <strong>be your own cloud.</strong>
        Email and calendar and files are not complicated services. The open source
        ecosystem has had all the necessary components for years. The missing piece
        was a stack that assembled them cleanly, with one login and a coherent
        operator experience, so that running it yourself was actually a reasonable
        choice rather than a full-time job.
      </p>
      <p>
        Nextcloud is close, but it's one monolith with rough edges everywhere.
        Kubernetes-native stacks (Mailu + Radicale + Nextcloud + Keycloak +
        Collabora + ...) are powerful but you're spending two days a month keeping
        them in sync. There was no clean middle ground. So we built it. The first
        working version ran on a single DigitalOcean Droplet, deployed with a single
        <code>docker compose up</code>. That's still the happy path. Be your own cloud,
        on your own hardware, with a single command.
      </p>
    </div>
    <div class="story-aside">
      <div class="aside-card">
        <div class="aside-num">2024</div>
        <p>First internal deployment — mail + calendar only, no files module yet</p>
      </div>
      <div class="aside-card">
        <div class="aside-num">6</div>
        <p>Modules at v1: mail, calendar, contacts, files, office, and media</p>
      </div>
      <div class="aside-card">
        <div class="aside-num">MIT</div>
        <p>Licensed. Fork it, modify it, run it in production — no restrictions</p>
      </div>
    </div>
  </div>
</section>

<!-- The name -->
<section class="name-section">
  <div class="container name-inner">
    <div class="name-badge">
      <img src="/logo.png" alt="" aria-hidden="true" height="64" />
    </div>
    <div class="name-text">
      <h2>Okay — where does the name come from?</h2>
      <p>
        From a joke by <strong>Michał Zalewski</strong> — the security researcher behind
        <a href="https://github.com/google/AFL" target="_blank" rel="noopener">American Fuzzy Lop</a>,
        the coverage-guided fuzzer that changed how people find bugs in software.
      </p>
      <p>
        While discussing the increasingly absurd naming culture in open source — projects
        like AFL, <code>systemd</code>, <code>curl</code>, <code>borg</code>, <code>fish</code>
        — Zalewski quipped:
      </p>
      <blockquote>
        "At this rate the next open source project will be named 'Fuzzy Peanut'."
      </blockquote>
      <p>
        It was a self-aware jab. AFL itself is named after a rabbit breed, which Zalewski
        chose precisely because it sounds like a children's toy rather than serious security
        tooling. The joke landed because it's true: open source has always had a tradition
        of whimsical, unserious names attached to very serious software.
      </p>
      <p class="name-footnote">
        FuzzyPeanut leans into that tradition deliberately. The name is a small tribute to
        Zalewski and to the idea that software doesn't need a corporate-sounding name to
        be worth running in production.
      </p>
    </div>
  </div>
</section>

<!-- Philosophy -->
<section class="principles-section">
  <div class="container">
    <div class="section-label">Design philosophy</div>
    <h2 class="section-title">Opinions we hold strongly</h2>
    <div class="principles-grid">
      <div class="principle-card">
        <div class="principle-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
          </svg>
        </div>
        <h3>Modules are independent</h3>
        <p>
          No module depends on another. The shell + Authentik is the only required base.
          Deploy just email if that's all you need. Add files later. Modules communicate
          through the SDK event bus — never direct imports, never shared databases.
        </p>
      </div>
      <div class="principle-card">
        <div class="principle-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>
        <h3>Auth is not optional</h3>
        <p>
          Authentik handles identity for everything. One login, all modules.
          Provision a user once and every module sets up their account automatically.
          Delete a user and everything cleans up. There is no "add user manually to
          each service" workflow.
        </p>
      </div>
      <div class="principle-card">
        <div class="principle-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
          </svg>
        </div>
        <h3>The SDK is the contract</h3>
        <p>
          Everything a module can do with the shell, and everything the shell
          exposes to modules, flows through <code>@fuzzypeanut/sdk</code>.
          Third-party modules are first-class — they get the same surface as
          built-in modules. No private APIs for the built-ins.
        </p>
      </div>
      <div class="principle-card">
        <div class="principle-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
          </svg>
        </div>
        <h3>Simple by default, scalable by choice</h3>
        <p>
          The canonical deployment is Docker Compose on a single VM. That covers
          teams of 2 to ~50 comfortably. Kubernetes support exists for when
          you need it — but you shouldn't need it to get started, and we won't
          pretend otherwise.
        </p>
      </div>
      <div class="principle-card">
        <div class="principle-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>
        <h3>You own your data</h3>
        <p>
          No telemetry. No license checks. No "phone home" of any kind.
          FuzzyPeanut doesn't know you're running it and doesn't need to.
          Be your own cloud — back up your Postgres database and your
          S3-compatible object store and that's the entire state of the system,
          fully yours.
        </p>
      </div>
      <div class="principle-card">
        <div class="principle-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>
        <h3>Security is not a feature</h3>
        <p>
          OIDC token validation is independent per module. Provisioning endpoints
          are internal-only. Webhook validation uses <code>hmac.compare_digest</code>.
          Secrets are generated with <code>openssl rand -hex 32</code>. These aren't
          optional extras — they're load-bearing requirements.
        </p>
      </div>
    </div>
  </div>
</section>

<!-- Tech stack -->
<section class="stack-section">
  <div class="container">
    <div class="section-label">Under the hood</div>
    <h2 class="section-title">What it's built on</h2>
    <p class="section-sub">
      Chosen for longevity and operator sanity, not novelty.
    </p>
    <div class="stack-grid">
      <div class="stack-group">
        <h3>Frontend</h3>
        <ul>
          <li><strong>SvelteKit</strong> — shell and website</li>
          <li><strong>Svelte 5</strong> with runes syntax</li>
          <li><strong>Vite</strong> — module bundler</li>
          <li><strong>TypeScript</strong> — strict mode throughout</li>
        </ul>
      </div>
      <div class="stack-group">
        <h3>Backend services</h3>
        <ul>
          <li><strong>Rust + axum</strong> — files, contacts, calendar, media, office APIs</li>
          <li><strong>Python FastAPI</strong> — provisioning, registry, audit</li>
          <li><strong>PostgreSQL 16</strong> — per-service, no shared DB</li>
          <li><strong>Redis</strong> — sessions and registry cache</li>
        </ul>
      </div>
      <div class="stack-group">
        <h3>Infrastructure</h3>
        <ul>
          <li><strong>Authentik</strong> — OIDC + SSO identity provider</li>
          <li><strong>Stalwart</strong> — SMTP/IMAP/JMAP mail server (Rust)</li>
          <li><strong>Radicale</strong> — CalDAV/CardDAV server (Python)</li>
          <li><strong>OnlyOffice</strong> — document editing (WOPI)</li>
          <li><strong>Immich</strong> — photo management</li>
        </ul>
      </div>
    </div>
  </div>
</section>

<!-- Contributing CTA -->
<section class="cta-section">
  <div class="container cta-inner">
    <p class="cta-tagline">Be your own cloud.</p>
    <h2>Want to help?</h2>
    <p>
      FuzzyPeanut is MIT licensed and actively developed. Bug reports, module
      ideas, documentation improvements, and pull requests are all welcome.
      The best place to start is the GitHub repository — open an issue and
      say hello.
    </p>
    <div class="cta-actions">
      <a href="https://github.com/fuzzypeanut" class="btn btn-primary" target="_blank" rel="noopener">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
        </svg>
        GitHub
      </a>
      <a href="/developers" class="btn btn-outline">SDK Documentation</a>
    </div>
  </div>
</section>

<style>
  /* Hero */
  .about-hero {
    background: var(--hero-bg);
    color: #fff;
    padding: 96px 0 80px;
    text-align: center;
  }
  .about-hero h1 {
    font-size: clamp(2rem, 5vw, 3.2rem);
    color: #fff;
    margin-bottom: 20px;
    line-height: 1.15;
  }
  .about-hero .hero-sub {
    font-size: 1.15rem;
    color: rgba(255,255,255,0.65);
    max-width: 600px;
    margin: 0 auto;
    line-height: 1.7;
  }

  .hero-tagline {
    margin-top: 28px;
    font-size: 1.25rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.45);
  }

  .cta-tagline {
    font-size: 0.85rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.35);
    margin-bottom: 12px;
  }

  /* Story section */
  .story-section {
    padding: 96px 0;
  }
  .story-grid {
    display: grid;
    grid-template-columns: 1fr 280px;
    gap: 64px;
    align-items: start;
  }
  .story-text h2 {
    font-size: 1.8rem;
    margin-bottom: 24px;
  }
  .story-text p {
    color: var(--text-muted);
    line-height: 1.8;
    margin-bottom: 16px;
  }
  .story-text p:last-child { margin-bottom: 0; }
  .story-text code {
    font-family: monospace;
    font-size: 0.9em;
    background: var(--surface-warm);
    padding: 1px 6px;
    border-radius: 4px;
    color: var(--accent);
  }
  .story-aside {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .aside-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 20px 24px;
  }
  .aside-num {
    font-size: 1.6rem;
    font-weight: 800;
    color: var(--primary);
    letter-spacing: -0.03em;
    margin-bottom: 6px;
  }
  .aside-card p {
    font-size: 0.88rem;
    color: var(--text-muted);
    line-height: 1.5;
  }

  /* Name section */
  .name-section {
    background: var(--surface-warm);
    border-top: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
    padding: 80px 0;
  }
  .name-inner {
    display: grid;
    grid-template-columns: 120px 1fr;
    gap: 48px;
    align-items: start;
  }
  .name-badge {
    display: flex;
    justify-content: center;
    padding-top: 8px;
  }
  .name-badge img {
    width: 80px;
    height: 80px;
    object-fit: contain;
    opacity: 0.85;
  }
  .name-text h2 {
    font-size: 1.6rem;
    margin-bottom: 20px;
  }
  .name-text p {
    color: var(--text-muted);
    line-height: 1.8;
    margin-bottom: 14px;
  }
  .name-text p:last-child { margin-bottom: 0; }
  .name-text code {
    font-family: monospace;
    font-size: 0.88em;
    background: var(--border);
    padding: 1px 6px;
    border-radius: 4px;
    color: var(--text);
  }
  .name-text blockquote {
    border-left: 3px solid var(--primary);
    padding: 10px 20px;
    margin: 0 0 14px;
    color: var(--text);
    font-style: italic;
    font-size: 1.05rem;
  }
  .name-text a {
    color: var(--primary);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .name-footnote {
    font-size: 0.88rem !important;
    font-style: italic;
    color: var(--text-faint) !important;
    border-top: 1px solid var(--border);
    padding-top: 14px;
    margin-top: 20px;
  }

  /* Principles */
  .principles-section {
    padding: 96px 0;
  }
  .section-label {
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--primary);
    margin-bottom: 12px;
  }
  .section-title {
    font-size: clamp(1.6rem, 3.5vw, 2.4rem);
    margin-bottom: 48px;
  }
  .section-sub {
    font-size: 1.05rem;
    color: var(--text-muted);
    max-width: 640px;
    margin-bottom: 48px;
    line-height: 1.7;
  }
  .principles-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 24px;
  }
  .principle-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 28px;
  }
  .principle-icon {
    width: 44px;
    height: 44px;
    border-radius: var(--radius-sm);
    background: var(--primary-light);
    color: var(--primary);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
  }
  .principle-card h3 {
    font-size: 1rem;
    margin-bottom: 10px;
  }
  .principle-card p {
    font-size: 0.9rem;
    color: var(--text-muted);
    line-height: 1.65;
  }
  .principle-card code {
    font-family: monospace;
    font-size: 0.88em;
    background: var(--surface-warm);
    padding: 1px 5px;
    border-radius: 4px;
    color: var(--accent);
  }

  /* Stack */
  .stack-section {
    background: var(--surface);
    border-top: 1px solid var(--border);
    padding: 96px 0;
  }
  .stack-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 40px;
  }
  .stack-group h3 {
    font-size: 0.85rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-faint);
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--border);
  }
  .stack-group ul {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .stack-group li {
    font-size: 0.92rem;
    color: var(--text-muted);
    line-height: 1.5;
  }
  .stack-group strong { color: var(--text); }

  /* CTA */
  .cta-section {
    background: var(--hero-bg);
    color: #fff;
    padding: 80px 0;
    text-align: center;
  }
  .cta-inner h2 {
    font-size: 2rem;
    color: #fff;
    margin-bottom: 16px;
  }
  .cta-inner p {
    font-size: 1rem;
    color: rgba(255,255,255,0.65);
    max-width: 560px;
    margin: 0 auto 32px;
    line-height: 1.7;
  }
  .cta-actions {
    display: flex;
    gap: 16px;
    justify-content: center;
    flex-wrap: wrap;
  }
  .cta-actions .btn-outline {
    color: rgba(255,255,255,0.85);
    border-color: rgba(255,255,255,0.3);
  }
  .cta-actions .btn-outline:hover {
    background: rgba(255,255,255,0.1);
    border-color: rgba(255,255,255,0.6);
  }

  /* Responsive */
  @media (max-width: 860px) {
    .story-grid { grid-template-columns: 1fr; }
    .story-aside { flex-direction: row; flex-wrap: wrap; }
    .aside-card { flex: 1; min-width: 160px; }
    .name-inner { grid-template-columns: 1fr; }
    .name-badge { justify-content: flex-start; }
  }
  @media (max-width: 600px) {
    .about-hero { padding: 60px 0 48px; }
    .story-section, .principles-section { padding: 64px 0; }
    .stack-section { padding: 64px 0; }
    .cta-section { padding: 60px 0; }
  }
</style>
