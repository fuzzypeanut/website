<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>User Management — FuzzyPeanut</title>
  <meta name="description" content="One identity for every tool. Authentik-powered OIDC/SSO with automatic provisioning across all modules." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Home', href: '/' }, { label: 'User Management' }]} />

<section class="page-hero" style="--color: #0891B2">
  <div class="container">
    <div class="page-icon">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag tag-primary">Identity & Access</div>
      <h1>User Management</h1>
      <p>Create a user once. Every module provisions them automatically. Remove a user and everything cleans up behind them. No duplicate accounts, no orphaned mailboxes.</p>
    </div>
  </div>
</section>

<section class="features-detail">
  <div class="container">
    <div class="feature-grid">
      <div class="feature-card">
        <h3>Single Sign-On via Authentik</h3>
        <p>FuzzyPeanut is built on <a href="https://goauthentik.io" target="_blank" rel="noopener">Authentik</a>, a production-grade open-source identity provider. Users authenticate once with OAuth2/OIDC and the session flows transparently to every module. No re-logins, no per-app passwords.</p>
      </div>
      <div class="feature-card">
        <h3>Automatic provisioning</h3>
        <p>When you create a user in Authentik, a webhook fires to the provisioning service, which creates a mailbox in Stalwart, a calendar/contact collection in Radicale, and a files namespace — all in one step. Deletion cascades cleanly.</p>
      </div>
      <div class="feature-card">
        <h3>Group-based access control</h3>
        <p>OIDC tokens carry group membership. Each module gates features on groups: <code>fuzzypeanut-admins</code> for admin access, or any custom group you define. No separate permission systems to keep in sync.</p>
      </div>
      <div class="feature-card">
        <h3>Works with what you have</h3>
        <p>Authentik supports LDAP sync, SAML federation, social login, and MFA. If your organisation already has a directory, it can feed into FuzzyPeanut without replacing anything.</p>
      </div>
      <div class="feature-card">
        <h3>Idempotent operations</h3>
        <p>All provisioning endpoints accept repeated calls safely. Re-run the provisioner after adding a module and existing users get provisioned without creating duplicates.</p>
      </div>
      <div class="feature-card">
        <h3>Audit trail</h3>
        <p>Every login, provisioning event, and admin action flows into the audit log service. PostgreSQL-backed with monthly partitioning, keyset pagination, and CSV export.</p>
      </div>
    </div>
  </div>
</section>

<section class="how-section">
  <div class="container">
    <h2>How user lifecycle works</h2>
    <div class="flow">
      <div class="flow-step">
        <div class="flow-num">1</div>
        <div>
          <h4>Create user in Authentik</h4>
          <p>Add a user via the Authentik admin UI, LDAP sync, or self-registration.</p>
        </div>
      </div>
      <div class="flow-arrow">↓</div>
      <div class="flow-step">
        <div class="flow-num">2</div>
        <div>
          <h4>Webhook fires to provisioning service</h4>
          <p>Authentik sends a <code>user_created</code> event. The provisioning service validates the HMAC signature and dispatches to each module.</p>
        </div>
      </div>
      <div class="flow-arrow">↓</div>
      <div class="flow-step">
        <div class="flow-num">3</div>
        <div>
          <h4>Modules provision in parallel</h4>
          <p>Mailbox, calendar/contact collection, files namespace, and media account are all created. Each module's <code>POST /admin/provision-user</code> endpoint is idempotent.</p>
        </div>
      </div>
      <div class="flow-arrow">↓</div>
      <div class="flow-step">
        <div class="flow-num">4</div>
        <div>
          <h4>User logs in</h4>
          <p>Single OIDC login. The JWT carries the user's ID and groups — every module validates the token independently against Authentik's JWKS endpoint.</p>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="cta-band">
  <div class="container">
    <p>Ready to set this up?</p>
    <a href="/get-started" class="btn btn-primary">Installation guide →</a>
  </div>
</section>

<style>
  @import '../_feature-page.css';
</style>
