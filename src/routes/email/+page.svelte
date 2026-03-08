<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Email — FuzzyPeanut</title>
  <meta name="description" content="A real mail server you own. Stalwart-powered SMTP/IMAP/JMAP with automatic mailbox provisioning." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Home', href: '/' }, { label: 'Email' }]} />

<section class="page-hero" style="--color: #7C3AED">
  <div class="container">
    <div class="page-icon">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag" style="background: rgba(124,58,237,0.15); color: #A78BFA;">Email</div>
      <h1>Email</h1>
      <p>A real mail server, running on your hardware. SMTP, IMAP, and JMAP — fully provisioned the moment a user is created. Works with any client, or the built-in webmail.</p>
    </div>
  </div>
</section>

<section class="features-detail">
  <div class="container">
    <div class="feature-grid">
      <div class="feature-card">
        <h3>Powered by Stalwart</h3>
        <p><a href="https://stalw.art" target="_blank" rel="noopener">Stalwart</a> is a modern, Rust-built mail server implementing SMTP, IMAP4, and JMAP. It's fast, memory-efficient, and supports all the features a team needs — without the legacy complexity of older mail systems.</p>
      </div>
      <div class="feature-card">
        <h3>Automatic mailbox provisioning</h3>
        <p>When a user is created in Authentik, their mailbox is provisioned automatically via Stalwart's admin API. No manual steps. When a user is removed, their mailbox is cleaned up. The provisioning service handles all of it.</p>
      </div>
      <div class="feature-card">
        <h3>Any email client</h3>
        <p>Standard IMAP and SMTP means your users can use Thunderbird, Apple Mail, Outlook, or any mobile mail client. There's no lock-in to the built-in webmail — it's just another IMAP client.</p>
      </div>
      <div class="feature-card">
        <h3>JMAP support</h3>
        <p>JMAP (JSON Meta Application Protocol) is the modern alternative to IMAP — faster sync, better mobile support, and a cleaner API for building integrations. The built-in webmail uses JMAP under the hood.</p>
      </div>
      <div class="feature-card">
        <h3>Shared mailboxes & aliases</h3>
        <p>Create team mailboxes (support@, info@) shared across multiple users. Configure aliases and catch-all addresses. Stalwart's admin API exposes full control over every mailbox configuration.</p>
      </div>
      <div class="feature-card">
        <h3>Spam & transport</h3>
        <p>Stalwart includes built-in spam filtering and supports standard transport security (STARTTLS, DKIM, SPF, DMARC). Configure your DNS records and send from your own domain with full deliverability control.</p>
      </div>
    </div>
  </div>
</section>

<section class="how-section">
  <div class="container">
    <h2>Client setup</h2>
    <div class="config-table">
      <table>
        <thead>
          <tr><th>Setting</th><th>Value</th></tr>
        </thead>
        <tbody>
          <tr><td>IMAP server</td><td><code>mail.yourdomain.com</code></td></tr>
          <tr><td>IMAP port</td><td><code>993</code> (TLS)</td></tr>
          <tr><td>SMTP server</td><td><code>mail.yourdomain.com</code></td></tr>
          <tr><td>SMTP port</td><td><code>587</code> (STARTTLS)</td></tr>
          <tr><td>Username</td><td><code>user@yourdomain.com</code></td></tr>
          <tr><td>Password</td><td>Authentik account password</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</section>

<section class="cta-band">
  <div class="container">
    <p>Ready to send from your own domain?</p>
    <a href="/get-started" class="btn btn-primary">Installation guide →</a>
  </div>
</section>

<style>
  @import '../_feature-page.css';
  .config-table { margin-top: 24px; overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; max-width: 520px; }
  th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.9rem; }
  th { font-weight: 700; color: var(--text-muted); font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.06em; }
  td code { background: var(--border); padding: 2px 6px; border-radius: 4px; font-size: 0.83rem; }
</style>
