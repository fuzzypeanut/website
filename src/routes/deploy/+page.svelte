<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Deploy — FuzzyPeanut</title>
  <meta name="description" content="Deploy FuzzyPeanut on Docker Compose, a cloud VM with managed services, or Kubernetes. GCP, AWS, DigitalOcean, and Linode guides." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Docs', href: '/docs' }, { label: 'Deploy' }]} />

<section class="deploy-hero">
  <div class="container">
    <div class="tag tag-primary" style="margin-bottom: 16px;">Deployment</div>
    <h1>Deploy FuzzyPeanut</h1>
    <p>From a single VPS to a managed Kubernetes cluster. Choose the deployment model that fits your team.</p>
  </div>
</section>

<section class="deploy-options">
  <div class="container">
    <div class="options-grid">

      <a href="/get-started" class="option-card option-compose">
        <div class="option-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
          </svg>
        </div>
        <div class="option-body">
          <div class="option-label">Recommended for small teams</div>
          <h2>Docker Compose</h2>
          <p>The simplest path. One <code>.env</code> file, one <code>docker compose up</code> command. Runs on any VPS, bare metal, or homelab. No orchestration overhead.</p>
          <ul>
            <li>Single machine deployment</li>
            <li>Minimal ops overhead</li>
            <li>Full module support</li>
            <li>~2 GB RAM for base stack</li>
          </ul>
          <div class="option-cta">Quick Start Guide →</div>
        </div>
      </a>

      <a href="#cloud-vm" class="option-card option-vm">
        <div class="option-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
          </svg>
        </div>
        <div class="option-body">
          <div class="option-label">Sweet spot for cloud teams</div>
          <h2>Cloud VM + Managed Services</h2>
          <p>Docker Compose on a cloud VM, with managed PostgreSQL and S3-compatible object storage. Managed DB backups and HA storage — without Kubernetes complexity.</p>
          <ul>
            <li>GCP, AWS, DigitalOcean, Linode</li>
            <li>Managed database backups</li>
            <li>S3-compatible object storage</li>
            <li>~$38–87/mo depending on cloud</li>
          </ul>
          <div class="option-cta">Cloud VM Guides →</div>
        </div>
      </a>

      <a href="/deploy/kubernetes" class="option-card option-k8s">
        <div class="option-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
          </svg>
        </div>
        <div class="option-body">
          <div class="option-label">For scale & resilience</div>
          <h2>Kubernetes</h2>
          <p>Deploy via Helm chart on any CNCF-conformant cluster. Horizontal scaling, rolling updates, and integration with cloud-managed databases and storage.</p>
          <ul>
            <li>Horizontal pod autoscaling</li>
            <li>Rolling deployments</li>
            <li>Managed DB & storage integration</li>
            <li>Multi-node resilience</li>
          </ul>
          <div class="option-cta">Kubernetes Guide →</div>
        </div>
      </a>

    </div>
  </div>
</section>

<section id="cloud-vm" class="cloud-section">
  <div class="container">
    <div class="section-label">Cloud VM + Managed Services</div>
    <h2 class="section-title">Docker Compose on a cloud VM</h2>
    <p class="section-sub">Run Docker Compose on a VM while offloading PostgreSQL and object storage to cloud-managed services. Managed backups and geo-redundant storage, without Kubernetes.</p>

    <div class="cloud-grid">

      <a href="/deploy/gcp-vm" class="cloud-card">
        <div class="cloud-logo gcp-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
        <h3>GCP (Compute Engine)</h3>
        <p>e2-standard-2 VM with Cloud SQL (PostgreSQL 16) and Google Cloud Storage via HMAC keys for S3-compatible access.</p>
        <ul class="cloud-features">
          <li>Compute Engine VM</li>
          <li>Cloud SQL PostgreSQL 16</li>
          <li>GCS + HMAC keys (S3 API)</li>
          <li>~$82–87/mo</li>
        </ul>
        <span class="cloud-cta">GCP VM Guide →</span>
      </a>

      <a href="/deploy/aws-vm" class="cloud-card">
        <div class="cloud-logo aws-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
          </svg>
        </div>
        <h3>AWS (EC2)</h3>
        <p>t3.medium EC2 instance with RDS PostgreSQL and S3 for object storage. IAM user with scoped bucket policy.</p>
        <ul class="cloud-features">
          <li>EC2 t3.medium</li>
          <li>RDS PostgreSQL 16</li>
          <li>S3 + IAM scoped access</li>
          <li>~$53–65/mo</li>
        </ul>
        <span class="cloud-cta">AWS VM Guide →</span>
      </a>

      <a href="/deploy/do-droplet" class="cloud-card">
        <div class="cloud-logo do-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>
          </svg>
        </div>
        <h3>DigitalOcean (Droplet)</h3>
        <p>s-2vcpu-4gb Droplet with Managed PostgreSQL and Spaces S3-compatible object storage. Simplest setup of the four.</p>
        <ul class="cloud-features">
          <li>Droplet s-2vcpu-4gb</li>
          <li>Managed PostgreSQL</li>
          <li>Spaces (S3-compatible)</li>
          <li>~$44/mo</li>
        </ul>
        <span class="cloud-cta">Droplet Guide →</span>
      </a>

      <a href="/deploy/linode-vm" class="cloud-card">
        <div class="cloud-logo linode-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
        <h3>Linode (Compute)</h3>
        <p>g6-standard-2 Linode with Managed Database, S3-compatible Object Storage, and optional Block Storage for media.</p>
        <ul class="cloud-features">
          <li>g6-standard-2 Linode</li>
          <li>Managed PostgreSQL</li>
          <li>Object Storage (S3)</li>
          <li>~$38–48/mo</li>
        </ul>
        <span class="cloud-cta">Linode VM Guide →</span>
      </a>

    </div>
  </div>
