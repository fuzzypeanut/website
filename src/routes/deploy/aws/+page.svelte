<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Deploy on EKS — FuzzyPeanut</title>
  <meta name="description" content="Deploy FuzzyPeanut on Amazon EKS with RDS Aurora PostgreSQL, S3, and ALB Ingress." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Docs', href: '/docs' }, { label: 'Deploy', href: '/deploy' }, { label: 'EKS (AWS)' }]} />

<section class="page-hero" style="--color: #E65100">
  <div class="container">
    <div class="page-icon" style="background: rgba(230,81,0,0.12); border-color: rgba(230,81,0,0.3); color: #FF8A65;">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag" style="background: rgba(230,81,0,0.12); color: #FFAB91;">Amazon Web Services</div>
      <h1>Deploy on EKS</h1>
      <p>Amazon Elastic Kubernetes Service with RDS Aurora PostgreSQL, S3 for object storage, and the AWS Load Balancer Controller for ingress.</p>
    </div>
  </div>
</section>

<div class="cloud-layout container">
  <nav class="side-nav">
    <a href="#prereqs">Prerequisites</a>
    <a href="#cluster">Create cluster</a>
    <a href="#database">RDS Aurora</a>
    <a href="#storage">S3 Storage</a>
    <a href="#deploy">Deploy</a>
    <a href="#dns">DNS & TLS</a>
    <a href="#costs">Cost estimate</a>
  </nav>

  <div class="cloud-content">

    <section id="prereqs">
      <h2>Prerequisites</h2>
      <pre>{`# Install AWS CLI v2, eksctl, kubectl, Helm
brew install awscli eksctl kubectl helm

# Configure AWS credentials
aws configure
# or use IAM Identity Center:
# aws configure sso

# Verify access
aws sts get-caller-identity`}</pre>
    </section>

    <section id="cluster">
      <h2>Create an EKS cluster</h2>
      <pre>{`# Create cluster with managed node group (eksctl)
eksctl create cluster \\
  --name fuzzypeanut \\
  --region us-east-1 \\
  --nodegroup-name standard \\
  --node-type t3.large \\
  --nodes 2 --nodes-min 2 --nodes-max 6 \\
  --managed \\
  --with-oidc \\
  --asg-access

# Update kubeconfig
aws eks update-kubeconfig \\
  --region us-east-1 \\
  --name fuzzypeanut

# Install EBS CSI Driver (required for PVCs)
eksctl create addon \\
  --name aws-ebs-csi-driver \\
  --cluster fuzzypeanut \\
  --service-account-role-arn \\
    arn:aws:iam::YOUR_ACCOUNT_ID:role/AmazonEKS_EBS_CSI_DriverRole`}</pre>
    </section>

    <section id="database">
      <h2>RDS Aurora PostgreSQL</h2>
      <pre>{`# Create a DB subnet group (use your VPC subnets)
aws rds create-db-subnet-group \\
  --db-subnet-group-name fuzzypeanut \\
  --db-subnet-group-description "FuzzyPeanut DB subnets" \\
  --subnet-ids subnet-xxx subnet-yyy

# Create Aurora PostgreSQL 16 cluster
aws rds create-db-cluster \\
  --db-cluster-identifier fuzzypeanut \\
  --engine aurora-postgresql \\
  --engine-version 16.2 \\
  --master-username fproot \\
  --master-user-password YOUR_SECURE_PASSWORD \\
  --db-subnet-group-name fuzzypeanut \\
  --vpc-security-group-ids sg-xxx \\
  --storage-encrypted

# Create the DB instance
aws rds create-db-instance \\
  --db-cluster-identifier fuzzypeanut \\
  --db-instance-identifier fuzzypeanut-1 \\
  --db-instance-class db.t4g.medium \\
  --engine aurora-postgresql

# Once available, create per-service databases
# (connect via psql using the cluster endpoint)
for db in authentik shell_registry audit files calendar contacts media office; do
  psql -h <cluster-endpoint> -U fproot -c "CREATE DATABASE $db;"
done`}</pre>
      <div class="callout callout-info">
        <strong>Security group.</strong> The RDS security group must allow inbound port 5432 from the EKS node security group. Do not expose RDS to the public internet.
      </div>
    </section>

    <section id="storage">
      <h2>S3 Object Storage</h2>
      <pre>{`# Create an S3 bucket
aws s3api create-bucket \\
  --bucket fuzzypeanut-files-YOUR_ACCOUNT_ID \\
  --region us-east-1

# Enable versioning (recommended)
aws s3api put-bucket-versioning \\
  --bucket fuzzypeanut-files-YOUR_ACCOUNT_ID \\
  --versioning-configuration Status=Enabled

# Create an IAM user for S3 access
aws iam create-user --user-name fuzzypeanut-s3
aws iam attach-user-policy \\
  --user-name fuzzypeanut-s3 \\
  --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess

# Create access keys
aws iam create-access-key --user-name fuzzypeanut-s3
# Note the AccessKeyId and SecretAccessKey`}</pre>
      <p>For production, use IAM Roles for Service Accounts (IRSA) instead of access keys. This binds an IAM role directly to a Kubernetes service account via OIDC federation.</p>
    </section>

    <section id="deploy">
      <h2>Deploy FuzzyPeanut</h2>
      <pre>{`# Install cert-manager
helm repo add jetstack https://charts.jetstack.io && helm repo update
helm install cert-manager jetstack/cert-manager \\
  --namespace cert-manager --create-namespace \\
  --set installCRDs=true

# Install AWS Load Balancer Controller
helm repo add eks https://aws.github.io/eks-charts
helm install aws-load-balancer-controller eks/aws-load-balancer-controller \\
  --namespace kube-system \\
  --set clusterName=fuzzypeanut \\
  --set serviceAccount.create=true

# Install FuzzyPeanut
helm repo add fuzzypeanut https://charts.fuzzypeanut.org && helm repo update
helm install fuzzypeanut fuzzypeanut/fuzzypeanut \\
  --namespace fuzzypeanut --create-namespace \\
  --values values-aws.yaml \\
  --wait`}</pre>

      <p>Example <code>values-aws.yaml</code>:</p>
      <pre>{`global:
  domain: fp.yourdomain.com

postgresql:
  enabled: false
  external:
    host: <aurora-cluster-endpoint>
    port: 5432
    username: fproot
    password: YOUR_SECURE_PASSWORD

modules:
  files:
    s3:
      enabled: true
      endpoint: https://s3.us-east-1.amazonaws.com
      bucket: fuzzypeanut-files-YOUR_ACCOUNT_ID
      region: us-east-1
      accessKey: <IAM access key>
      secretKey: <IAM secret key>

ingress:
  enabled: true
  className: alb
  annotations:
    kubernetes.io/ingress.class: alb
    alb.ingress.kubernetes.io/scheme: internet-facing
    alb.ingress.kubernetes.io/target-type: ip
  tls:
    enabled: true
    email: admin@yourdomain.com`}</pre>
    </section>

    <section id="dns">
      <h2>DNS &amp; TLS</h2>
      <pre>{`# Get the ALB DNS name
kubectl get ingress -n fuzzypeanut \\
  -o jsonpath='{.items[0].status.loadBalancer.ingress[0].hostname}'

# In Route53 (or your DNS provider), create CNAME records:
# fp.yourdomain.com   → CNAME → <alb-dns-name>
# auth.yourdomain.com → CNAME → <alb-dns-name>
# mail.yourdomain.com → CNAME → <alb-dns-name>`}</pre>
      <p>For Route53-managed domains, you can use alias records (A/AAAA) pointing directly to the ALB instead of CNAMEs.</p>
    </section>

    <section id="costs">
      <h2>Cost estimate (us-east-1)</h2>
      <div class="env-table">
        <table>
          <thead><tr><th>Resource</th><th>Spec</th><th>~Monthly cost</th></tr></thead>
          <tbody>
            <tr><td>EKS cluster</td><td>Control plane</td><td>$72</td></tr>
            <tr><td>EC2 nodes</td><td>2× t3.large</td><td>~$120</td></tr>
            <tr><td>RDS Aurora</td><td>db.t4g.medium</td><td>~$60</td></tr>
            <tr><td>S3 storage</td><td>50 GB</td><td>~$1</td></tr>
            <tr><td>ALB</td><td>1 load balancer</td><td>~$20</td></tr>
            <tr><td>Data transfer</td><td>Varies</td><td>~$10–30</td></tr>
            <tr><td><strong>Total estimate</strong></td><td></td><td><strong>~$285–305/mo</strong></td></tr>
          </tbody>
        </table>
      </div>
      <p>EKS tends to be the most expensive of the three options due to the $72/mo control plane fee and EC2 on-demand pricing. Consider Reserved Instances for nodes to reduce EC2 costs by ~30–40%.</p>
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
