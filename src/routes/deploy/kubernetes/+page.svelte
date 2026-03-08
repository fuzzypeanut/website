<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Kubernetes Deployment — FuzzyPeanut</title>
  <meta name="description" content="Deploy FuzzyPeanut on Kubernetes using the official Helm chart. Architecture overview, prerequisites, and configuration reference." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Docs', href: '/docs' }, { label: 'Deploy', href: '/deploy' }, { label: 'Kubernetes' }]} />

<section class="page-hero" style="--color: #7C3AED">
  <div class="container">
    <div class="page-icon">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag" style="background: rgba(124,58,237,0.15); color: #A78BFA;">Kubernetes</div>
      <h1>Kubernetes Deployment</h1>
      <p>Deploy FuzzyPeanut on any CNCF-conformant Kubernetes cluster using the official Helm chart. Covers architecture, prerequisites, configuration, and cloud-specific notes.</p>
    </div>
  </div>
</section>

<div class="k8s-layout container">
  <nav class="gs-nav">
    <a href="#architecture">Architecture</a>
    <a href="#prerequisites">Prerequisites</a>
    <a href="#install">Install</a>
    <a href="#values">Configuration</a>
    <a href="#storage">Storage</a>
    <a href="#ingress">Ingress & TLS</a>
    <a href="#scaling">Scaling</a>
    <a href="#clouds">Cloud guides</a>
  </nav>

  <div class="gs-content">

    <section id="architecture">
      <h2>Architecture on Kubernetes</h2>
      <p>Each FuzzyPeanut module runs as a separate Kubernetes Deployment. Stateful services (PostgreSQL, Redis, Stalwart, Radicale) use StatefulSets with PersistentVolumeClaims — or preferably, cloud-managed equivalents.</p>
      <div class="callout callout-info">
        <strong>Use managed databases in production.</strong> Running PostgreSQL in-cluster is fine for development, but for production deployments on GKE, EKS, or DOKS, use the cloud-managed PostgreSQL service. It handles backups, failover, and patching.
      </div>
      <p>The Helm chart deploys:</p>
      <ul class="doc-list">
        <li><strong>Shell</strong> — SvelteKit SPA + Python registry service</li>
        <li><strong>Auth</strong> — Authentik server + worker + provisioning service</li>
        <li><strong>Modules</strong> — each as an independent Deployment + Service</li>
        <li><strong>Infrastructure</strong> — PostgreSQL, Redis (or external references)</li>
        <li><strong>Ingress</strong> — nginx-ingress with cert-manager for TLS</li>
      </ul>
    </section>

    <section id="prerequisites">
      <h2>Prerequisites</h2>
      <ul class="req-list">
        <li><div class="req-check">✓</div><div><strong>Kubernetes 1.27+</strong><span>Any CNCF-conformant cluster: GKE, EKS, DOKS, k3s, or kubeadm.</span></div></li>
        <li><div class="req-check">✓</div><div><strong>Helm 3.12+</strong><span><code>brew install helm</code> or see <a href="https://helm.sh/docs/intro/install/" target="_blank" rel="noopener">helm.sh</a></span></div></li>
        <li><div class="req-check">✓</div><div><strong>nginx-ingress controller</strong><span>Install via Helm: <code>helm install ingress-nginx ingress-nginx/ingress-nginx</code></span></div></li>
        <li><div class="req-check">✓</div><div><strong>cert-manager 1.13+</strong><span>For automatic TLS via Let's Encrypt: <code>helm install cert-manager jetstack/cert-manager --set installCRDs=true</code></span></div></li>
        <li><div class="req-check">✓</div><div><strong>A domain name</strong><span>With DNS A record pointing to your cluster's ingress IP.</span></div></li>
        <li><div class="req-check">✓</div><div><strong>StorageClass with ReadWriteOnce</strong><span>Required for stateful services. Most cloud providers include a default StorageClass.</span></div></li>
      </ul>
    </section>

    <section id="install">
      <h2>Install</h2>
      <pre>{`# Add the FuzzyPeanut Helm repository
helm repo add fuzzypeanut https://charts.fuzzypeanut.org
helm repo update

# Create a namespace
kubectl create namespace fuzzypeanut

# Copy and edit values
helm show values fuzzypeanut/fuzzypeanut > values.yaml
$EDITOR values.yaml

# Install
helm install fuzzypeanut fuzzypeanut/fuzzypeanut \\
  --namespace fuzzypeanut \\
  --values values.yaml \\
  --wait

# Check status
kubectl get pods -n fuzzypeanut`}</pre>

      <p>Or install from the local chart (development):</p>
      <pre>{`helm install fuzzypeanut ./deploy/helm/fuzzypeanut \\
  --namespace fuzzypeanut \\
  --values values.yaml`}</pre>
    </section>

    <section id="values">
      <h2>Configuration Reference</h2>
      <p>Key values in <code>values.yaml</code>. See the full reference with <code>helm show values fuzzypeanut/fuzzypeanut</code>.</p>
      <pre>{`# Global settings
global:
  domain: fp.yourdomain.com
  storageClass: ""        # leave empty for cluster default

# Authentik identity provider
authentik:
  enabled: true
  secretKey: ""           # openssl rand -hex 32
  bootstrapPassword: ""   # initial akadmin password
  postgresql:
    external: false       # set true to use external DB
    host: ""
    database: authentik
    username: authentik
    password: ""

# Shell + registry
shell:
  replicaCount: 2
  image:
    tag: latest

# Modules — enable/disable independently
modules:
  mail:
    enabled: true
  calendar:
    enabled: true
  contacts:
    enabled: true
  files:
    enabled: true
  office:
    enabled: false        # resource-heavy, disable if not needed
  media:
    enabled: false        # requires ML profile for full features

# PostgreSQL (in-cluster, not recommended for production)
postgresql:
  enabled: true           # set false and configure external.*
  auth:
    postgresPassword: ""  # openssl rand -hex 16

# Redis
redis:
  enabled: true

# Ingress
ingress:
  enabled: true
  className: nginx
  tls:
    enabled: true
    email: admin@yourdomain.com   # Let's Encrypt contact

# Provisioning
provisioning:
  secret: ""              # openssl rand -hex 32`}</pre>
    </section>

    <section id="storage">
      <h2>Storage</h2>
      <p>Stateful services require persistent storage. By default the chart uses PersistentVolumeClaims with your cluster's default StorageClass.</p>
      <div class="env-table">
        <table>
          <thead><tr><th>Service</th><th>PVC size (default)</th><th>Notes</th></tr></thead>
          <tbody>
            <tr><td>PostgreSQL (per service)</td><td>10 Gi</td><td>One PVC per module DB</td></tr>
            <tr><td>Redis</td><td>1 Gi</td><td>Sessions + registry cache</td></tr>
            <tr><td>Stalwart (mail)</td><td>20 Gi</td><td>Mail data, adjust per usage</td></tr>
            <tr><td>Radicale (calendar)</td><td>2 Gi</td><td>CalDAV/CardDAV collections</td></tr>
            <tr><td>Files object store</td><td>50 Gi</td><td>Or use external S3-compatible storage</td></tr>
          </tbody>
        </table>
      </div>
      <div class="callout callout-info">
        <strong>S3-compatible storage for files.</strong> Set <code>modules.files.s3.enabled: true</code> and provide S3 credentials to use any S3-compatible backend (AWS S3, GCS, DigitalOcean Spaces, MinIO) instead of a PVC.
      </div>
    </section>

    <section id="ingress">
      <h2>Ingress &amp; TLS</h2>
      <p>The chart creates Ingress resources for each module. cert-manager issues TLS certificates automatically via Let's Encrypt.</p>
      <pre>{`# Install cert-manager
helm repo add jetstack https://charts.jetstack.io
helm install cert-manager jetstack/cert-manager \\
  --namespace cert-manager --create-namespace \\
  --set installCRDs=true

# Create a ClusterIssuer for Let's Encrypt
kubectl apply -f - <<EOF
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: admin@yourdomain.com
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
    - http01:
        ingress:
          class: nginx
EOF`}</pre>
    </section>

    <section id="scaling">
      <h2>Scaling</h2>
      <p>Stateless services (shell, module frontends, calendar-api, contacts-api, files-api) scale horizontally. Set <code>replicaCount</code> per module, or enable HorizontalPodAutoscaler:</p>
      <pre>{`# In values.yaml — enable HPA for the files API
modules:
  files:
    enabled: true
    replicaCount: 2
    autoscaling:
      enabled: true
      minReplicas: 2
      maxReplicas: 8
      targetCPUUtilizationPercentage: 70`}</pre>
      <p>Stalwart (mail) is stateful and scales vertically. Radicale is single-instance by design — for HA, use an external CalDAV/CardDAV service.</p>
    </section>

    <section id="clouds">
      <h2>Cloud-specific guides</h2>
      <div class="cloud-links">
        <a href="/deploy/gcp" class="cloud-link gcp">GKE — Google Kubernetes Engine →</a>
        <a href="/deploy/aws" class="cloud-link aws">EKS — Amazon Elastic Kubernetes Service →</a>
        <a href="/deploy/digitalocean" class="cloud-link do">DOKS — DigitalOcean Kubernetes →</a>
      </div>
    </section>

  </div>
