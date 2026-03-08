<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Deploy on LKE (Linode) — FuzzyPeanut</title>
  <meta name="description" content="Deploy FuzzyPeanut on Linode Kubernetes Engine (LKE) with Managed Databases, Object Storage, and the Helm chart." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Docs', href: '/docs' }, { label: 'Deploy', href: '/deploy' }, { label: 'LKE (Linode)' }]} />

<section class="page-hero" style="--color: #00B050">
  <div class="container">
    <div class="page-icon">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag" style="background: rgba(0,176,80,0.15); color: #22C55E;">Linode / Akamai Cloud</div>
      <h1>Deploy on LKE</h1>
      <p>Deploy FuzzyPeanut on <strong>Linode Kubernetes Engine</strong> with Linode Managed Databases for PostgreSQL and Linode Object Storage for S3-compatible file storage. Straightforward pricing, global regions, and no cloud vendor lock-in.</p>
    </div>
  </div>
</section>

<div class="guide-layout container">

  <nav class="guide-nav">
    <div class="sidebar-label">On this page</div>
    <a href="#prerequisites">Prerequisites</a>
    <a href="#cluster">Create LKE Cluster</a>
    <a href="#storage">Block Storage CSI</a>
    <a href="#ingress">Ingress & TLS</a>
    <a href="#database">Managed Database</a>
    <a href="#objectstorage">Object Storage</a>
    <a href="#helm">Deploy with Helm</a>
    <a href="#dns">DNS Setup</a>
    <a href="#cost">Cost Estimate</a>
  </nav>

  <article class="guide-content">

    <section id="prerequisites">
      <h2>Prerequisites</h2>
      <ul>
        <li>A <a href="https://cloud.linode.com" target="_blank" rel="noopener">Linode / Akamai Cloud</a> account</li>
        <li><code>linode-cli</code> installed and authenticated (<code>pip3 install linode-cli &amp;&amp; linode-cli configure</code>)</li>
        <li><code>kubectl</code> and <code>helm</code> installed locally</li>
        <li>A domain name with DNS you control</li>
      </ul>
    </section>

    <section id="cluster">
      <h2>Create an LKE Cluster</h2>
      <p>Use the Linode CLI or Cloud Manager to create a cluster. Three <code>g6-standard-2</code> nodes (2 vCPU / 4 GB each) covers the base FuzzyPeanut stack.</p>
      <pre>{`# Create a 3-node LKE cluster
linode-cli lke cluster-create \\
  --label fuzzypeanut-prod \\
  --region us-east \\
  --k8s_version 1.31 \\
  --node_pools '[{"type":"g6-standard-2","count":3}]'

# Note the cluster ID from the output, then fetch kubeconfig
CLUSTER_ID=<your-cluster-id>
linode-cli lke kubeconfig-view $CLUSTER_ID --json \\
  | jq -r '.[0].kubeconfig' \\
  | base64 -d > ~/.kube/config-lke

export KUBECONFIG=~/.kube/config-lke
kubectl get nodes`}</pre>
      <p>Nodes should reach <code>Ready</code> status within a few minutes.</p>
    </section>

    <section id="storage">
      <h2>Block Storage CSI</h2>
      <p>LKE clusters come with the <strong>Linode Block Storage CSI driver</strong> pre-installed. PersistentVolumeClaims are automatically fulfilled using Linode Block Storage volumes.</p>
      <pre>{`# Verify the storage class is available
kubectl get storageclass
# NAME                             PROVISIONER                    ...
# linode-block-storage (default)   linodebs.csi.linode.com        ...
# linode-block-storage-retain      linodebs.csi.linode.com        ...`}</pre>
      <p>Use <code>linode-block-storage-retain</code> for production workloads so volumes are not deleted on PVC removal.</p>
      <pre>{`# In your values override:
global:
  storageClass: linode-block-storage-retain`}</pre>
    </section>

    <section id="ingress">
      <h2>Ingress Controller & TLS</h2>
      <p>Install <strong>ingress-nginx</strong>. On LKE it provisions a Linode NodeBalancer automatically.</p>
      <pre>{`# ingress-nginx
helm upgrade --install ingress-nginx ingress-nginx \\
  --repo https://kubernetes.github.io/ingress-nginx \\
  --namespace ingress-nginx --create-namespace \\
  --set controller.service.type=LoadBalancer

# cert-manager for Let's Encrypt TLS
helm upgrade --install cert-manager cert-manager \\
  --repo https://charts.jetstack.io \\
  --namespace cert-manager --create-namespace \\
  --set crds.enabled=true

# Create ClusterIssuer
kubectl apply -f - <<EOF
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: you@yourdomain.com
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
      - http01:
          ingress:
            class: nginx
EOF`}</pre>
      <pre>{`# Get the NodeBalancer IP assigned to the ingress controller
kubectl get svc -n ingress-nginx ingress-nginx-controller
# NAME                       TYPE           CLUSTER-IP    EXTERNAL-IP
# ingress-nginx-controller   LoadBalancer   10.128.x.x    172.x.x.x  <-- point DNS here`}</pre>
    </section>

    <section id="database">
      <h2>Linode Managed Database</h2>
      <p>Create a Managed PostgreSQL cluster via Cloud Manager or the CLI. Linode Managed Databases run in your region and are accessible from your LKE cluster over the private network.</p>
      <pre>{`# Create a Managed PostgreSQL 16 cluster (2-node HA)
linode-cli databases postgresql-create \\
  --label fuzzypeanut-db \\
  --region us-east \\
  --type g6-nanode-1 \\
  --engine postgresql/16 \\
  --cluster_size 2

# Retrieve credentials once provisioned
DB_ID=<your-database-id>
linode-cli databases postgresql-credentials-view $DB_ID`}</pre>
      <p>Note the <strong>host</strong>, <strong>port</strong>, <strong>username</strong>, and <strong>password</strong>. You will configure each FuzzyPeanut module to use this host with a dedicated database name.</p>
      <pre>{`# Create per-service databases (connect as the admin user)
psql -h <host> -U linroot -W postgres <<SQL
CREATE DATABASE authentik;
CREATE DATABASE audit;
CREATE DATABASE calendar;
CREATE DATABASE contacts;
CREATE DATABASE files;
CREATE DATABASE media;
SQL`}</pre>
      <p>Set <code>postgresql.enabled: false</code> in your Helm values and supply the external host for each module.</p>
    </section>

    <section id="objectstorage">
      <h2>Linode Object Storage</h2>
      <p>Linode Object Storage is S3-compatible. Create a bucket and an access key pair in Cloud Manager under <strong>Object Storage → Access Keys</strong>.</p>
      <pre>{`# Region-specific endpoint format:
# https://<region>.linodeobjects.com
# e.g. https://us-east-1.linodeobjects.com

# Create a bucket via CLI
linode-cli obj mb s3://fuzzypeanut-files --cluster us-east-1

# List your access keys
linode-cli object-storage keys-list`}</pre>
      <p>Use the bucket endpoint and credentials in the Files module S3 configuration:</p>
      <pre>{`# In your values override (files module):
modules:
  files:
    s3:
      enabled: true
      endpoint: "https://us-east-1.linodeobjects.com"
      bucket: "fuzzypeanut-files"
      region: "us-east-1"
      accessKey: "<your-access-key>"
      secretKey: "<your-secret-key>"`}</pre>
      <p>Linode Object Storage uses path-style S3 addressing, which is the default for FuzzyPeanut's files-api.</p>
    </section>

    <section id="helm">
      <h2>Deploy FuzzyPeanut with Helm</h2>
      <p>Add the FuzzyPeanut Helm repository and install with a values override file.</p>
      <pre>{`helm repo add fuzzypeanut https://charts.fuzzypeanut.org
helm repo update`}</pre>
      <p>Create <code>lke-values.yaml</code>:</p>
      <pre>{`global:
  domain: "yourdomain.com"
  storageClass: linode-block-storage-retain

authentik:
  secretKey: "<openssl rand -hex 32>"
  bootstrapPassword: "<strong-password>"
  postgresql:
    external: true
    host: "<managed-db-host>"
    database: authentik
    username: linroot
    password: "<db-password>"
    sslMode: require

provisioning:
  secret: "<openssl rand -hex 32>"

audit:
  postgresql:
    external: true
    host: "<managed-db-host>"
    database: audit
    username: linroot
    password: "<db-password>"

modules:
  calendar:
    postgresql:
      external: true
      host: "<managed-db-host>"
      database: calendar
      username: linroot
      password: "<db-password>"
  contacts:
    postgresql:
      external: true
      host: "<managed-db-host>"
      database: contacts
      username: linroot
      password: "<db-password>"
  files:
    postgresql:
      external: true
      host: "<managed-db-host>"
      database: files
      username: linroot
      password: "<db-password>"
    s3:
      enabled: true
      endpoint: "https://us-east-1.linodeobjects.com"
      bucket: "fuzzypeanut-files"
      region: "us-east-1"
      accessKey: "<access-key>"
      secretKey: "<secret-key>"
    localStorage:
      enabled: false

postgresql:
  enabled: false

ingress:
  enabled: true
  className: nginx
  tls:
    enabled: true
    clusterIssuer: letsencrypt-prod`}</pre>
      <pre>{`helm upgrade --install fuzzypeanut fuzzypeanut/fuzzypeanut \\
  --namespace fuzzypeanut --create-namespace \\
  -f lke-values.yaml`}</pre>
      <pre>{`# Monitor rollout
kubectl rollout status deployment -n fuzzypeanut`}</pre>
    </section>

    <section id="dns">
      <h2>DNS Configuration</h2>
      <p>Point your domain's A records to the NodeBalancer IP obtained after installing ingress-nginx.</p>
      <pre>{`# Get NodeBalancer IP
kubectl get svc -n ingress-nginx ingress-nginx-controller \\
  -o jsonpath='{.status.loadBalancer.ingress[0].ip}'`}</pre>
      <table>
        <thead><tr><th>Record</th><th>Type</th><th>Value</th></tr></thead>
        <tbody>
          <tr><td><code>yourdomain.com</code></td><td>A</td><td>NodeBalancer IP</td></tr>
          <tr><td><code>auth.yourdomain.com</code></td><td>A</td><td>NodeBalancer IP</td></tr>
          <tr><td><code>mail.yourdomain.com</code></td><td>A</td><td>NodeBalancer IP</td></tr>
        </tbody>
      </table>
      <p>You can use <strong>Linode DNS Manager</strong> or any external DNS provider. cert-manager will automatically request Let's Encrypt certificates once DNS propagates.</p>
    </section>

    <section id="cost">
      <h2>Cost Estimate</h2>
      <p>Approximate monthly costs for a production FuzzyPeanut deployment on Linode (us-east):</p>
      <table>
        <thead><tr><th>Resource</th><th>Spec</th><th>~Cost/mo</th></tr></thead>
        <tbody>
          <tr><td>LKE nodes (3×)</td><td>g6-standard-2 (2 vCPU / 4 GB)</td><td>$36 × 3 = $108</td></tr>
          <tr><td>Managed PostgreSQL</td><td>g6-nanode-1, 2-node HA</td><td>~$60</td></tr>
          <tr><td>Object Storage</td><td>250 GB + egress</td><td>~$5–10</td></tr>
          <tr><td>NodeBalancer</td><td>1× (ingress)</td><td>$10</td></tr>
          <tr><td>Block Storage (PVCs)</td><td>~100 GB total</td><td>~$10</td></tr>
          <tr><td><strong>Total</strong></td><td></td><td><strong>~$193–205/mo</strong></td></tr>
        </tbody>
      </table>
      <p>Scale down to a single g6-standard-4 node for dev/staging to reduce costs to ~$60–80/mo.</p>
    </section>

  </article>
