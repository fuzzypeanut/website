<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Deploy on DOKS — FuzzyPeanut</title>
  <meta name="description" content="Deploy FuzzyPeanut on DigitalOcean Kubernetes with Managed PostgreSQL and Spaces object storage." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Docs', href: '/docs' }, { label: 'Deploy', href: '/deploy' }, { label: 'DOKS (DigitalOcean)' }]} />

<section class="page-hero" style="--color: #0D47A1">
  <div class="container">
    <div class="page-icon" style="background: rgba(13,71,161,0.12); border-color: rgba(13,71,161,0.3); color: #64B5F6;">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag" style="background: rgba(13,71,161,0.12); color: #90CAF9;">DigitalOcean</div>
      <h1>Deploy on DOKS</h1>
      <p>DigitalOcean Kubernetes with Managed PostgreSQL and Spaces (S3-compatible) object storage. The most straightforward managed Kubernetes option — transparent pricing, no hidden fees.</p>
    </div>
  </div>
</section>

<div class="cloud-layout container">
  <nav class="side-nav">
    <a href="#prereqs">Prerequisites</a>
    <a href="#cluster">Create cluster</a>
    <a href="#database">Managed PostgreSQL</a>
    <a href="#storage">Spaces Storage</a>
    <a href="#deploy">Deploy</a>
    <a href="#dns">DNS & TLS</a>
    <a href="#costs">Cost estimate</a>
  </nav>

  <div class="cloud-content">

    <section id="prereqs">
      <h2>Prerequisites</h2>
      <pre>{`# Install doctl (DigitalOcean CLI)
brew install doctl

# Authenticate
doctl auth init
# Enter your DigitalOcean API token
# (Generate at: cloud.digitalocean.com/account/api/tokens)

# Install kubectl and Helm
brew install kubectl helm

# Verify
doctl account get`}</pre>
    </section>

    <section id="cluster">
      <h2>Create a DOKS cluster</h2>
      <pre>{`# List available regions and node sizes
doctl kubernetes options regions
doctl kubernetes options sizes

# Create cluster
doctl kubernetes cluster create fuzzypeanut \\
  --region nyc3 \\
  --size s-4vcpu-8gb \\
  --count 2 \\
  --auto-upgrade \\
  --surge-upgrade \\
  --ha

# Save kubeconfig
doctl kubernetes cluster kubeconfig save fuzzypeanut

# Verify
kubectl get nodes`}</pre>

      <div class="callout callout-info">
        <strong>Node size guidance.</strong> <code>s-4vcpu-8gb</code> ($48/mo per node) comfortably runs the full FuzzyPeanut stack across 2 nodes. For smaller deployments without media/office, <code>s-2vcpu-4gb</code> is sufficient.
      </div>
    </section>

    <section id="database">
      <h2>Managed PostgreSQL</h2>
      <p>DigitalOcean Managed PostgreSQL is the simplest option — one cluster, multiple databases, daily backups included.</p>
      <pre>{`# Create managed PostgreSQL cluster
doctl databases create fuzzypeanut \\
  --engine pg \\
  --version 16 \\
  --region nyc3 \\
  --size db-s-1vcpu-2gb \\
  --num-nodes 1

# Get connection details
doctl databases get fuzzypeanut

# Trust the DOKS cluster (allow private network access)
# In the DO console: Databases → fuzzypeanut → Settings → Trusted Sources
# Add your DOKS cluster

# Get the connection string
doctl databases connection fuzzypeanut --format URI

# Create per-service databases
for db in authentik shell_registry audit files calendar contacts media office; do
  doctl databases db create fuzzypeanut $db
done`}</pre>
    </section>

    <section id="storage">
      <h2>Spaces Object Storage</h2>
      <p>DigitalOcean Spaces is S3-compatible — no code changes needed, just point FuzzyPeanut at your Space endpoint.</p>
      <pre>{`# Create a Space (bucket) via doctl
doctl compute cdn create   # optional CDN
# Or create in the DO console: Spaces → Create Space
# Region: nyc3
# Name: fuzzypeanut-files

# Generate Spaces access keys
# console.digitalocean.com/account/api/spaces
# Note the Access Key and Secret Key

# Endpoint format: https://<region>.digitaloceanspaces.com
# Bucket URL:      https://fuzzypeanut-files.nyc3.digitaloceanspaces.com`}</pre>
    </section>

    <section id="deploy">
      <h2>Deploy FuzzyPeanut</h2>
      <pre>{`# Install cert-manager
helm repo add jetstack https://charts.jetstack.io && helm repo update
helm install cert-manager jetstack/cert-manager \\
  --namespace cert-manager --create-namespace \\
  --set installCRDs=true

# Install nginx-ingress
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm install ingress-nginx ingress-nginx/ingress-nginx \\
  --namespace ingress-nginx --create-namespace

# Get the ingress LoadBalancer IP
kubectl get svc -n ingress-nginx ingress-nginx-controller \\
  -o jsonpath='{.status.loadBalancer.ingress[0].ip}'

# Install FuzzyPeanut
helm repo add fuzzypeanut https://charts.fuzzypeanut.org && helm repo update
helm install fuzzypeanut fuzzypeanut/fuzzypeanut \\
  --namespace fuzzypeanut --create-namespace \\
  --values values-do.yaml \\
  --wait`}</pre>

      <p>Example <code>values-do.yaml</code>:</p>
      <pre>{`global:
  domain: fp.yourdomain.com

postgresql:
  enabled: false
  external:
    host: <do-managed-pg-private-host>
    port: 25060
    username: doadmin
    password: <do-managed-pg-password>
    sslMode: require

modules:
  files:
    s3:
      enabled: true
      endpoint: https://nyc3.digitaloceanspaces.com
      bucket: fuzzypeanut-files
      region: nyc3
      accessKey: <spaces-access-key>
      secretKey: <spaces-secret-key>

ingress:
  enabled: true
  className: nginx
  tls:
    enabled: true
    email: admin@yourdomain.com`}</pre>
    </section>

    <section id="dns">
      <h2>DNS &amp; TLS</h2>
      <p>DigitalOcean's DNS integrates directly with their managed resources. If your domain is managed by DO:</p>
      <pre>{`# Add A records for your domain
doctl compute domain records create yourdomain.com \\
  --record-type A \\
  --record-name fp \\
  --record-data <ingress-ip>

doctl compute domain records create yourdomain.com \\
  --record-type A \\
  --record-name auth \\
  --record-data <ingress-ip>

# cert-manager handles TLS automatically via Let's Encrypt`}</pre>
    </section>

    <section id="costs">
      <h2>Cost estimate (nyc3)</h2>
      <div class="env-table">
        <table>
          <thead><tr><th>Resource</th><th>Spec</th><th>~Monthly cost</th></tr></thead>
          <tbody>
            <tr><td>DOKS cluster</td><td>Control plane</td><td>$12</td></tr>
            <tr><td>Nodes</td><td>2× s-4vcpu-8gb</td><td>$96</td></tr>
            <tr><td>Managed PostgreSQL</td><td>db-s-1vcpu-2gb</td><td>$15</td></tr>
            <tr><td>Spaces storage</td><td>250 GB included in base</td><td>$5</td></tr>
            <tr><td>Load Balancer</td><td>1 managed LB</td><td>$12</td></tr>
            <tr><td><strong>Total estimate</strong></td><td></td><td><strong>~$140/mo</strong></td></tr>
          </tbody>
        </table>
      </div>
      <p>DOKS is typically the most cost-effective of the three managed K8s options. The $12 control plane fee and transparent Droplet pricing make budgeting straightforward. No data transfer fees between resources in the same region.</p>
    </section>

  </div>