</div>

<style>
  @import '../../../routes/_feature-page.css';

  .k8s-layout {
    display: flex;
    gap: 48px;
    padding-top: 56px;
    padding-bottom: 80px;
    align-items: flex-start;
  }
  .gs-nav {
    position: sticky;
    top: calc(var(--nav-h) + 24px);
    max-height: calc(100vh - var(--nav-h) - 48px);
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 160px;
    flex-shrink: 0;
  }
  .gs-nav a {
    font-size: 0.875rem;
    color: var(--text-muted);
    padding: 6px 12px;
    border-radius: var(--radius-sm);
    transition: all 0.15s;
  }
  .gs-nav a:hover { color: var(--text); background: var(--surface-warm); }

  .gs-content {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 56px;
  }
  .gs-content section { display: flex; flex-direction: column; gap: 14px; }
  .gs-content h2 { font-size: 1.4rem; padding-bottom: 12px; border-bottom: 1px solid var(--border); }
  .gs-content p { font-size: 0.93rem; color: var(--text-muted); line-height: 1.7; }
  .gs-content p code { background: var(--border); padding: 2px 6px; border-radius: 4px; font-size: 0.82rem; color: var(--text); }
  .gs-content a { color: var(--primary); text-decoration: underline; }

  .req-list { list-style: none; display: flex; flex-direction: column; gap: 12px; }
  .req-list li { display: flex; gap: 14px; align-items: flex-start; }
  .req-check { width: 24px; height: 24px; border-radius: 50%; background: var(--primary-light); color: var(--primary-dark); display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 800; flex-shrink: 0; margin-top: 2px; }
  .req-list strong { display: block; font-size: 0.95rem; margin-bottom: 2px; }
  .req-list span { font-size: 0.88rem; color: var(--text-muted); }
  .req-list code { background: var(--border); padding: 2px 5px; border-radius: 4px; font-size: 0.82rem; }

  .callout { padding: 14px 18px; border-radius: var(--radius-sm); font-size: 0.88rem; line-height: 1.65; border-left: 4px solid; }
  .callout strong { display: block; margin-bottom: 4px; }
  .callout code { background: rgba(0,0,0,0.08); padding: 1px 5px; border-radius: 3px; font-size: 0.8rem; }
  .callout-info { background: var(--primary-light); border-color: var(--primary); color: var(--primary-dark); }

  .env-table { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; }
  th, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.87rem; }
  th { font-weight: 700; color: var(--text-muted); font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.06em; }
  td code { background: var(--border); padding: 2px 5px; border-radius: 4px; font-size: 0.8rem; }

  .doc-list { padding-left: 20px; display: flex; flex-direction: column; gap: 8px; }
  .doc-list li { font-size: 0.9rem; color: var(--text-muted); }
  .doc-list strong { color: var(--text); }

  .cloud-links { display: flex; flex-direction: column; gap: 10px; }
  .cloud-link {
    padding: 14px 20px;
    border-radius: var(--radius);
    font-weight: 600;
    font-size: 0.95rem;
    border: 1px solid var(--border);
    transition: all 0.15s;
    text-decoration: none !important;
  }
  .cloud-link:hover { transform: translateX(4px); }
  .gcp { color: #2E7D32; border-color: #A5D6A7; background: #F1F8E9; }
  .aws { color: #E65100; border-color: #FFCC80; background: #FFF8F0; }
  .do  { color: #0D47A1; border-color: #90CAF9; background: #EFF8FF; }

  @media (max-width: 768px) {
    .k8s-layout { flex-direction: column; gap: 32px; }
    .gs-nav { position: static; flex-direction: row; flex-wrap: wrap; }
  }
</style>
