<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Developers & SDK — FuzzyPeanut</title>
  <meta name="description" content="Build custom modules with the FuzzyPeanut SDK. Auth, navigation, events, and notifications wired up from day one." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Home', href: '/' }, { label: 'Developers' }]} />

<section class="page-hero" style="--color: #DB2777">
  <div class="container">
    <div class="page-icon">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag" style="background: rgba(219,39,119,0.15); color: #F472B6;">SDK & Modules</div>
      <h1>Your Own Components</h1>
      <p>FuzzyPeanut is an ecosystem, not a closed application. The SDK gives you a clean contract to build modules that plug in seamlessly — auth, navigation, events, and notifications all wired up from day one.</p>
    </div>
  </div>
</section>

<section class="features-detail">
  <div class="container">
    <div class="feature-grid">
      <div class="feature-card">
        <h3>TypeScript SDK</h3>
        <p>The <code>@fuzzypeanut/sdk</code> package is the only interface between your module and the shell. Import <code>auth</code>, <code>events</code>, <code>navigate</code>, <code>notifications</code>, and <code>theme</code>. Everything else is up to you.</p>
      </div>
      <div class="feature-card">
        <h3>Auth — already solved</h3>
        <p>Your module doesn't handle login. The shell authenticates the user via Authentik OIDC. Call <code>sdk.auth.getSession()</code> to get the current user and their groups. Validate backend requests against the JWKS endpoint.</p>
      </div>
      <div class="feature-card">
        <h3>Event bus</h3>
        <p>Modules communicate via the SDK event bus — never direct imports. Declare what events you <code>provides</code> and <code>consumes</code> in your manifest. The shell routes events between modules dynamically.</p>
      </div>
      <div class="feature-card">
        <h3>Auto-registration</h3>
        <p>Ship a <code>manifest.json</code> and a <code>registrar.py</code> that POSTs it to the shell registry on startup. The shell discovers your module automatically — no manual configuration, no restart required.</p>
      </div>
      <div class="feature-card">
        <h3>Svelte 5 + any backend</h3>
        <p>The frontend must export <code>mount</code> and <code>unmount</code> — a standard Svelte 5 component compiled to a Vite library bundle. The backend can be Python, Rust, Go, or Node.js. If it speaks HTTP and validates OIDC tokens, it works.</p>
      </div>
      <div class="feature-card">
        <h3>Step-by-step tutorial</h3>
        <p>Build a real Google Keep-style notes module from scratch. Covers auth, API backend, OIDC token validation, sharing with permission levels, SDK events, provisioning, and Docker Compose. <a href="/developers/build-a-module">Read the guide →</a></p>
      </div>
      <div class="feature-card">
        <h3>The consultant play</h3>
        <p>Build a module for a specific client need — inventory management, booking, job tracking. Deploy it alongside FuzzyPeanut. The client gets a fully integrated system. You charge for the expertise, not the platform.</p>
      </div>
    </div>
  </div>
</section>

<section class="how-section">
  <div class="container">
    <h2>Module contract</h2>
    <div class="code-pair">
      <div class="code-block">
        <div class="code-label">manifest.json</div>
        <pre>{`{
  "id": "fuzzypeanut-my-module",
  "displayName": "My Module",
  "version": "1.0.0",
  "remoteEntry": "/remoteEntry.js",
  "exposes": { "Module": "./src/index.svelte" },
  "routes": ["/my-module"],
  "nav": { "label": "My Module", "icon": "puzzle", "order": 10 },
  "scopes": ["openid", "profile"],
  "compose": "docker-compose.yml",
  "provides": ["my-module:event-name"],
  "consumes": ["files:file-uploaded"]
}`}</pre>
      </div>
      <div class="code-block">
        <div class="code-label">src/index.ts — module entry</div>
        <pre>{`import { getSDK } from '@fuzzypeanut/sdk';
import App from './App.svelte';

export default {
  mount(target: HTMLElement, props = {}) {
    const sdk = getSDK();
    // sdk.auth.getSession() → { user, groups }
    // sdk.events.emit(name, payload)
    // sdk.navigate.to('/my-module/detail')
    // sdk.notifications.show({ message })
    return new App({ target, props: { sdk, ...props } });
  },
  unmount(instance: unknown) {
    (instance as any).$destroy();
  }
};`}</pre>
      </div>
    </div>
  </div>
</section>

<section class="quickstart-section">
  <div class="container">
    <h2>Start a new module</h2>
    <pre>{`# Scaffold a new module from the template
git clone https://github.com/fuzzypeanut/module-template my-module
cd my-module && npm install

# Edit manifest.json with your module's ID and routes
# Build your Svelte frontend + backend service
# Run it alongside your FuzzyPeanut stack

docker compose up -d
# → Module registers automatically with the shell`}</pre>
  </div>
</section>

<section class="cta-band">
  <div class="container">
    <p>Ready to build your first module?</p>
    <div style="display: flex; gap: 12px; flex-wrap: wrap;">
      <a href="/developers/build-a-module" class="btn btn-primary">Step-by-step guide</a>
      <a href="https://github.com/fuzzypeanut/sdk" class="btn btn-outline" target="_blank" rel="noopener">SDK on GitHub</a>
    </div>
  </div>
</section>

<style>
  @import '../_feature-page.css';
  .code-pair {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 20px;
    margin-top: 24px;
  }
  .code-block { display: flex; flex-direction: column; gap: 8px; }
  .code-label {
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .quickstart-section { background: var(--bg); padding: 64px 0; }
  .quickstart-section h2 { font-size: 1.4rem; margin-bottom: 20px; }
</style>
