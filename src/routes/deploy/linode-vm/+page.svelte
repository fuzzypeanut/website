<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Deploy on Linode (Compute) — FuzzyPeanut</title>
  <meta name="description" content="Run FuzzyPeanut on a Linode Compute instance with Docker Compose, backed by Managed Database, Object Storage, and Block Storage." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Docs', href: '/docs' }, { label: 'Deploy', href: '/deploy' }, { label: 'Linode (Compute)' }]} />

<section class="page-hero" style="--color: #00703C">
  <div class="container">
    <div class="page-icon" style="background: rgba(0,112,60,0.15); color: #00C853;">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag" style="background: rgba(0,112,60,0.15); color: #00C853;">Linode / Akamai — Docker Compose</div>
      <h1>Linode: Compute + Managed Services</h1>
      <p>Run FuzzyPeanut on a <strong>Linode Compute instance</strong> with Docker Compose, backed by <strong>Managed Database</strong> (PostgreSQL), <strong>Object Storage</strong> for files, and optional <strong>Block Storage</strong> for media volumes.</p>
    </div>
  </div>
</section>

<div class="guide-layout container">

  <nav class="guide-nav">
    <div class="sidebar-label">On this page</div>
    <a href="#prerequisites">Prerequisites</a>
    <a href="#vm">Create Linode</a>
    <a href="#docker">Install Docker</a>
    <a href="#database">Managed Database</a>
    <a href="#storage">Object Storage</a>
    <a href="#block">Block Storage</a>
    <a href="#env">Configure .env</a>
    <a href="#run">Run FuzzyPeanut</a>
    <a href="#tls">TLS & Domain</a>
    <a href="#cost">Cost Estimate</a>
  </nav>

  <article class="guide-content">

    <section id="prerequisites">
      <h2>Prerequisites</h2>
      <ul>
        <li>A <a href="https://www.linode.com" target="_blank" rel="noopener">Linode / Akamai Cloud</a> account</li>
        <li><code>linode-cli</code> installed and configured (<code>linode-cli configure</code>)</li>
        <li>A domain name with DNS you control (or use Linode DNS Manager)</li>
        <li>An SSH key added to your Linode account</li>
      </ul>
      <pre>{`# Verify CLI access
linode-cli account view`}</pre>
    </section>

    <section id="vm">
      <h2>Create a Linode Compute Instance</h2>
      <p>A <code>g6-standard-2</code> (2 vCPU / 4 GB) is a comfortable starting point for the base stack. Ubuntu 22.04 LTS.</p>
      <pre>{`# List available regions
linode-cli regions list

# Create the Linode
linode-cli linodes create \
  --type g6-standard-2 \
  --region us-east \
  --image linode/ubuntu22.04 \
  --label fuzzypeanut \
  --root_pass <strong-root-password> \
  --authorized_keys "$(cat ~/.ssh/id_ed25519.pub)"

# Get the IP address
linode-cli linodes list --label fuzzypeanut

# SSH in
ssh root@<linode-ip>`}</pre>
      <p>Consider adding a <strong>VLAN</strong> or using Linode's private network for DB connectivity — the Managed Database cluster can be restricted to allow only your Linode's private IP.</p>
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
      <h2>Managed Database (PostgreSQL)</h2>
      <p>Create a Managed PostgreSQL cluster in the same region. Linode provisions it with automated backups and failover (on multi-node plans).</p>
      <pre>{`# Create a PostgreSQL 16 cluster (single node for dev, 3-node for production)
linode-cli databases postgresql-create \
  --label fuzzypeanut-db \
  --region us-east \
  --type g6-nanode-1 \
  --engine postgresql/16 \
  --cluster_size 1

# Wait for status=active, then get the connection details
linode-cli databases postgresql-view <cluster-id>

# Restrict access to your Linode's private IP
linode-cli databases postgresql-update <cluster-id> \
  --allow_list <linode-private-ip>/32`}</pre>
      <p>Connect to the cluster and create the per-service databases:</p>
      <pre>{`# Use the host/port/password from the cluster details above
psql -h <db-host> -p 5432 -U linroot -c "CREATE DATABASE authentik;"
psql -h <db-host> -p 5432 -U linroot -c "CREATE DATABASE audit;"
psql -h <db-host> -p 5432 -U linroot -c "CREATE DATABASE calendar;"
psql -h <db-host> -p 5432 -U linroot -c "CREATE DATABASE contacts;"
psql -h <db-host> -p 5432 -U linroot -c "CREATE DATABASE files;"
psql -h <db-host> -p 5432 -U linroot -c "CREATE DATABASE media;"`}</pre>
      <p>Note: Linode Managed Database uses <code>linroot</code> as the default superuser.</p>
    </section>

    <section id="storage">
      <h2>Object Storage (S3-compatible)</h2>
      <p>Linode Object Storage is S3-compatible. Create a bucket and an access key from the control panel or CLI.</p>
      <pre>{`# Create a bucket
linode-cli obj mb s3://fuzzypeanut-files --cluster us-east-1

# Create an access key scoped to this bucket
linode-cli object-storage keys-create \
  --label fuzzypeanut-storage \
  --bucket_access '[{"cluster":"us-east-1","bucket_name":"fuzzypeanut-files","permissions":"read_write"}]'

# Note the access_key and secret_key from the output`}</pre>
      <p>The S3 endpoint for Linode Object Storage in <code>us-east-1</code> is <code>https://us-east-1.linodeobjects.com</code>. Adjust the cluster prefix for your region (e.g. <code>eu-central-1</code>, <code>ap-south-1</code>).</p>
    </section>

    <section id="block">
      <h2>Block Storage (optional)</h2>
      <p>For media-heavy deployments (the FuzzyPeanut media module), attach a Block Storage volume to the Linode as a persistent Docker volume mount.</p>
      <pre>{`# Create and attach a 100 GB volume
linode-cli volumes create \
  --label fuzzypeanut-data \
  --size 100 \
  --region us-east \
  --linode_id <linode-id>

# The volume appears as /dev/disk/by-id/scsi-0Linode_Volume_fuzzypeanut-data
# Format and mount it
mkfs.ext4 /dev/disk/by-id/scsi-0Linode_Volume_fuzzypeanut-data
mkdir -p /mnt/fuzzypeanut
mount /dev/disk/by-id/scsi-0Linode_Volume_fuzzypeanut-data /mnt/fuzzypeanut

# Make it persist across reboots
echo "/dev/disk/by-id/scsi-0Linode_Volume_fuzzypeanut-data /mnt/fuzzypeanut ext4 defaults,noatime 0 2" >> /etc/fstab`}</pre>
      <p>Point Docker volume mounts in <code>docker-compose.yml</code> at <code>/mnt/fuzzypeanut/</code> subdirectories to keep container data on the persistent volume.</p>
    </section>

    <section id="env">
      <h2>Configure .env</h2>
      <p>Clone FuzzyPeanut on your Linode and configure <code>.env</code>.</p>
      <pre>{`git clone https://github.com/fuzzypeanut/fuzzypeanut.git
cd fuzzypeanut
cp .env.example .env`}</pre>
      <p>Edit <code>.env</code> — managed services section:</p>
      <pre>{`# Domain
DOMAIN=yourdomain.com

# Authentik
AUTHENTIK_SECRET_KEY=$(openssl rand -hex 32)
AUTHENTIK_BOOTSTRAP_PASSWORD=<strong-password>

# PostgreSQL — use Managed Database host
POSTGRES_HOST=<db-host>.us-east-1.rds.akamai.com
POSTGRES_USER=linroot
POSTGRES_PASSWORD=<managed-db-password>

# Skip the local postgres container
POSTGRES_ENABLED=false

# Files module — Linode Object Storage (S3-compatible)
FILES_S3_ENABLED=true
FILES_S3_ENDPOINT=https://us-east-1.linodeobjects.com
FILES_S3_BUCKET=fuzzypeanut-files
FILES_S3_REGION=us-east-1
FILES_S3_ACCESS_KEY=<object-storage-access-key>
FILES_S3_SECRET_KEY=<object-storage-secret-key>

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
      <p>Point your domain's A record to the Linode's public IP, then use Certbot:</p>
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
          <tr><td>Linode Compute</td><td>g6-standard-2 (2 vCPU / 4 GB)</td><td>~$18</td></tr>
          <tr><td>Managed Database</td><td>g6-nanode-1, single node</td><td>~$15</td></tr>
          <tr><td>Object Storage</td><td>250 GB + 1 TB outbound</td><td>~$5</td></tr>
          <tr><td>Block Storage</td><td>100 GB (optional)</td><td>~$10</td></tr>
          <tr><td><strong>Total</strong></td><td></td><td><strong>~$38–48/mo</strong></td></tr>
        </tbody>
      </table>
      <p>Upgrade to <code>g6-standard-4</code> + a 3-node HA database cluster for production at ~$80–110/mo. Linode's predictable flat-rate pricing means no surprise egress bills.</p>
    </section>

  </article>
</div>

<section class="cta-band">
  <div class="container">
    <p>Want full Kubernetes? See the <a href="/deploy/linode">LKE guide</a>.</p>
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
