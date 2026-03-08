<script lang="ts">
  interface Panel {
    id:        string;
    title:     string;
    shortDesc: string;
    detail:    string;
    href:      string;
    iconPath:  string;
    color:     string;
  }

  const panels: Panel[] = [
    {
      id:        'users',
      title:     'User Management',
      shortDesc: 'One identity, every tool.',
      detail:    'Create a user once and they instantly have email, calendar, contacts, files, and media. Powered by Authentik — enterprise-grade OIDC/SSO with group-based access control. No duplicate accounts, no password proliferation.',
      href:      '/user-management',
      color:     '#0891B2',
      iconPath:  'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
    },
    {
      id:        'email',
      title:     'Email',
      shortDesc: 'A real mail server, yours.',
      detail:    'Full SMTP/IMAP/JMAP stack via Stalwart — one of the fastest mail servers available. Mailboxes are provisioned automatically when users are created. Works with any email client or the built-in webmail. Shared mailboxes, aliases, and catch-all addresses included.',
      href:      '/email',
      color:     '#7C3AED',
      iconPath:  'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
    },
    {
      id:        'contacts',
      title:     'Contact Management',
      shortDesc: 'Contacts, shared and synced.',
      detail:    'CardDAV-compatible contact books that sync with phones, desktops, and any standards-compliant client. Team-shared contact books, per-user private books, and a full CRM layer for notes and interaction history. Own your address book.',
      href:      '/contacts',
      color:     '#059669',
      iconPath:  'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01',
    },
    {
      id:        'calendar',
      title:     'Calendar',
      shortDesc: 'Shared scheduling, synced everywhere.',
      detail:    'CalDAV calendar server via Radicale — syncs natively with iOS, Android, Thunderbird, and Outlook. Team shared calendars alongside per-user private ones. Recurring events, multi-day spans, and timezone-aware scheduling. No subscription required.',
      href:      '/calendar',
      color:     '#0EA5E9',
      iconPath:  'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    },
    {
      id:        'files',
      title:     'Files & Office',
      shortDesc: 'Files, docs, and media — integrated.',
      detail:    'S3-compatible file storage with folder permissions, shared drives, and granular ACLs. Inline document editing via OnlyOffice — no installs, no Office 365 subscription. Media library for team photos and assets. Everything stored on your hardware.',
      href:      '/files-office',
      color:     '#D97706',
      iconPath:  'M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z',
    },
    {
      id:        'developers',
      title:     'Your Own Components',
      shortDesc: 'Build anything. Plug it in.',
      detail:    'The FuzzyPeanut SDK gives developers a clean contract to build custom modules. Auth, navigation, events, notifications — all wired up. Deploy a Docker Compose service with a manifest.json and the shell discovers it automatically. Build the module your client actually needs.',
      href:      '/developers',
      color:     '#DB2777',
      iconPath:  'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
    },
  ];

  let activeIndex = $state(0);
</script>

<div class="fp-panels">
  <!-- Vertical step indicator -->
  <div class="fp-stepper" role="tablist" aria-label="Feature areas">
    {#each panels as panel, i}
      <button
        role="tab"
        aria-selected={activeIndex === i}
        aria-label={panel.title}
        class="fp-step"
        class:active={activeIndex === i}
        style="--color: {panel.color}"
        onclick={() => activeIndex = i}
      ></button>
    {/each}
  </div>

  <div class="fp-content">
    <!-- Panel row -->
    <div class="fp-row">
      {#each panels as panel, i}
        {#if i > 0}
          <div class="fp-arrow" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6"/>
            </svg>
          </div>
        {/if}

        <button
          class="fp-panel"
          class:active={activeIndex === i}
          style="--color: {panel.color}"
          onclick={() => activeIndex = i}
          aria-pressed={activeIndex === i}
        >
          <div class="fp-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d={panel.iconPath}/>
            </svg>
          </div>
          <h3>{panel.title}</h3>
          <p>{panel.shortDesc}</p>
        </button>
      {/each}
    </div>

    <!-- Detail pane -->
    <div class="fp-detail" style="--color: {panels[activeIndex].color}">
      <div class="fp-detail-bar"></div>
      <div class="fp-detail-body">
        <p>{panels[activeIndex].detail}</p>
        <a href={panels[activeIndex].href} class="fp-learn-more">
          Learn more
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6"/>
          </svg>
        </a>
      </div>
    </div>
  </div>
</div>

<style>
  .fp-panels {
    display: flex;
    gap: 24px;
    align-items: flex-start;
    width: 100%;
  }

  /* Vertical stepper dots */
  .fp-stepper {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-top: 28px;
    flex-shrink: 0;
  }
  .fp-step {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--border);
    border: none;
    cursor: pointer;
    transition: all 0.2s ease;
    padding: 0;
  }
  .fp-step.active {
    background: var(--color);
    transform: scale(1.4);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--color) 20%, transparent);
  }
  .fp-step:hover:not(.active) { background: var(--text-faint); transform: scale(1.2); }

  .fp-content { flex: 1; min-width: 0; }

  /* Panel row */
  .fp-row {
    display: flex;
    align-items: stretch;
    gap: 0;
    overflow-x: auto;
    scrollbar-width: none;
    padding-bottom: 2px;
  }
  .fp-row::-webkit-scrollbar { display: none; }

  .fp-arrow {
    display: flex;
    align-items: center;
    color: var(--border);
    flex-shrink: 0;
    padding: 0 4px;
    margin-top: -16px;
  }

  .fp-panel {
    flex: 1;
    min-width: 140px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    padding: 20px 18px;
    background: var(--surface);
    border: 2px solid var(--border);
    border-radius: var(--radius);
    cursor: pointer;
    text-align: left;
    transition: all 0.2s ease;
    position: relative;
    overflow: hidden;
  }
  .fp-panel::after {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--color);
    opacity: 0;
    transition: opacity 0.2s;
  }
  .fp-panel:hover { border-color: var(--color); transform: translateY(-2px); box-shadow: var(--shadow); }
  .fp-panel.active {
    border-color: var(--color);
    background: color-mix(in srgb, var(--color) 6%, white);
    box-shadow: 0 4px 20px color-mix(in srgb, var(--color) 18%, transparent);
  }

  .fp-icon {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--color) 12%, white);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color);
    flex-shrink: 0;
  }
  .fp-panel.active .fp-icon {
    background: var(--color);
    color: white;
  }

  .fp-panel h3 {
    font-size: 0.9rem;
    font-weight: 700;
    color: var(--text);
    letter-spacing: -0.01em;
  }
  .fp-panel p {
    font-size: 0.78rem;
    color: var(--text-muted);
    line-height: 1.4;
  }

  /* Detail pane */
  .fp-detail {
    margin-top: 16px;
    border-radius: var(--radius);
    background: var(--surface);
    border: 1px solid var(--border);
    display: flex;
    overflow: hidden;
    box-shadow: var(--shadow-sm);
  }
  .fp-detail-bar {
    width: 5px;
    background: var(--color);
    flex-shrink: 0;
    border-radius: 4px 0 0 4px;
  }
  .fp-detail-body {
    padding: 20px 24px;
    display: flex;
    align-items: center;
    gap: 24px;
    flex-wrap: wrap;
  }
  .fp-detail-body p {
    flex: 1;
    min-width: 240px;
    font-size: 0.92rem;
    color: var(--text-muted);
    line-height: 1.65;
  }
  .fp-learn-more {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 10px 20px;
    background: var(--color);
    color: white;
    border-radius: var(--radius-sm);
    font-size: 0.88rem;
    font-weight: 600;
    transition: all 0.15s;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .fp-learn-more:hover { filter: brightness(1.1); transform: translateY(-1px); }

  @media (max-width: 900px) {
    .fp-panels { flex-direction: column; }
    .fp-stepper { flex-direction: row; padding-top: 0; padding-left: 4px; }
    .fp-row { gap: 8px; }
    .fp-arrow { display: none; }
    .fp-panel { min-width: 120px; padding: 14px 12px; }
    .fp-panel p { display: none; }
    .fp-icon { width: 36px; height: 36px; }
  }

  @media (max-width: 600px) {
    .fp-row { flex-wrap: wrap; }
    .fp-panel { min-width: calc(50% - 8px); flex: unset; }
    .fp-panel p { display: block; }
  }
</style>
