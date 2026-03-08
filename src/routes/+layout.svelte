<script lang="ts">
  import '../app.css';
  import { page } from '$app/stores';

  let { children } = $props();

  let menuOpen = $state(false);

  const navLinks = [
    { href: '/user-management', label: 'Users' },
    { href: '/email',           label: 'Email' },
    { href: '/contacts',        label: 'Contacts' },
    { href: '/calendar',        label: 'Calendar' },
    { href: '/files-office',    label: 'Files & Office' },
    { href: '/developers',      label: 'Developers' },
    { href: '/docs',            label: 'Docs' },
  ];
</script>

<nav class="site-nav">
  <div class="container nav-inner">
    <a href="/" class="nav-logo">
      <img src="/logo.png" alt="FuzzyPeanut" height="36" />
      <span>FuzzyPeanut</span>
    </a>

    <ul class="nav-links" class:open={menuOpen}>
      {#each navLinks as link}
        <li>
          <a
            href={link.href}
            class:active={$page.url.pathname.startsWith(link.href)}
            onclick={() => menuOpen = false}
          >{link.label}</a>
        </li>
      {/each}
    </ul>

    <div class="nav-actions">
      <a href="/get-started" class="btn btn-primary btn-sm">Get Started</a>
      <a
        href="https://github.com/fuzzypeanut"
        class="btn btn-outline btn-sm"
        target="_blank"
        rel="noopener"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
        </svg>
        GitHub
      </a>
      <button class="hamburger" onclick={() => menuOpen = !menuOpen} aria-label="Menu">
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
</nav>

<main>
  {@render children()}
</main>

<footer class="site-footer">
  <div class="container footer-inner">
    <div class="footer-brand">
      <img src="/logo.png" alt="FuzzyPeanut" height="32" />
      <p>Self-hosted groupware for small teams.</p>
      <p class="footer-license">MIT License · Copyright © 2026 Matt Wiseman</p>
    </div>
    <div class="footer-links">
      <div class="footer-col">
        <h4>Platform</h4>
        <a href="/user-management">User Management</a>
        <a href="/email">Email</a>
        <a href="/contacts">Contacts</a>
        <a href="/calendar">Calendar</a>
        <a href="/files-office">Files & Office</a>
        <a href="/developers">Developers</a>
      </div>
      <div class="footer-col">
        <h4>Deploy</h4>
        <a href="/get-started">Docker Compose</a>
        <a href="/deploy/gcp-vm">GCP (VM)</a>
        <a href="/deploy/aws-vm">AWS (EC2)</a>
        <a href="/deploy/do-droplet">DigitalOcean (Droplet)</a>
        <a href="/deploy/linode-vm">Linode (VM)</a>
        <a href="/deploy/kubernetes">Kubernetes</a>
        <a href="/deploy/gcp">GKE</a>
        <a href="/deploy/aws">EKS</a>
        <a href="/deploy/digitalocean">DOKS</a>
        <a href="/deploy/linode">LKE</a>
      </div>
      <div class="footer-col">
        <h4>Resources</h4>
        <a href="/docs">Documentation</a>
        <a href="https://github.com/fuzzypeanut" target="_blank" rel="noopener">GitHub</a>
        <a href="/developers">SDK & Modules</a>
        <a href="/about">About</a>
      </div>
    </div>
  </div>
</footer>

<style>
  .site-nav {
    position: sticky;
    top: 0;
    z-index: 100;
    height: var(--nav-h);
    background: rgba(253, 250, 247, 0.92);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border);
  }
  .nav-inner {
    display: flex;
    align-items: center;
    gap: 32px;
    height: 100%;
  }
  .nav-logo {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 800;
    font-size: 1.1rem;
    flex-shrink: 0;
    letter-spacing: -0.03em;
  }
  .nav-logo img { filter: none; }
  .nav-links {
    display: flex;
    list-style: none;
    gap: 4px;
    flex: 1;
  }
  .nav-links a {
    padding: 6px 14px;
    border-radius: var(--radius-sm);
    font-size: 0.9rem;
    font-weight: 500;
    color: var(--text-muted);
    transition: all 0.15s;
  }
  .nav-links a:hover, .nav-links a.active {
    color: var(--text);
    background: var(--surface-warm);
  }
  .nav-actions {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
  }
  .btn-sm { padding: 8px 16px; font-size: 0.85rem; }
  .hamburger {
    display: none;
    flex-direction: column;
    gap: 5px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
  }
  .hamburger span {
    display: block;
    width: 22px;
    height: 2px;
    background: var(--text);
    border-radius: 2px;
    transition: all 0.2s;
  }

  /* Footer */
  .site-footer {
    background: var(--hero-bg);
    color: rgba(255,255,255,0.75);
    padding: 64px 0 40px;
  }
  .footer-inner {
    display: flex;
    gap: 64px;
    flex-wrap: wrap;
  }
  .footer-brand {
    flex: 1;
    min-width: 220px;
  }
  .footer-brand img {
    filter: brightness(0) invert(1);
    opacity: 0.9;
    margin-bottom: 14px;
  }
  .footer-brand p { font-size: 0.9rem; color: rgba(255,255,255,0.55); }
  .footer-license { margin-top: 8px; font-size: 0.8rem !important; }
  .footer-links {
    display: flex;
    gap: 48px;
  }
  .footer-col {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .footer-col h4 {
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.4);
    margin-bottom: 4px;
  }
  .footer-col a {
    font-size: 0.9rem;
    color: rgba(255,255,255,0.65);
    transition: color 0.15s;
  }
  .footer-col a:hover { color: #fff; }

  /* Compress nav on mid-range screens before hamburger kicks in */
  @media (max-width: 1100px) {
    .nav-inner { gap: 8px; }
    .nav-links { gap: 0; }
    .nav-links a { padding: 5px 8px; font-size: 0.82rem; }
  }
  @media (max-width: 960px) {
    .nav-logo span { display: none; }
    .nav-links a { padding: 5px 6px; font-size: 0.8rem; }
    /* hide GitHub button to save space */
    .nav-actions a[href*="github"] { display: none; }
  }

  @media (max-width: 820px) {
    .nav-links {
      display: none;
      position: absolute;
      top: var(--nav-h);
      left: 0; right: 0;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      flex-direction: column;
      padding: 12px 20px 20px;
      gap: 2px;
      box-shadow: var(--shadow);
    }
    .nav-links.open { display: flex; }
    .hamburger { display: flex; }
    /* restore GitHub in mobile menu */
    .nav-actions a[href*="github"] { display: flex; }
    .nav-logo span { display: inline; }
  }
  @media (max-width: 600px) {
    .footer-inner { flex-direction: column; gap: 40px; }
  }
</style>
