<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Calendar — FuzzyPeanut</title>
  <meta name="description" content="CalDAV calendar server with team shared calendars, recurring events, and native sync to iOS, Android, Thunderbird, and Outlook." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Home', href: '/' }, { label: 'Calendar' }]} />

<section class="page-hero" style="--color: #0EA5E9">
  <div class="container">
    <div class="page-icon">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag" style="background: rgba(14,165,233,0.15); color: #38BDF8;">Calendar</div>
      <h1>Calendar</h1>
      <p>A proper CalDAV calendar server that syncs to every device, supports shared team calendars, and works with any standards-compliant client — without subscriptions or cloud lock-in.</p>
    </div>
  </div>
</section>

<section class="features-detail">
  <div class="container">
    <div class="feature-grid">
      <div class="feature-card">
        <h3>CalDAV — sync natively</h3>
        <p>Standard CalDAV means your calendar syncs natively with iOS, Android (via DAVx⁵), macOS Calendar, Thunderbird, and Outlook. No proprietary app, no API key — just a URL and your credentials.</p>
      </div>
      <div class="feature-card">
        <h3>Shared team calendars</h3>
        <p>Create shared calendars visible to your entire team or specific groups. Team events, company holidays, on-call schedules — all in one place, synced to everyone's calendar client automatically.</p>
      </div>
      <div class="feature-card">
        <h3>Per-user private calendars</h3>
        <p>Every user gets their own private calendar collection, visible only to them. Team calendars and personal calendars coexist without conflict. Users can subscribe to whichever shared calendars they need.</p>
      </div>
      <div class="feature-card">
        <h3>Recurring events & timezones</h3>
        <p>Full RRULE support for daily, weekly, monthly, and yearly recurrences with exception handling. Timezone-aware event storage — events display correctly regardless of where your team members are located.</p>
      </div>
      <div class="feature-card">
        <h3>Radicale — proven storage</h3>
        <p>Backed by Radicale, a battle-tested Python CalDAV/CardDAV server. Lightweight, reliable, and stores events as standard iCalendar (.ics) files. No database required for the calendar store itself.</p>
      </div>
      <div class="feature-card">
        <h3>Automatic provisioning</h3>
        <p>Each user's calendar collection is created automatically when their Authentik account is provisioned. No manual setup — new team members have a working calendar from day one.</p>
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
          <tr><td>iOS / macOS Calendar</td><td><code>https://yourdomain.com/calendar/</code></td></tr>
          <tr><td>Android (DAVx⁵)</td><td><code>https://yourdomain.com/calendar/</code></td></tr>
          <tr><td>Thunderbird</td><td><code>https://yourdomain.com/calendar/</code></td></tr>
          <tr><td>Outlook (via plugin)</td><td><code>https://yourdomain.com/calendar/</code></td></tr>
          <tr><td>Username</td><td>Authentik username</td></tr>
          <tr><td>Password</td><td>OIDC token or Authentik password</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</section>

<section class="cta-band">
  <div class="container">
    <p>Your calendar, on your server.</p>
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