</div>

<section class="cta-band">
  <div class="container">
    <p>Back to Kubernetes overview</p>
    <a href="/deploy/kubernetes" class="btn btn-primary">Kubernetes guide →</a>
  </div>
</section>

<style>
  @import '../../_feature-page.css';
  .cloud-layout { display: flex; gap: 48px; padding: 56px 0 80px; align-items: flex-start; }
  .side-nav { position: sticky; top: calc(var(--nav-h) + 24px); max-height: calc(100vh - var(--nav-h) - 48px); overflow-y: auto; display: flex; flex-direction: column; gap: 4px; min-width: 160px; flex-shrink: 0; }
  .side-nav a { font-size: 0.875rem; color: var(--text-muted); padding: 6px 12px; border-radius: var(--radius-sm); transition: all 0.15s; }
  .side-nav a:hover { color: var(--text); background: var(--surface-warm); }
  .cloud-content { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 52px; }
  .cloud-content section { display: flex; flex-direction: column; gap: 14px; }
  .cloud-content h2 { font-size: 1.4rem; padding-bottom: 12px; border-bottom: 1px solid var(--border); }
  .cloud-content p { font-size: 0.92rem; color: var(--text-muted); line-height: 1.7; }
  .cloud-content p strong { color: var(--text); }
  .cloud-content p code { background: var(--border); padding: 2px 6px; border-radius: 4px; font-size: 0.82rem; color: var(--text); }
  .callout { padding: 14px 18px; border-radius: var(--radius-sm); font-size: 0.88rem; line-height: 1.65; border-left: 4px solid; }
  .callout strong { display: block; margin-bottom: 4px; }
  .callout-info { background: var(--primary-light); border-color: var(--primary); color: var(--primary-dark); }
  .env-table { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; }
  th, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.87rem; }
  th { font-weight: 700; color: var(--text-muted); font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.06em; }
  @media (max-width: 768px) { .cloud-layout { flex-direction: column; gap: 32px; } .side-nav { position: static; flex-direction: row; flex-wrap: wrap; } }
</style>
