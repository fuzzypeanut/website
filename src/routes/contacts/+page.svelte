<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Contact Management — FuzzyPeanut</title>
  <meta name="description" content="CardDAV-compatible contacts that sync with every device. Shared team contact books, CRM notes, and full standards compliance." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Home', href: '/' }, { label: 'Contacts' }]} />

<section class="page-hero" style="--color: #059669">
  <div class="container">
    <div class="page-icon">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag" style="background: rgba(5,150,105,0.15); color: #34D399;">Contacts & CRM</div>
      <h1>Contact Management</h1>
      <p>Contacts that live on your server, sync to every device, and work with every standards-compliant client. Team-shared books, private books, and a CRM layer for interaction history.</p>
    </div>
  </div>
</section>

<section class="features-detail">
  <div class="container">
    <div class="feature-grid">
      <div class="feature-card">
        <h3>CardDAV — sync everywhere</h3>
        <p>Standard CardDAV means your contacts sync natively with iOS, Android, macOS, Thunderbird, and any client that speaks vCard. No proprietary sync protocol, no app to install.</p>
      </div>
      <div class="feature-card">
        <h3>Shared team contact books</h3>
        <p>Create shared address books for your entire team — clients, suppliers, partners. Anyone in the team can look up a contact. Changes propagate to all connected devices instantly.</p>
      </div>
      <div class="feature-card">
        <h3>Per-user private books</h3>
        <p>Each user gets their own private contact collection, visible only to them. Team books and personal books coexist without collision. Users choose which book to save contacts to.</p>
      </div>
      <div class="feature-card">
        <h3>CalDAV calendar sync</h3>
        <p>Calendars live alongside contacts in the same CalDAV/CardDAV server (Radicale). One sync configuration covers both. Shared team calendars and individual calendars, all in one place.</p>
      </div>
      <div class="feature-card">
        <h3>CRM notes & history</h3>
        <p>Add timestamped notes to contacts — call summaries, meeting notes, follow-up reminders. Build a lightweight interaction history on top of your address book without a separate CRM tool.</p>
      </div>
      <div class="feature-card">
        <h3>Automatic provisioning</h3>
        <p>Each user's contact collection is created automatically when their account is provisioned. Radicale handles the CalDAV/CardDAV storage; the calendar-api provides the REST interface and access control.</p>
      </div>
    </div>
  </div>
</section>

<section class="how-section">
  <div class="container">
    <h2>Sync setup</h2>
    <div class="config-table">
      <table>
        <thead>
          <tr><th>Client</th><th>Server URL</th></tr>
        </thead>
        <tbody>
          <tr><td>iOS / macOS</td><td><code>https://yourdomain.com/contacts/</code></td></tr>
          <tr><td>Android (DAVx⁵)</td><td><code>https://yourdomain.com/contacts/</code></td></tr>
          <tr><td>Thunderbird</td><td><code>https://yourdomain.com/contacts/</code></td></tr>
          <tr><td>Username</td><td colspan="1">Authentik username</td></tr>
          <tr><td>Password</td><td colspan="1">OIDC token or Authentik password</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</section>

<section class="cta-band">
  <div class="container">
    <p>Own your address book.</p>
    <a href="/get-started" class="btn btn-primary">Installation guide →</a>
  </div>
</section>

<style>
  @import '../_feature-page.css';
  .config-table { margin-top: 24px; overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; max-width: 560px; }
  th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.9rem; }
  th { font-weight: 700; color: var(--text-muted); font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.06em; }
  td code { background: var(--border); padding: 2px 6px; border-radius: 4px; font-size: 0.83rem; }
</style>
