<script lang="ts">
  import FeaturePanels from '$lib/components/FeaturePanels.svelte';
</script>

<svelte:head>
  <title>FuzzyPeanut — Self-hosted groupware for small teams</title>
  <meta name="description" content="Email, calendar, contacts, files, and document editing in one self-hosted platform. Open source, MIT licensed, built for teams who own their data." />
</svelte:head>

<!-- Hero -->
<section class="hero">
  <div class="container hero-inner">
    <div class="hero-text">
      <div class="tag tag-accent" style="margin-bottom: 20px;">MIT Licensed · Open Source</div>
      <h1>Groupware your team<br/>actually controls.</h1>
      <p class="hero-sub">
        Email, calendar, contacts, files, and document editing — unified under one login,
        running on your own hardware. No subscriptions. No vendor lock-in. No compromises.
      </p>
      <div class="hero-actions">
        <a href="/get-started" class="btn btn-primary">
          Get Started
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6"/>
          </svg>
        </a>
        <a href="https://github.com/fuzzypeanut" class="btn btn-ghost" target="_blank" rel="noopener">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
          </svg>
          View on GitHub
        </a>
      </div>
      <div class="hero-stats">
        <div class="stat"><span>MIT</span> License</div>
        <div class="stat-divider"></div>
        <div class="stat"><span>6</span> Modules</div>
        <div class="stat-divider"></div>
        <div class="stat"><span>Docker</span> Compose deploy</div>
      </div>
    </div>
    <div class="hero-graphic">
      <img src="/logo.png" alt="FuzzyPeanut" class="hero-logo" />
    </div>
  </div>
</section>

<!-- Feature panels -->
<section class="features">
  <div class="container">
    <div class="section-label">What's inside</div>
    <h2 class="section-title">Everything your team needs,<br/>nothing you don't.</h2>
    <p class="section-sub" style="margin-bottom: 48px;">
      Each module is independent — deploy what you need, skip what you don't.
      All of them share one login.
    </p>
    <FeaturePanels />
  </div>
</section>

<!-- How it works -->
<section class="how-it-works">
  <div class="container">
    <div class="section-label">Architecture</div>
    <h2 class="section-title">A platform, not a pile of apps.</h2>
    <p class="section-sub">
      FuzzyPeanut is a plugin ecosystem built around a lightweight shell and a single identity provider.
      Modules self-register — the shell discovers them automatically.
    </p>

    <div class="arch-grid">
      <div class="arch-card">
        <div class="arch-num">01</div>
        <h3>One login, everywhere</h3>
        <p>Authentik provides OIDC/SSO. Create a user once and every module provisions them automatically via webhook. Remove a user and everything cleans up.</p>
      </div>
      <div class="arch-card">
        <div class="arch-num">02</div>
        <h3>Modules are independent</h3>
        <p>No module depends on another. Deploy just email, or just files, or all six. Modules communicate only through the SDK event bus — never direct imports.</p>
      </div>
      <div class="arch-card">
        <div class="arch-num">03</div>
        <h3>One compose file away</h3>
        <p>Every module ships a <code>docker-compose.yml</code> and a <code>manifest.json</code>. Run it and it registers with the shell automatically. No manual wiring.</p>
      </div>
      <div class="arch-card">
        <div class="arch-num">04</div>
        <h3>Extend with your own</h3>
        <p>The TypeScript SDK is the module contract. Build a custom module for your specific needs, ship it as a Docker container, and it becomes a first-class citizen in the shell.</p>
      </div>
    </div>
  </div>
</section>

<!-- Quick install -->
<section class="install">
  <div class="container">
    <div class="install-inner">
      <div class="install-text">
        <div class="section-label">Quick Start</div>
        <h2 class="section-title">Up in minutes.</h2>
        <p>
          Three commands. That's it. A full groupware stack running locally,
          ready to configure and deploy.
        </p>
        <a href="/get-started" class="btn btn-primary" style="margin-top: 24px;">
          Full installation guide →
        </a>
      </div>
      <div class="install-code">
        <pre><span class="comment"># Clone and configure</span>
<span class="sym">git</span> <span class="key">clone</span> <span class="str">https://github.com/fuzzypeanut/deploy</span>
<span class="sym">cd</span> deploy &amp;&amp; <span class="sym">cp</span> .env.example .env

<span class="comment"># Edit .env with your domain and secrets</span>
<span class="sym">$EDITOR</span> .env

<span class="comment"># Start the stack</span>
<span class="sym">docker compose</span> <span class="key">-f</span> docker-compose.yml up <span class="key">-d</span></pre>
      </div>
    </div>
  </div>
</section>

