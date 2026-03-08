<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Files & Office — FuzzyPeanut</title>
  <meta name="description" content="S3-compatible file storage, inline document editing via OnlyOffice, and a shared media library — all on your hardware." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Home', href: '/' }, { label: 'Files & Office' }]} />

<section class="page-hero" style="--color: #D97706">
  <div class="container">
    <div class="page-icon">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag" style="background: rgba(217,119,6,0.15); color: #FBBF24;">Files & Office</div>
      <h1>Files &amp; Office</h1>
      <p>Shared file storage with granular access control, inline document editing without leaving the browser, and a team media library. No Office 365 subscription required.</p>
    </div>
  </div>
</section>

<section class="features-detail">
  <div class="container">
    <div class="feature-grid">
      <div class="feature-card">
        <h3>S3-compatible file storage</h3>
        <p>The files-api is a custom Rust service implementing S3-compatible object storage. Files are stored on your hardware. Access is controlled by per-object ACLs — user, group, or email-based principals with read/write/admin roles.</p>
      </div>
      <div class="feature-card">
        <h3>Shared drives</h3>
        <p>Create shared namespaces — a team drive, a project folder, a department store. Invite members, set roles, and control who can read, write, or manage. Granular ACLs cascade from folder to file.</p>
      </div>
      <div class="feature-card">
        <h3>Document editing via OnlyOffice</h3>
        <p>Word documents, spreadsheets, and presentations open and edit inline in the browser via <a href="https://www.onlyoffice.com" target="_blank" rel="noopener">OnlyOffice</a> Community Edition. No desktop installs. No Microsoft account. Files stay on your server.</p>
      </div>
      <div class="feature-card">
        <h3>Media library</h3>
        <p>Team photos and media assets are handled by the media module — an Immich-backed library with automatic organisation, album sharing, and mobile-friendly upload. Photos are stored in the same S3 backend as your files.</p>
      </div>
      <div class="feature-card">
        <h3>Folder operations & ZIP</h3>
        <p>Full folder CRUD, recursive operations, and ZIP download of any folder or selection. Upload large files with chunked transfer. Thumbnails for images are generated lazily and cached.</p>
      </div>
      <div class="feature-card">
        <h3>SHA-256 integrity</h3>
        <p>Every uploaded file is checksummed with SHA-256. Integrity is verified on retrieval. Corruption is detectable immediately — no silent bit-rot.</p>
      </div>
    </div>
  </div>
</section>

<section class="how-section">
  <div class="container">
    <h2>Access control model</h2>
    <div class="acl-explainer">
      <p>ACLs are evaluated in order. The first matching rule wins.</p>
      <ol class="acl-list">
        <li><strong>Object ACL rows</strong> — explicit grants on a specific file or folder for a user, email, or group</li>
        <li><strong>Shared namespace members</strong> — role granted when a user is added to a shared drive</li>
        <li><strong>Owner check</strong> — the user who owns a personal namespace has implicit admin access</li>
        <li><strong>Deny</strong> — no matching rule returns 403, never 404 (access control invariant)</li>
      </ol>
    </div>
  </div>
</section>

<section class="cta-band">
  <div class="container">
    <p>Run your own file server.</p>
    <a href="/get-started" class="btn btn-primary">Installation guide →</a>
  </div>
</section>

<style>
  @import '../_feature-page.css';
  .acl-explainer {
    max-width: 560px;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 28px 24px;
    margin-top: 24px;
  }
  .acl-explainer > p { font-size: 0.9rem; color: var(--text-muted); margin-bottom: 16px; }
  .acl-list { padding-left: 20px; display: flex; flex-direction: column; gap: 10px; }
  .acl-list li { font-size: 0.9rem; color: var(--text-muted); }
  .acl-list strong { color: var(--text); }
</style>