</section>

<section class="cloud-section cloud-section-k8s">
  <div class="container">
    <div class="section-label">Managed Kubernetes</div>
    <h2 class="section-title">Cloud-specific Kubernetes guides</h2>
    <p class="section-sub">Step-by-step guides for deploying on the major managed Kubernetes platforms, including cloud-native storage and database integration.</p>

    <div class="cloud-grid">

      <a href="/deploy/gcp" class="cloud-card">
        <div class="cloud-logo gcp-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
        <h3>Google Cloud (GKE)</h3>
        <p>Google Kubernetes Engine with Cloud SQL (PostgreSQL), Google Cloud Storage, and GKE Autopilot for a fully-managed experience.</p>
        <ul class="cloud-features">
          <li>GKE Autopilot or Standard</li>
          <li>Cloud SQL for PostgreSQL</li>
          <li>GCS / Filestore storage</li>
          <li>Cloud Armor & IAP</li>
        </ul>
        <span class="cloud-cta">GKE Guide →</span>
      </a>

      <a href="/deploy/aws" class="cloud-card">
        <div class="cloud-logo aws-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
          </svg>
        </div>
        <h3>Amazon Web Services (EKS)</h3>
        <p>Elastic Kubernetes Service with RDS Aurora PostgreSQL, S3 for object storage, and ALB ingress for production-grade deployments.</p>
        <ul class="cloud-features">
          <li>EKS Managed Node Groups</li>
          <li>RDS Aurora PostgreSQL</li>
          <li>S3 object storage</li>
          <li>ALB Ingress Controller</li>
        </ul>
        <span class="cloud-cta">EKS Guide →</span>
      </a>

      <a href="/deploy/digitalocean" class="cloud-card">
        <div class="cloud-logo do-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>
          </svg>
        </div>
        <h3>DigitalOcean (DOKS)</h3>
        <p>DigitalOcean Kubernetes with Managed PostgreSQL, Spaces object storage (S3-compatible), and the simplest pricing model of the three.</p>
        <ul class="cloud-features">
          <li>DOKS managed cluster</li>
          <li>Managed PostgreSQL</li>
          <li>Spaces (S3-compatible)</li>
          <li>Best price-to-simplicity ratio</li>
        </ul>
        <span class="cloud-cta">DOKS Guide →</span>
      </a>

      <a href="/deploy/linode" class="cloud-card">
        <div class="cloud-logo linode-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
        <h3>Linode / Akamai (LKE)</h3>
        <p>Linode Kubernetes Engine with Managed Databases for PostgreSQL, Object Storage (S3-compatible), and transparent, predictable pricing.</p>
        <ul class="cloud-features">
          <li>LKE managed cluster</li>
          <li>Managed PostgreSQL (HA)</li>
          <li>Object Storage (S3-compatible)</li>
          <li>Linode Block Storage CSI</li>
        </ul>
        <span class="cloud-cta">LKE Guide →</span>
      </a>

    </div>
  </div>
</section>

<section class="compare-section">
  <div class="container">
    <h2>Choosing a deployment model</h2>
    <div class="compare-table">
      <table>
        <thead>
          <tr>
            <th>Factor</th>
            <th>Docker Compose</th>
            <th>Cloud VM + Managed DB</th>
            <th>Kubernetes (self-managed)</th>
            <th>Managed K8s (GKE/EKS/DOKS)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Setup complexity</td>
            <td class="good">Low</td>
            <td class="good">Low–medium</td>
            <td class="warn">High</td>
            <td class="mid">Medium</td>
          </tr>
          <tr>
            <td>Ops overhead</td>
            <td class="good">Minimal</td>
            <td class="good">Low (managed DB)</td>
            <td class="warn">Significant</td>
            <td class="mid">Low–medium</td>
          </tr>
          <tr>
            <td>DB backups</td>
            <td class="warn">Manual</td>
            <td class="good">Managed</td>
            <td class="mid">Manual or operator</td>
            <td class="good">Managed</td>
          </tr>
          <tr>
            <td>Horizontal scaling</td>
            <td class="warn">Manual</td>
            <td class="warn">Manual</td>
            <td class="good">Yes</td>
            <td class="good">Yes (autoscaling)</td>
          </tr>
          <tr>
            <td>HA / redundancy</td>
            <td class="warn">Single node</td>
            <td class="mid">DB HA, single VM</td>
            <td class="good">Multi-node</td>
            <td class="good">Multi-zone</td>
          </tr>
          <tr>
            <td>Monthly cost (base)</td>
            <td class="good">~$6 (VPS)</td>
            <td class="mid">$38–87</td>
            <td class="mid">Varies</td>
            <td class="warn">$50–200+</td>
          </tr>
          <tr>
            <td>Suitable for</td>
            <td>Teams &lt;50</td>
            <td>Teams wanting managed DB</td>
            <td>Infrastructure teams</td>
            <td>Growing organisations</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</section>