<!-- For developers -->
<section class="for-devs">
  <div class="container for-devs-inner">
    <div class="devs-text">
      <div class="section-label">For Developers</div>
      <h2 class="section-title">Build the module your client actually needs.</h2>
      <p>
        The FuzzyPeanut SDK provides a clean TypeScript contract. Auth, navigation, events,
        notifications — all available from day one. Your module, your business logic,
        plugged into a fully-featured groupware platform.
      </p>
      <div class="devs-links">
        <a href="/developers" class="btn btn-primary">Read the SDK docs</a>
        <a href="https://github.com/fuzzypeanut/sdk" class="btn btn-outline" target="_blank" rel="noopener">View on GitHub</a>
      </div>
    </div>
    <div class="devs-code">
      <pre>{`// Your module entry point
import { getSDK } from '@fuzzypeanut/sdk';

export default {
  mount(target: HTMLElement, props: Record<string, unknown>) {
    const sdk = getSDK();
    const { user } = sdk.auth.getSession();

    // Your Svelte component, your logic
    return new MyModule({ target, props: { sdk, user, ...props } });
  },
  unmount(instance: unknown) {
    (instance as any).$destroy();
  }
};`}</pre>
    </div>
  </div>
</section>

<!-- CTA -->
<section class="cta-section">
  <div class="container">
    <div class="cta-box">
      <img src="/logo.png" alt="" class="cta-logo" aria-hidden="true" />
      <h2>Ready to own your stack?</h2>
      <p>Open source, MIT licensed. Run it on a $5 VPS or your own hardware.</p>
      <div class="cta-actions">
        <a href="/get-started" class="btn btn-primary">Get Started</a>
        <a href="/docs" class="btn btn-ghost">Read the Docs</a>
      </div>
    </div>
  </div>
</section>

<style>
  /* Hero */
  .hero {
    background: var(--hero-bg);
    padding: 100px 0 80px;
    overflow: hidden;
  }
  .hero-inner {
    display: flex;
    align-items: center;
    gap: 64px;
  }
  .hero-text { flex: 1; }
  .hero-text h1 {
    font-size: clamp(2.4rem, 5vw, 3.6rem);
    color: #fff;
    margin-bottom: 20px;
    letter-spacing: -0.03em;
  }
  .hero-sub {
    font-size: 1.1rem;
    color: rgba(255,255,255,0.65);
    max-width: 520px;
    margin-bottom: 36px;
    line-height: 1.7;
  }
  .hero-actions { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 40px; }
  .hero-stats {
    display: flex;
    align-items: center;
    gap: 20px;
    flex-wrap: wrap;
  }
  .stat {
    font-size: 0.85rem;
    color: rgba(255,255,255,0.5);
  }
  .stat span { color: rgba(255,255,255,0.85); font-weight: 600; }
  .stat-divider { width: 1px; height: 14px; background: rgba(255,255,255,0.15); }
  .hero-graphic {
    flex-shrink: 0;
    width: 240px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .hero-logo {
    width: 200px;
    filter: brightness(0) invert(1);
    opacity: 0.9;
  }

  /* Features */
  .features { background: var(--bg); }

  /* How it works */
  .how-it-works { background: var(--surface); }
  .arch-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 24px;
    margin-top: 48px;
  }
  .arch-card {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 28px 24px;
  }
  .arch-num {
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    color: var(--primary);
    margin-bottom: 14px;
  }
  .arch-card h3 { font-size: 1rem; margin-bottom: 10px; }
  .arch-card p { font-size: 0.9rem; color: var(--text-muted); }

  /* Install */
  .install { background: var(--hero-bg); padding: 80px 0; }
  .install-inner {
    display: flex;
    gap: 64px;
    align-items: center;
    flex-wrap: wrap;
  }
  .install-text { flex: 1; min-width: 260px; }
  .install-text .section-label { color: var(--accent); }
  .install-text h2, .install-text p { color: rgba(255,255,255,0.85); }
  .install-text p { color: rgba(255,255,255,0.55); font-size: 1rem; }
  .install-code { flex: 1; min-width: 300px; }
  .install-code pre { border: 1px solid rgba(255,255,255,0.08); }

  /* For devs */
  .for-devs { background: var(--bg); }
  .for-devs-inner {
    display: flex;
    gap: 64px;
    align-items: flex-start;
    flex-wrap: wrap;
  }
  .devs-text { flex: 1; min-width: 260px; }
  .devs-text p { color: var(--text-muted); margin-top: 16px; font-size: 1rem; }
  .devs-links { display: flex; gap: 12px; margin-top: 28px; flex-wrap: wrap; }
  .devs-code { flex: 1; min-width: 320px; }

  /* CTA */
  .cta-section { background: var(--surface); padding: 80px 0; }
  .cta-box {
    background: linear-gradient(135deg, #0f1e2e 0%, #0e2a3a 100%);
    border-radius: var(--radius-lg);
    padding: 64px 48px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }
  .cta-logo {
    width: 60px;
    filter: brightness(0) invert(1);
    opacity: 0.85;
    margin-bottom: 8px;
  }
  .cta-box h2 { color: #fff; font-size: 2rem; }
  .cta-box p { color: rgba(255,255,255,0.55); font-size: 1rem; }
  .cta-actions { display: flex; gap: 12px; margin-top: 8px; flex-wrap: wrap; justify-content: center; }

  @media (max-width: 768px) {
    .hero { padding: 64px 0 60px; }
    .hero-inner { flex-direction: column-reverse; gap: 32px; }
    .hero-graphic { width: 100%; }
    .hero-logo { width: 120px; margin: 0 auto; }
    .install-inner { flex-direction: column; gap: 40px; }
    .for-devs-inner { flex-direction: column; gap: 40px; }
    .cta-box { padding: 40px 24px; }
  }
</style>
