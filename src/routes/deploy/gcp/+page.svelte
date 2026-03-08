<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Deploy on GKE — FuzzyPeanut</title>
  <meta name="description" content="Deploy FuzzyPeanut on Google Kubernetes Engine with Cloud SQL, GCS, and GKE Autopilot." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Docs', href: '/docs' }, { label: 'Deploy', href: '/deploy' }, { label: 'GKE (Google Cloud)' }]} />

<section class="page-hero" style="--color: #2E7D32">
  <div class="container">
    <div class="page-icon" style="background: rgba(46,125,50,0.15); border-color: rgba(46,125,50,0.3); color: #4CAF50;">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag" style="background: rgba(46,125,50,0.15); color: #81C784;">Google Cloud Platform</div>
      <h1>Deploy on GKE</h1>
      <p>Google Kubernetes Engine with Cloud SQL (PostgreSQL), Google Cloud Storage, and optional GKE Autopilot. Fully managed control plane, pay-per-pod pricing with Autopilot.</p>
    </div>
  </div>
</section>

<div class="cloud-layout container">
  <nav class="side-nav">
    <a href="#prereqs">Prerequisites</a>
    <a href="#cluster">Create cluster</a>
    <a href="#database">Cloud SQL</a>
    <a href="#storage">GCS Storage</a>
    <a href="#deploy">Deploy</a>
    <a href="#dns">DNS & TLS</a>
    <a href="#costs">Cost estimate</a>
  </nav>

  <div class="cloud-content">

    <section id="prereqs">
      <h2>Prerequisites</h2>
      <pre>{`# Install Google Cloud CLI
# https://cloud.google.com/sdk/docs/install

gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# Enable required APIs
gcloud services enable container.googleapis.com \\
  sqladmin.googleapis.com \\
  storage.googleapis.com

# Install kubectl + Helm
gcloud components install kubectl
brew install helm`}</pre>
    </section>

    <section id="cluster">
      <h2>Create a GKE cluster</h2>
      <p><strong>Option A — GKE Autopilot</strong> (recommended): Fully managed, pay-per-pod, no node management.</p>
      <pre>{`gcloud container clusters create-auto fuzzypeanut \\
  --region us-central1 \\
  --release-channel stable

gcloud container clusters get-credentials fuzzypeanut \\
  --region us-central1`}</pre>

      <p><strong>Option B — Standard cluster:</strong> More control, useful if you need specific node types for Stalwart or media processing.</p>
      <pre>{`gcloud container clusters create fuzzypeanut \\
  --region us-central1 \\
  --node-locations us-central1-a,us-central1-b \\
  --num-nodes 2 \\
  --machine-type e2-standard-4 \\
  --disk-size 50 \\
  --enable-autoscaling --min-nodes 2 --max-nodes 6`}</pre>
    </section>

    <section id="database">
      <h2>Cloud SQL (PostgreSQL)</h2>
      <p>Create a Cloud SQL PostgreSQL 16 instance. FuzzyPeanut uses one database per service — create them all in the same instance to save cost.</p>
      <pre>{`# Create Cloud SQL instance
gcloud sql instances create fuzzypeanut \\
  --database-version POSTGRES_16 \\
  --tier db-g1-small \\
  --region us-central1 \\
  --storage-auto-increase

# Set root password
gcloud sql users set-password postgres \\
  --instance fuzzypeanut \\
  --password YOUR_SECURE_PASSWORD

# Create databases (one per service)
for db in authentik shell_registry audit files calendar contacts media office; do
  gcloud sql databases create $db --instance fuzzypeanut
done

# Create a service account for Cloud SQL Auth Proxy
gcloud iam service-accounts create fuzzypeanut-sql \\
  --display-name "FuzzyPeanut Cloud SQL"

gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \\
  --member="serviceAccount:fuzzypeanut-sql@YOUR_PROJECT_ID.iam.gserviceaccount.com" \\
  --role="roles/cloudsql.client"

# Enable Workload Identity on the service account
gcloud iam service-accounts add-iam-policy-binding \\
  fuzzypeanut-sql@YOUR_PROJECT_ID.iam.gserviceaccount.com \\
  --role roles/iam.workloadIdentityUser \\
  --member "serviceAccount:YOUR_PROJECT_ID.svc.id.goog[fuzzypeanut/fuzzypeanut-sa]"`}</pre>

      <div class="callout callout-info">
        The Helm chart includes Cloud SQL Auth Proxy as a sidecar when <code>global.gcp.cloudSql.enabled: true</code> is set. This avoids exposing PostgreSQL publicly.
      </div>
    </section>

    <section id="storage">
      <h2>Google Cloud Storage</h2>
      <p>GCS is S3-compatible via the interoperability API. Use it as the object store for the files module and Immich (media).</p>
      <pre>{`# Create a GCS bucket
gsutil mb -l us-central1 gs://fuzzypeanut-files-YOUR_PROJECT_ID

# Create HMAC keys for S3-compatible access
gcloud storage hmac create \\
  fuzzypeanut-sql@YOUR_PROJECT_ID.iam.gserviceaccount.com

# Note the Access ID and Secret — add to values.yaml:
# modules.files.s3.endpoint: https://storage.googleapis.com
# modules.files.s3.bucket: fuzzypeanut-files-YOUR_PROJECT_ID
# modules.files.s3.accessKey: <HMAC Access ID>
# modules.files.s3.secretKey: <HMAC Secret>`}</pre>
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