</div>

<section class="cta-band">
  <div class="container">
    <p>Questions? See the <a href="/deploy/kubernetes">Kubernetes guide</a> for general Helm configuration, or the <a href="/docs">full documentation</a>.</p>
    <a href="/get-started" class="btn btn-primary">Docker Compose quick start →</a>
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
    width: 56px; height: 56px;
    border-radius: 14px;
    background: rgba(255,255,255,0.1);
    display: flex; align-items: center; justify-content: center;
    color: #fff;
    margin-bottom: 20px;
  }
  .tag {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    margin-bottom: 14px;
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
    top: calc(var(--nav-h) + 24px);
    max-height: calc(100vh - var(--nav-h) - 48px);
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .sidebar-label {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--text-faint);
    padding: 0 12px;
    margin-bottom: 6px;
    margin-top: 8px;
  }
  .guide-nav a {
    font-size: 0.88rem;
    color: var(--text-muted);
    padding: 6px 12px;
    border-radius: var(--radius-sm);
    transition: all 0.15s;
  }
  .guide-nav a:hover { color: var(--text); background: var(--surface-warm); }

  .guide-content {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 56px;
  }
  .guide-content section { display: flex; flex-direction: column; gap: 16px; }
  .guide-content h2 {
    font-size: 1.35rem;
    padding-bottom: 10px;
    border-bottom: 2px solid var(--border);
  }
  .guide-content p { font-size: 0.95rem; color: var(--text-muted); line-height: 1.7; }
  .guide-content ul {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .guide-content li {
    font-size: 0.92rem;
    color: var(--text-muted);
    padding-left: 20px;
    position: relative;
  }
  .guide-content li::before { content: '→'; position: absolute; left: 0; color: var(--primary); font-weight: 700; }
  .guide-content a { color: var(--primary); font-weight: 500; }

  pre {
    background: var(--hero-bg);
    color: #e2e8f0;
    padding: 20px 24px;
    border-radius: var(--radius);
    overflow-x: auto;
    font-size: 0.82rem;
    line-height: 1.7;
    font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
    scrollbar-width: thin;
    scrollbar-color: rgba(255,255,255,0.15) transparent;
  }
  code {
    background: var(--border);
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.83em;
    font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
  }

  table { border-collapse: collapse; width: 100%; }
  th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.88rem; }
  th { font-weight: 700; color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.06em; background: var(--surface); }
  td code { background: var(--border); padding: 2px 6px; border-radius: 4px; font-size: 0.82rem; }
  td strong { font-weight: 700; }

  .cta-band {
    background: var(--primary);
    padding: 48px 0;
  }
  .cta-band .container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 20px;
  }
  .cta-band p { font-size: 1.1rem; color: rgba(255,255,255,0.9); }
  .cta-band a:not(.btn) { color: rgba(255,255,255,0.9); font-weight: 600; text-decoration: underline; }
  .btn-primary {
    background: #fff;
    color: var(--primary);
    padding: 12px 24px;
    border-radius: var(--radius-sm);
    font-weight: 700;
    font-size: 0.95rem;
    white-space: nowrap;
    transition: all 0.15s;
  }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }

  @media (max-width: 900px) {
    .guide-layout { grid-template-columns: 1fr; }
    .guide-nav { position: static; flex-direction: row; flex-wrap: wrap; gap: 6px; padding: 0; }
    .sidebar-label { display: none; }
  }
</style>
