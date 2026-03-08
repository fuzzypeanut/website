<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Deploy on GCP (Compute Engine) — FuzzyPeanut</title>
  <meta name="description" content="Run FuzzyPeanut on a GCE VM with Cloud SQL for PostgreSQL and Google Cloud Storage for files." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Docs', href: '/docs' }, { label: 'Deploy', href: '/deploy' }, { label: 'GCP (Compute Engine)' }]} />

<section class="page-hero" style="--color: #2E7D32">
  <div class="container">
    <div class="page-icon" style="background: rgba(46,125,50,0.15); color: #4CAF50;">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag" style="background: rgba(46,125,50,0.15); color: #4CAF50;">Google Cloud — Docker Compose</div>
      <h1>GCP: Compute Engine + Managed Services</h1>
      <p>Run FuzzyPeanut on a <strong>Google Compute Engine</strong> VM with Docker Compose, backed by <strong>Cloud SQL</strong> (PostgreSQL 16) and <strong>Cloud Storage</strong> for files. Simpler than GKE, with managed database backups and geo-redundant object storage.</p>
    </div>
  </div>
</section>

<div class="guide-layout container">

  <nav class="guide-nav">
    <div class="sidebar-label">On this page</div>
    <a href="#prerequisites">Prerequisites</a>
    <a href="#vm">Create VM</a>
    <a href="#docker">Install Docker</a>
    <a href="#database">Cloud SQL</a>
    <a href="#storage">Cloud Storage</a>
    <a href="#env">Configure .env</a>
    <a href="#run">Run FuzzyPeanut</a>
    <a href="#tls">TLS & Domain</a>
    <a href="#cost">Cost Estimate</a>
  </nav>

  <article class="guide-content">

    <section id="prerequisites">
      <h2>Prerequisites</h2>
      <ul>
        <li>A <a href="https://cloud.google.com" target="_blank" rel="noopener">Google Cloud</a> project with billing enabled</li>
        <li><code>gcloud</code> CLI installed and authenticated (<code>gcloud auth login</code>)</li>
        <li>A domain name with DNS you control</li>
        <li>APIs enabled: Compute Engine, Cloud SQL Admin, Cloud Storage</li>
      </ul>
      <pre>{`gcloud services enable compute.googleapis.com sqladmin.googleapis.com storage.googleapis.com`}</pre>
    </section>

    <section id="vm">
      <h2>Create a Compute Engine VM</h2>
      <p>An <code>e2-standard-2</code> (2 vCPU / 8 GB) is comfortable for the base FuzzyPeanut stack. Ubuntu 22.04 LTS.</p>
      <pre>{`gcloud compute instances create fuzzypeanut \\
  --zone=us-central1-a \\
  --machine-type=e2-standard-2 \\
  --image-project=ubuntu-os-cloud \\
  --image-family=ubuntu-2204-lts \\
  --boot-disk-size=40GB \\
  --tags=http-server,https-server

# Allow HTTP/HTTPS traffic
gcloud compute firewall-rules create allow-web \\
  --allow=tcp:80,tcp:443 \\
  --target-tags=http-server,https-server

# SSH in
gcloud compute ssh fuzzypeanut --zone=us-central1-a`}</pre>
    </section>

    <section id="docker">
      <h2>Install Docker</h2>
      <pre>{`curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker

# Verify
docker run hello-world`}</pre>
    </section>

    <section id="database">
      <h2>Cloud SQL (PostgreSQL 16)</h2>
      <p>Create a Cloud SQL instance in the same region as your VM. Enable the private IP so the VM can connect without the Cloud SQL Auth Proxy.</p>
      <pre>{`# Create instance (db-f1-micro is fine for small teams; use db-g1-small for production)
gcloud sql instances create fuzzypeanut-db \\
  --database-version=POSTGRES_16 \\
  --tier=db-g1-small \\
  --region=us-central1 \\
  --network=default \\
  --no-assign-ip   # private IP only

# Set the postgres superuser password
gcloud sql users set-password postgres \\
  --instance=fuzzypeanut-db \\
  --password=<strong-password>

# Get the private IP
gcloud sql instances describe fuzzypeanut-db \\
  --format="value(ipAddresses[0].ipAddress)"`}</pre>
      <p>Create the per-service databases:</p>
      <pre>{`# Connect via Cloud SQL Auth Proxy or from the VM directly
psql -h <private-ip> -U postgres -c "CREATE DATABASE authentik;"
psql -h <private-ip> -U postgres -c "CREATE DATABASE audit;"
psql -h <private-ip> -U postgres -c "CREATE DATABASE calendar;"
psql -h <private-ip> -U postgres -c "CREATE DATABASE contacts;"
psql -h <private-ip> -U postgres -c "CREATE DATABASE files;"
psql -h <private-ip> -U postgres -c "CREATE DATABASE media;"`}</pre>
    </section>

    <section id="storage">
      <h2>Cloud Storage (S3-compatible via HMAC)</h2>
      <p>FuzzyPeanut's files module speaks the S3 API. Google Cloud Storage supports this via HMAC keys.</p>
      <pre>{`# Create a bucket (replace PROJECT_ID and choose a globally unique name)
gcloud storage buckets create gs://fuzzypeanut-files-PROJECT_ID \\
  --location=US-CENTRAL1 \\
  --uniform-bucket-level-access

# Create a service account for HMAC access
gcloud iam service-accounts create fuzzypeanut-storage \\
  --display-name="FuzzyPeanut Storage"

# Grant the service account Storage Object Admin on the bucket
gcloud storage buckets add-iam-policy-binding gs://fuzzypeanut-files-PROJECT_ID \\
  --member="serviceAccount:fuzzypeanut-storage@PROJECT_ID.iam.gserviceaccount.com" \\
  --role=roles/storage.objectAdmin

# Generate HMAC keys (note the Access ID and Secret)
gcloud storage hmac create fuzzypeanut-storage@PROJECT_ID.iam.gserviceaccount.com`}</pre>
      <p>The S3 endpoint for Google Cloud Storage is <code>https://storage.googleapis.com</code>.</p>
    </section>

    <section id="env">
      <h2>Configure .env</h2>
      <p>Clone the FuzzyPeanut repository on your VM and create <code>.env</code>. The key difference from a plain VPS deployment is pointing all database hosts to Cloud SQL and enabling S3 for files.</p>
      <pre>{`git clone https://github.com/fuzzypeanut/fuzzypeanut.git
cd fuzzypeanut
cp .env.example .env`}</pre>
      <p>Edit <code>.env</code> — managed services section:</p>
      <pre>{`# Domain
DOMAIN=yourdomain.com

# Authentik
AUTHENTIK_SECRET_KEY=$(openssl rand -hex 32)
AUTHENTIK_BOOTSTRAP_PASSWORD=<strong-password>

# PostgreSQL — use Cloud SQL private IP for all services
POSTGRES_HOST=<cloud-sql-private-ip>
POSTGRES_PASSWORD=<strong-password>

# Skip the local postgres container
POSTGRES_ENABLED=false

# Files module — Google Cloud Storage via S3 API
FILES_S3_ENABLED=true
FILES_S3_ENDPOINT=https://storage.googleapis.com
FILES_S3_BUCKET=fuzzypeanut-files-PROJECT_ID
FILES_S3_REGION=us-central1
FILES_S3_ACCESS_KEY=<hmac-access-id>
FILES_S3_SECRET_KEY=<hmac-secret>

# Provisioning
PROVISIONING_SECRET=$(openssl rand -hex 32)`}</pre>
    </section>

    <section id="run">
      <h2>Run FuzzyPeanut</h2>
      <pre>{`# Start without the local postgres service
docker compose --profile managed up -d

# Or if using the standard compose file, remove the postgres service first:
docker compose up -d --scale postgres=0

# Check all services are healthy
docker compose ps`}</pre>
      <p>FuzzyPeanut will be available on port 80 and 443 once TLS is configured.</p>
    </section>

    <section id="tls">
      <h2>TLS & Domain</h2>
      <p>Point your domain's A record to the VM's external IP, then use Certbot:</p>
      <pre>{`# Get the external IP
gcloud compute instances describe fuzzypeanut \\
  --zone=us-central1-a \\
  --format="value(networkInterfaces[0].accessConfigs[0].natIP)"

# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain certificates (ensure DNS has propagated first)
sudo certbot --nginx -d yourdomain.com -d auth.yourdomain.com -d mail.yourdomain.com`}</pre>
      <p>Certbot will auto-renew. FuzzyPeanut's nginx config already listens on 443 — Certbot patches it in place.</p>
    </section>

    <section id="cost">
      <h2>Cost Estimate</h2>
      <table>
        <thead><tr><th>Resource</th><th>Spec</th><th>~Cost/mo</th></tr></thead>
        <tbody>
          <tr><td>Compute Engine VM</td><td>e2-standard-2 (2 vCPU / 8 GB)</td><td>~$49</td></tr>
          <tr><td>Cloud SQL</td><td>db-g1-small, 10 GB SSD</td><td>~$26</td></tr>
          <tr><td>Cloud Storage</td><td>100 GB + egress</td><td>~$3–8</td></tr>
          <tr><td>Static IP</td><td>1×</td><td>~$4</td></tr>
          <tr><td><strong>Total</strong></td><td></td><td><strong>~$82–87/mo</strong></td></tr>
        </tbody>
      </table>
      <p>Scale down to <code>e2-medium</code> + <code>db-f1-micro</code> for dev/staging at ~$25–35/mo.</p>
    </section>

  </article>