# Get the ingress external IP (point DNS here)
kubectl get svc -n ingress-nginx ingress-nginx-controller

# Install FuzzyPeanut with GCP values
helm repo add fuzzypeanut https://charts.fuzzypeanut.org && helm repo update
helm install fuzzypeanut fuzzypeanut/fuzzypeanut \\
  --namespace fuzzypeanut --create-namespace \\
  --values values-gcp.yaml \\
  --wait`}</pre>

      <p>Example <code>values-gcp.yaml</code>:</p>
      <pre>{`global:
  domain: fp.yourdomain.com
  gcp:
    projectId: YOUR_PROJECT_ID
    cloudSql:
      enabled: true
      instanceConnectionName: YOUR_PROJECT_ID:us-central1:fuzzypeanut

postgresql:
  enabled: false   # using Cloud SQL

modules:
  files:
    s3:
      enabled: true
      endpoint: https://storage.googleapis.com
      bucket: fuzzypeanut-files-YOUR_PROJECT_ID
      region: us-central1

ingress:
  enabled: true
  className: nginx
  tls:
    enabled: true
    email: admin@yourdomain.com`}</pre>
    </section>

    <section id="dns">
      <h2>DNS &amp; TLS</h2>
      <pre>{`# Get the nginx-ingress LoadBalancer IP
kubectl get svc ingress-nginx-controller -n ingress-nginx \\
  -o jsonpath='{.status.loadBalancer.ingress[0].ip}'

# Create DNS A records pointing to this IP:
# fp.yourdomain.com       → <ingress-ip>
# auth.yourdomain.com     → <ingress-ip>
# mail.yourdomain.com     → <ingress-ip>  (if using mail module)`}</pre>
      <p>cert-manager will issue Let's Encrypt certificates automatically once DNS propagates.</p>
    </section>

    <section id="costs">
      <h2>Cost estimate (us-central1)</h2>
      <div class="env-table">
        <table>
          <thead><tr><th>Resource</th><th>Spec</th><th>~Monthly cost</th></tr></thead>
          <tbody>
            <tr><td>GKE Autopilot (pods)</td><td>~8 vCPU / 16 GB across pods</td><td>~$120–180</td></tr>
            <tr><td>Cloud SQL</td><td>db-g1-small, 10 GB SSD</td><td>~$25</td></tr>
            <tr><td>GCS storage</td><td>50 GB standard</td><td>~$1</td></tr>
            <tr><td>Load Balancer</td><td>1 external LB</td><td>~$18</td></tr>
            <tr><td><strong>Total estimate</strong></td><td></td><td><strong>~$165–225/mo</strong></td></tr>
          </tbody>
        </table>
      </div>
      <p>Costs vary significantly with usage. GKE Autopilot is billed per pod resource request, so disabling unused modules reduces cost directly.</p>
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
  .callout code { background: rgba(0,0,0,0.08); padding: 1px 5px; border-radius: 3px; font-size: 0.8rem; }
  .callout-info { background: var(--primary-light); border-color: var(--primary); color: var(--primary-dark); }
  .env-table { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; }
  th, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.87rem; }
  th { font-weight: 700; color: var(--text-muted); font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.06em; }
  @media (max-width: 768px) { .cloud-layout { flex-direction: column; gap: 32px; } .side-nav { position: static; flex-direction: row; flex-wrap: wrap; } }
</style>