<style>
  .deploy-hero {
    background: var(--hero-bg);
    padding: 72px 0 60px;
  }
  .deploy-hero h1 { font-size: clamp(1.8rem, 4vw, 2.8rem); color: #fff; margin-bottom: 16px; }
  .deploy-hero p { font-size: 1.05rem; color: rgba(255,255,255,0.6); max-width: 520px; }

  .deploy-options { background: var(--bg); padding: 80px 0; }
  .options-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; }

  .option-card {
    display: flex;
    flex-direction: column;
    gap: 0;
    background: var(--surface);
    border: 2px solid var(--border);
    border-radius: var(--radius-lg);
    overflow: hidden;
    transition: all 0.2s;
    text-decoration: none;
  }
  .option-card:hover { border-color: var(--primary); transform: translateY(-3px); box-shadow: var(--shadow-lg); }
  .option-icon {
    padding: 28px 28px 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    border-radius: 12px;
    margin: 28px 28px 0;
  }
  .option-compose .option-icon { background: var(--primary-light); color: var(--primary); }
  .option-vm .option-icon { background: #FFF8E1; color: #F57F17; }
  .option-k8s .option-icon { background: #EDE9FE; color: #7C3AED; }
  .option-body { padding: 20px 28px 28px; flex: 1; display: flex; flex-direction: column; gap: 10px; }
  .option-label { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--primary); }
  .option-body h2 { font-size: 1.4rem; }
  .option-body p { font-size: 0.92rem; color: var(--text-muted); }
  .option-body p code { background: var(--border); padding: 1px 5px; border-radius: 4px; font-size: 0.82rem; }
  .option-body ul { list-style: none; display: flex; flex-direction: column; gap: 6px; margin-top: 4px; }
  .option-body li { font-size: 0.87rem; color: var(--text-muted); padding-left: 18px; position: relative; }
  .option-body li::before { content: '✓'; position: absolute; left: 0; color: var(--primary); font-weight: 700; font-size: 0.8rem; }
  .option-cta { margin-top: auto; padding-top: 16px; font-size: 0.9rem; font-weight: 700; color: var(--primary); }
  .option-vm .option-label { color: #F57F17; }
  .option-vm li::before { color: #F57F17; }
  .option-vm .option-cta { color: #F57F17; }
  .option-k8s .option-label { color: #7C3AED; }
  .option-k8s li::before { color: #7C3AED; }
  .option-k8s .option-cta { color: #7C3AED; }

  .cloud-section { background: var(--surface); padding: 80px 0; }
  .cloud-section-k8s { background: var(--bg); }
  .cloud-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin-top: 48px; }

  .cloud-card {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 28px 24px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    transition: all 0.2s;
    text-decoration: none;
  }
  .cloud-card:hover { border-color: var(--primary); transform: translateY(-2px); box-shadow: var(--shadow); }
  .cloud-logo {
    width: 48px;
    height: 48px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .gcp-logo    { background: #E8F5E9; color: #2E7D32; }
  .aws-logo    { background: #FFF3E0; color: #E65100; }
  .do-logo     { background: #E3F2FD; color: #0D47A1; }
  .linode-logo { background: #E8F5E0; color: #00703C; }
  .cloud-card h3 { font-size: 1rem; }
  .cloud-card p { font-size: 0.88rem; color: var(--text-muted); line-height: 1.6; }
  .cloud-features { list-style: none; display: flex; flex-direction: column; gap: 5px; }
  .cloud-features li { font-size: 0.83rem; color: var(--text-muted); padding-left: 16px; position: relative; }
  .cloud-features li::before { content: '·'; position: absolute; left: 4px; color: var(--primary); font-weight: 900; }
  .cloud-cta { margin-top: auto; font-size: 0.88rem; font-weight: 700; color: var(--primary); }

  .compare-section { background: var(--bg); padding: 80px 0; }
  .compare-section h2 { font-size: 1.6rem; margin-bottom: 32px; }
  .compare-table { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; }
  th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.88rem; }
  th { font-weight: 700; color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.06em; background: var(--surface); }
  .good { color: #15803D; font-weight: 600; }
  .mid  { color: var(--accent); font-weight: 500; }
  .warn { color: #9A3412; font-weight: 500; }
</style>