</div>

<section class="cta-band">
  <div class="container">
    <p>Want full Kubernetes? See the <a href="/deploy/gcp">GKE guide</a>.</p>
    <a href="/get-started" class="btn-primary">Docker Compose quick start →</a>
  </div>
</section>

<style>
  .page-hero {
    background: var(--hero-bg);
    padding: 72px 0 60px;
  }
  .page-hero h1 { font-size: clamp(1.8rem, 4vw, 2.8rem); color: #fff; margin-bottom: 16px; }
  .page-hero p { font-size: 1rem; color: rgba(255,255,255,0.65); max-width: 640px; line-height: 1.7; }
  .page-hero p strong { color: rgba(255,255,255,0.9); }
  .page-icon {
    width: 56px; height: 56px; border-radius: 14px;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 20px;
  }
  .tag {
    display: inline-block; padding: 4px 12px; border-radius: 20px;
    font-size: 0.75rem; font-weight: 700; letter-spacing: 0.05em;
    text-transform: uppercase; margin-bottom: 14px;
  }

  .guide-layout {
    display: grid;
    grid-template-columns: 220px 1fr;
    gap: 48px;
    padding-top: 60px;
    padding-bottom: 80px;
    align-items: start;
  }
  .guide-nav {
    position: sticky;
    top: calc(var(--nav-h) + 48px);
    max-height: calc(100vh - var(--nav-h) - 72px);
    overflow-y: auto;
    display: flex; flex-direction: column; gap: 4px;
  }
  .sidebar-label {
    font-size: 0.7rem; font-weight: 700; letter-spacing: 0.1em;
    text-transform: uppercase; color: var(--text-faint);
    padding: 0 12px; margin-bottom: 6px; margin-top: 8px;
  }
  .guide-nav a {
    font-size: 0.88rem; color: var(--text-muted);
    padding: 6px 12px; border-radius: var(--radius-sm); transition: all 0.15s;
  }
  .guide-nav a:hover { color: var(--text); background: var(--surface-warm); }

  .guide-content { min-width: 0; display: flex; flex-direction: column; gap: 56px; }
  .guide-content section { display: flex; flex-direction: column; gap: 16px; }
  .guide-content h2 { font-size: 1.35rem; padding-bottom: 10px; border-bottom: 2px solid var(--border); }
  .guide-content p { font-size: 0.95rem; color: var(--text-muted); line-height: 1.7; }
  .guide-content ul { list-style: none; display: flex; flex-direction: column; gap: 8px; }
  .guide-content li { font-size: 0.92rem; color: var(--text-muted); padding-left: 20px; position: relative; }
  .guide-content li::before { content: '→'; position: absolute; left: 0; color: var(--primary); font-weight: 700; }
  .guide-content a { color: var(--primary); font-weight: 500; }

  pre {
    background: var(--hero-bg); color: #e2e8f0;
    padding: 20px 24px; border-radius: var(--radius);
    overflow-x: auto; font-size: 0.82rem; line-height: 1.7;
    font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
    scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.15) transparent;
  }
  code {
    background: var(--border); padding: 2px 6px; border-radius: 4px;
    font-size: 0.83em; font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
  }
  table { border-collapse: collapse; width: 100%; }
  th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.88rem; }
  th { font-weight: 700; color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.06em; background: var(--surface); }
  td strong { font-weight: 700; }

  .cta-band { background: var(--primary); padding: 48px 0; }
  .cta-band .container { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 20px; }
  .cta-band p { font-size: 1.1rem; color: rgba(255,255,255,0.9); }
  .cta-band a:not(.btn-primary) { color: #fff; font-weight: 600; text-decoration: underline; }
  .btn-primary {
    background: #fff; color: var(--primary); padding: 12px 24px;
    border-radius: var(--radius-sm); font-weight: 700; font-size: 0.95rem;
    white-space: nowrap; transition: all 0.15s;
  }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }

  @media (max-width: 900px) {
    .guide-layout { grid-template-columns: 1fr; }
    .guide-nav { position: static; flex-direction: row; flex-wrap: wrap; gap: 6px; }
    .sidebar-label { display: none; }
  }
</style>
