<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Deploy on DigitalOcean (Droplet) — FuzzyPeanut</title>
  <meta name="description" content="Run FuzzyPeanut on a DigitalOcean Droplet with Docker Compose, backed by Managed PostgreSQL and Spaces object storage." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Docs', href: '/docs' }, { label: 'Deploy', href: '/deploy' }, { label: 'DigitalOcean (Droplet)' }]} />

<section class="page-hero" style="--color: #0D47A1">
  <div class="container">
    <div class="page-icon" style="background: rgba(13,71,161,0.15); color: #42A5F5;">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag" style="background: rgba(13,71,161,0.15); color: #42A5F5;">DigitalOcean — Docker Compose</div>
      <h1>DigitalOcean: Droplet + Managed Services</h1>
      <p>Run FuzzyPeanut on a <strong>DigitalOcean Droplet</strong> with Docker Compose, backed by <strong>Managed PostgreSQL</strong> and <strong>Spaces</strong> object storage. Dead-simple setup with managed backups and S3-compatible storage in minutes.</p>
    </div>
  </div>
</section>

<div class="guide-layout container">

  <nav class="guide-nav">
    <div class="sidebar-label">On this page</div>
    <a href="#prerequisites">Prerequisites</a>
    <a href="#vm">Create Droplet</a>
    <a href="#docker">Install Docker</a>
    <a href="#database">Managed PostgreSQL</a>
    <a href="#storage">Spaces</a>
    <a href="#env">Configure .env</a>
    <a href="#run">Run FuzzyPeanut</a>
    <a href="#tls">TLS & Domain</a>
    <a href="#cost">Cost Estimate</a>
  </nav>

  <article class="guide-content">

    <section id="prerequisites">
      <h2>Prerequisites</h2>
      <ul>
        <li>A <a href="https://cloud.digitalocean.com" target="_blank" rel="noopener">DigitalOcean account</a> with a payment method on file</li>
        <li><code>doctl</code> CLI installed and authenticated (<code>doctl auth init</code>)</li>
        <li>A domain name with DNS you control (or use DigitalOcean DNS)</li>
        <li>An SSH key added to your DigitalOcean account</li>
      </ul>
      <pre>{`# Verify CLI access
doctl account get`}</pre>
    </section>

    <section id="vm">
      <h2>Create a Droplet</h2>
      <p>A <code>s-2vcpu-4gb</code> (2 vCPU / 4 GB) is comfortable for the base stack. Ubuntu 22.04 LTS.</p>
      <pre>{`# Get your SSH key ID
doctl compute ssh-key list

# Create the Droplet
doctl compute droplet create fuzzypeanut \
  --region nyc3 \
  --size s-2vcpu-4gb \
  --image ubuntu-22-04-x64 \
  --ssh-keys <your-key-id> \
  --wait

# Get the Droplet's public IP
doctl compute droplet get fuzzypeanut --format PublicIPv4

# SSH in
ssh root@<droplet-ip>`}</pre>
      <p>Assign a <strong>Reserved IP</strong> so the address survives Droplet replacements:</p>
      <pre>{`doctl compute reserved-ip create --region nyc3
doctl compute reserved-ip-action assign <reserved-ip> <droplet-id>`}</pre>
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
      <h2>Managed PostgreSQL</h2>
      <p>Create a Managed PostgreSQL cluster in the same region as your Droplet. Use the same VPC so traffic stays private.</p>
      <pre>{`# Create a PostgreSQL 16 cluster (smallest: 1 node, 1 GB RAM)
doctl databases create fuzzypeanut-db \
  --engine pg \
  --version 16 \
  --region nyc3 \
  --size db-s-1vcpu-1gb \
  --num-nodes 1

# Wait for it to come online, then get the connection string
doctl databases get fuzzypeanut-db

# Add the Droplet to the trusted sources (allows private network access)
DROPLET_ID=$(doctl compute droplet get fuzzypeanut --no-header --format ID)
DB_ID=$(doctl databases list --no-header --format ID,Name | grep fuzzypeanut-db | awk '{print $1}')
doctl databases firewalls append $DB_ID --rule droplet:$DROPLET_ID`}</pre>
      <p>Create the per-service databases. Connect from the Droplet using the private hostname shown in <code>doctl databases get</code>:</p>
      <pre>{`psql -h <private-host> -U doadmin -d defaultdb -c "CREATE DATABASE authentik;"
psql -h <private-host> -U doadmin -d defaultdb -c "CREATE DATABASE audit;"
psql -h <private-host> -U doadmin -d defaultdb -c "CREATE DATABASE calendar;"
psql -h <private-host> -U doadmin -d defaultdb -c "CREATE DATABASE contacts;"
psql -h <private-host> -U doadmin -d defaultdb -c "CREATE DATABASE files;"
psql -h <private-host> -U doadmin -d defaultdb -c "CREATE DATABASE media;"`}</pre>
      <p>Note: DigitalOcean Managed PostgreSQL uses <code>doadmin</code> as the default superuser.</p>
    </section>

    <section id="storage">
      <h2>Spaces (S3-compatible)</h2>
      <p>DigitalOcean Spaces is S3-compatible. Create a Space and generate an access key from the <strong>API → Spaces Keys</strong> panel in the DigitalOcean control panel.</p>
      <pre>{`# Create a Space (globally unique name within the region)
doctl compute cdn create  # skip — use the control panel for Spaces

# From the control panel:
# 1. Spaces → Create a Space → Region: nyc3, name: fuzzypeanut-files
# 2. API → Spaces Keys → Generate New Key (note the key + secret)`}</pre>
      <p>The S3 endpoint for DigitalOcean Spaces in <code>nyc3</code> is <code>https://nyc3.digitaloceanspaces.com</code>. Adjust the subdomain for your chosen region (e.g. <code>sfo3</code>, <code>ams3</code>).</p>
    </section>

    <section id="env">
      <h2>Configure .env</h2>
      <p>Clone FuzzyPeanut on your Droplet and configure <code>.env</code>.</p>
      <pre>{`git clone https://github.com/fuzzypeanut/fuzzypeanut.git
cd fuzzypeanut
cp .env.example .env`}</pre>
      <p>Edit <code>.env</code> — managed services section:</p>
      <pre>{`# Domain
DOMAIN=yourdomain.com

# Authentik
AUTHENTIK_SECRET_KEY=$(openssl rand -hex 32)
AUTHENTIK_BOOTSTRAP_PASSWORD=<strong-password>

# PostgreSQL — use Managed PostgreSQL private host
POSTGRES_HOST=<private-host>.db.ondigitalocean.com
POSTGRES_USER=doadmin
POSTGRES_PASSWORD=<managed-db-password>

# Skip the local postgres container
POSTGRES_ENABLED=false

# Files module — DigitalOcean Spaces (S3-compatible)
FILES_S3_ENABLED=true
FILES_S3_ENDPOINT=https://nyc3.digitaloceanspaces.com
FILES_S3_BUCKET=fuzzypeanut-files
FILES_S3_REGION=nyc3
FILES_S3_ACCESS_KEY=<spaces-access-key>
FILES_S3_SECRET_KEY=<spaces-secret-key>

# Provisioning
PROVISIONING_SECRET=$(openssl rand -hex 32)`}</pre>
    </section>

    <section id="run">
      <h2>Run FuzzyPeanut</h2>
      <pre>{`# Start without the local postgres service
docker compose --profile managed up -d

# Or scale postgres to zero if using the standard compose file:
docker compose up -d --scale postgres=0

# Check all services are healthy
docker compose ps`}</pre>
      <p>FuzzyPeanut will be available on port 80 and 443 once TLS is configured.</p>
    </section>

    <section id="tls">
      <h2>TLS & Domain</h2>
      <p>Point your domain's A record to the Reserved IP, then use Certbot:</p>
      <pre>{`# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain certificates (ensure DNS has propagated first)
sudo certbot --nginx -d yourdomain.com -d auth.yourdomain.com -d mail.yourdomain.com`}</pre>
      <p>Certbot auto-renews. FuzzyPeanut's nginx config already listens on 443 — Certbot patches it in place.</p>
    </section>

    <section id="cost">
      <h2>Cost Estimate</h2>
      <table>
        <thead><tr><th>Resource</th><th>Spec</th><th>~Cost/mo</th></tr></thead>
        <tbody>
          <tr><td>Droplet</td><td>s-2vcpu-4gb (2 vCPU / 4 GB)</td><td>~$24</td></tr>
          <tr><td>Managed PostgreSQL</td><td>db-s-1vcpu-1gb, single node</td><td>~$15</td></tr>
          <tr><td>Spaces</td><td>250 GB + 1 TB transfer</td><td>~$5</td></tr>
          <tr><td>Reserved IP</td><td>1× (free while assigned)</td><td>~$0</td></tr>
          <tr><td><strong>Total</strong></td><td></td><td><strong>~$44/mo</strong></td></tr>
        </tbody>
      </table>
      <p>Upgrade to <code>s-4vcpu-8gb</code> + a 2-node HA PostgreSQL cluster for production at ~$80–100/mo.</p>
    </section>

  </article>
</div>

<section class="cta-band">
  <div class="container">
    <p>Want full Kubernetes? See the <a href="/deploy/digitalocean">DOKS guide</a>.</p>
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
